// Worker Cloudflare — verificação de e-mail por código (Ascensão Digitall)
//
// O site é estático (GitHub Pages) e NÃO pode guardar chave de API.
// Este Worker é o único lugar com a chave da Resend, e ela entra só como
// secret do Cloudflare (nunca neste arquivo, nunca no site):
//   npx wrangler secret put RESEND_API_KEY
//
// Endpoints (POST, JSON):
//   /enviar-codigo     {email}          -> envia código de 6 dígitos
//   /verificar-codigo  {email, codigo}  -> confere o código
//   GET /saude                          -> {ok, configurado}
//
// Regras: código vale 10 minutos, uso único, máx. 5 tentativas;
// reenvio no mínimo a cada 60s, máx. 3 envios/15min por e-mail e
// 10 envios/hora por IP. No KV fica só o HASH do código (nunca o código
// em texto, nunca nome/telefone/dúvida do formulário).
//
// Dependências injetáveis (criarManipulador) para testes mock sem rede:
// kv (get/put/delete), enviarEmailResend, agora, gerarCodigo.

export const EXPIRACAO_SEGUNDOS = 600; // 10 minutos
export const MAX_TENTATIVAS = 5;
export const COOLDOWN_ENVIO_SEGUNDOS = 60;
export const MAX_ENVIOS_EMAIL = 3; // por janela de 15 min
export const JANELA_ENVIOS_EMAIL_SEGUNDOS = 900;
export const MAX_ENVIOS_IP = 10; // por janela de 1 hora
export const JANELA_ENVIOS_IP_SEGUNDOS = 3600;

export function normalizarEmail(email) {
  return String(email || "").trim().toLowerCase();
}
export function emailValido(email) {
  const e = normalizarEmail(email);
  return e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
}
export function codigoValido(codigo) {
  return /^\d{6}$/.test(String(codigo || "").trim());
}
export function gerarCodigo() {
  const n = new Uint32Array(1);
  crypto.getRandomValues(n);
  return String(n[0] % 1000000).padStart(6, "0");
}
export async function hashCodigo(email, codigo, pepper) {
  const dados = new TextEncoder().encode(
    normalizarEmail(email) + ":" + String(codigo).trim() + ":" + (pepper || "")
  );
  const buf = await crypto.subtle.digest("SHA-256", dados);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function iguais(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let dif = 0;
  for (let i = 0; i < a.length; i++) dif |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return dif === 0;
}

// Envio real pela Resend. A chave vem do secret do Worker (env).
export async function enviarEmailResend(env, email, codigo, fetchFn) {
  const chamar = fetchFn || fetch;
  const resp = await chamar("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + env.RESEND_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: [email],
      subject: "Seu código de verificação — Ascensão Digitall",
      text:
        "Seu código de verificação da Ascensão Digitall é: " + codigo + "\n\n" +
        "Ele vale por 10 minutos. Digite o código no formulário de suporte do site.\n" +
        "Se você não pediu este código, ignore este e-mail. Nunca compartilhe o código com ninguém.",
      html:
        "<p>Seu código de verificação da <b>Ascensão Digitall</b> é:</p>" +
        '<p style="font-size:28px;font-weight:bold;letter-spacing:4px">' + codigo + "</p>" +
        "<p>Ele vale por 10 minutos. Digite o código no formulário de suporte do site.</p>" +
        "<p>Se você não pediu este código, ignore este e-mail. Nunca compartilhe o código com ninguém.</p>",
    }),
  });
  if (!resp.ok) throw new Error("resend_" + resp.status);
  return resp;
}

function origensPermitidas(env) {
  return String(env.ALLOWED_ORIGINS || "https://ascesaostudios.github.io")
    .split(",").map((o) => o.trim()).filter(Boolean);
}

export function criarManipulador(deps) {
  const kv = deps.kv;
  const enviarEmail = deps.enviarEmail; // async (env, email, codigo) => void
  const agora = deps.agora || (() => Date.now());
  const novoCodigo = deps.gerarCodigo || gerarCodigo;

  function responder(env, request, status, corpo) {
    const origin = request.headers.get("Origin") || "";
    const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
    if (origensPermitidas(env).includes(origin)) {
      headers["Access-Control-Allow-Origin"] = origin;
      headers["Vary"] = "Origin";
    }
    return new Response(JSON.stringify(corpo), { status, headers });
  }
  function configurado(env) {
    return !!(kv && env.RESEND_API_KEY && env.EMAIL_FROM);
  }
  async function lerJson(request) {
    const texto = await request.text();
    if (texto.length > 2048) return null;
    try { return JSON.parse(texto); } catch { return null; }
  }
  async function contarJanela(chave, janelaSegundos) {
    const bruto = await kv.get(chave);
    const reg = bruto ? JSON.parse(bruto) : null;
    const t = agora();
    if (!reg || t - reg.inicio >= janelaSegundos * 1000) return { total: 0, inicio: t };
    return reg;
  }
  async function registrarJanela(chave, reg, janelaSegundos) {
    await kv.put(chave, JSON.stringify(reg), { expirationTtl: janelaSegundos });
  }

  async function enviarCodigo(env, request) {
    if (!configurado(env)) return responder(env, request, 503, { ok: false, erro: "validacao_nao_configurada" });
    const corpo = await lerJson(request);
    const email = normalizarEmail(corpo && corpo.email);
    if (!emailValido(email)) return responder(env, request, 400, { ok: false, erro: "email_invalido" });
    const t = agora();
    // Limite por e-mail: cooldown de 60s + máx. 3 envios/15min.
    const janelaEmail = await contarJanela("envios:" + email, JANELA_ENVIOS_EMAIL_SEGUNDOS);
    if (janelaEmail.ultimo && t - janelaEmail.ultimo < COOLDOWN_ENVIO_SEGUNDOS * 1000) {
      return responder(env, request, 429, { ok: false, erro: "limite_envios" });
    }
    if (janelaEmail.total >= MAX_ENVIOS_EMAIL) {
      return responder(env, request, 429, { ok: false, erro: "limite_envios" });
    }
    // Limite por IP: máx. 10 envios/hora (anti-abuso de envio em massa).
    const ip = request.headers.get("CF-Connecting-IP") || "sem-ip";
    const janelaIp = await contarJanela("ip:" + ip, JANELA_ENVIOS_IP_SEGUNDOS);
    if (janelaIp.total >= MAX_ENVIOS_IP) {
      return responder(env, request, 429, { ok: false, erro: "limite_envios" });
    }
    const codigo = novoCodigo();
    try {
      await enviarEmail(env, email, codigo);
    } catch {
      // Sem código gravado se o envio falhou: nada para verificar depois.
      return responder(env, request, 502, { ok: false, erro: "falha_envio" });
    }
    const hash = await hashCodigo(email, codigo, env.CODIGO_PEPPER);
    await kv.put("codigo:" + email,
      JSON.stringify({ hash, expiraEm: t + EXPIRACAO_SEGUNDOS * 1000, tentativas: 0 }),
      { expirationTtl: EXPIRACAO_SEGUNDOS });
    janelaEmail.total += 1; janelaEmail.ultimo = t;
    await registrarJanela("envios:" + email, janelaEmail, JANELA_ENVIOS_EMAIL_SEGUNDOS);
    janelaIp.total += 1;
    await registrarJanela("ip:" + ip, janelaIp, JANELA_ENVIOS_IP_SEGUNDOS);
    return responder(env, request, 200, { ok: true, expiraEmSegundos: EXPIRACAO_SEGUNDOS });
  }

  async function verificarCodigo(env, request) {
    if (!configurado(env)) return responder(env, request, 503, { ok: false, erro: "validacao_nao_configurada" });
    const corpo = await lerJson(request);
    const email = normalizarEmail(corpo && corpo.email);
    const codigo = String((corpo && corpo.codigo) || "").trim();
    if (!emailValido(email)) return responder(env, request, 400, { ok: false, erro: "email_invalido" });
    if (!codigoValido(codigo)) return responder(env, request, 400, { ok: false, erro: "codigo_invalido" });
    const bruto = await kv.get("codigo:" + email);
    if (!bruto) return responder(env, request, 400, { ok: false, erro: "codigo_expirado" });
    const reg = JSON.parse(bruto);
    if (agora() > reg.expiraEm) {
      await kv.delete("codigo:" + email);
      return responder(env, request, 400, { ok: false, erro: "codigo_expirado" });
    }
    if (reg.tentativas >= MAX_TENTATIVAS) {
      await kv.delete("codigo:" + email);
      return responder(env, request, 429, { ok: false, erro: "muitas_tentativas" });
    }
    const hash = await hashCodigo(email, codigo, env.CODIGO_PEPPER);
    if (!iguais(hash, reg.hash)) {
      reg.tentativas += 1;
      const restante = Math.max(1, Math.ceil((reg.expiraEm - agora()) / 1000));
      if (reg.tentativas >= MAX_TENTATIVAS) await kv.delete("codigo:" + email);
      else await kv.put("codigo:" + email, JSON.stringify(reg), { expirationTtl: restante });
      return responder(env, request, 400, {
        ok: false,
        erro: reg.tentativas >= MAX_TENTATIVAS ? "muitas_tentativas" : "codigo_incorreto",
      });
    }
    await kv.delete("codigo:" + email); // uso único
    return responder(env, request, 200, { ok: true, emailVerificado: email });
  }

  return async function fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      const headers = { "Access-Control-Allow-Methods": "POST, GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" };
      if (origensPermitidas(env).includes(origin)) headers["Access-Control-Allow-Origin"] = origin;
      return new Response(null, { status: 204, headers });
    }
    if (origin && !origensPermitidas(env).includes(origin)) {
      return responder(env, request, 403, { ok: false, erro: "origem_nao_permitida" });
    }
    if (request.method === "GET" && url.pathname === "/saude") {
      return responder(env, request, 200, { ok: true, configurado: configurado(env) });
    }
    if (request.method === "POST" && url.pathname === "/enviar-codigo") return enviarCodigo(env, request);
    if (request.method === "POST" && url.pathname === "/verificar-codigo") return verificarCodigo(env, request);
    return responder(env, request, 404, { ok: false, erro: "rota_nao_encontrada" });
  };
}

export default {
  fetch(request, env) {
    const manipulador = criarManipulador({
      kv: env.VALIDACAO_KV,
      enviarEmail: (e, email, codigo) => enviarEmailResend(e, email, codigo),
    });
    return manipulador(request, env);
  },
};
