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
export const VERSAO_WORKER = "2027-01-02-logo-remetente-diagnostico";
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

export function montarEmailVerificacao(codigo){
 const logo="https://ascesaostudios.github.io/ascensao-digitall/assets/img/logo-digitall.jpg";
 const text="ASCENSÃO DIGITALL\n\nSeu código de verificação\n\nRecebemos uma solicitação para verificar seu e-mail no suporte da Ascensão Digitall.\n\nSeu código é: "+codigo+"\n\nEle vale por 10 minutos e só pode ser usado uma vez. Digite o código no formulário de suporte do site.\n\nSe você não solicitou este código, ignore esta mensagem. Nossa equipe nunca solicitará este código. Nunca compartilhe com ninguém.\n\nAscensão Digitall";
 const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Seu código de verificação — Ascensão Digitall</title></head>
<body style="margin:0;padding:0;background:#F7F8FA;font-family:Arial,Helvetica,sans-serif;color:#14243A">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">Seu código de verificação da Ascensão Digitall vale por 10 minutos.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F7F8FA"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border:1px solid #E3E7EE;border-radius:18px;overflow:hidden">
<tr><td align="center" style="background:#14243A;padding:30px 24px 26px"><img src="${logo}" width="72" height="72" alt="Ascensão Digitall" style="display:block;width:72px;height:72px;object-fit:contain;border:0"><div style="margin-top:12px;color:#FFFFFF;font-size:22px;font-weight:700;letter-spacing:2px">ASCENSÃO <span style="color:#C8A45D">DIGITALL</span></div><div style="margin-top:6px;color:#D8DEE8;font-size:13px">Ebooks práticos para aprender e aplicar</div></td></tr>
<tr><td style="height:4px;background:#C8A45D;font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:36px 40px 30px"><h1 style="margin:0 0 14px;font-size:28px;line-height:1.25;color:#14243A;text-align:center">Seu código de verificação</h1>
<p style="margin:0 0 24px;font-size:16px;line-height:1.65;color:#405168;text-align:center">Recebemos uma solicitação para verificar seu e-mail no suporte da Ascensão Digitall. Use o código abaixo para continuar:</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="background:#F7F8FA;border:1px solid #E3E7EE;border-top:3px solid #C8A45D;border-radius:14px;padding:24px 12px"><div style="font-size:38px;line-height:1.2;font-weight:700;letter-spacing:10px;color:#14243A">${codigo}</div></td></tr></table>
<p style="margin:20px 0 0;font-size:15px;line-height:1.6;color:#405168;text-align:center">Este código vale por <strong style="color:#14243A">10 minutos</strong> e só pode ser usado <strong style="color:#14243A">uma vez</strong>.</p></td></tr>
<tr><td style="padding:0 40px 34px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FFF9EC;border:1px solid #EAD9AE;border-radius:12px"><tr><td style="padding:16px 18px;font-size:14px;line-height:1.6;color:#5B4A20"><strong>Segurança:</strong> se você não solicitou este código, ignore esta mensagem. Nossa equipe nunca solicitará este código. Nunca compartilhe com ninguém.</td></tr></table></td></tr>
<tr><td align="center" style="background:#203B59;padding:22px 24px;color:#D8DEE8;font-size:13px;line-height:1.6"><strong style="color:#FFFFFF">Ascensão Digitall</strong><br>Mensagem automática de verificação. Não responda a este e-mail.</td></tr>
</table></td></tr></table></body></html>`;
 return {subject:"Seu código de verificação — Ascensão Digitall",text,html};
}
export function tipoRemetente(env) {
  const remetente = String((env && env.EMAIL_FROM) || "").trim().toLowerCase();
  if (!remetente) return "ausente";
  if (remetente.includes("onboarding@resend.dev")) return "teste_resend";
  return "dominio_configurado";
}

// Diagnóstico seguro: traduz a recusa da Resend para um código nosso,
// sem devolver mensagem bruta, chave, destinatário ou código ao site.
export function classificarErroResend(status, corpo, env) {
  const texto = [corpo && corpo.name, corpo && corpo.message, corpo && corpo.error]
    .filter(Boolean).join(" ").toLowerCase();
  if (tipoRemetente(env) === "teste_resend" &&
      /only send|testing emails|your own email|verify a domain|domain.*not verified|not verified/.test(texto)) {
    return "destinatario_restrito_remetente_teste";
  }
  if (/domain.*not verified|not verified|sender.*not.*verified|from.*domain/.test(texto)) {
    return "remetente_nao_verificado";
  }
  if (status === 401 || /invalid api key|unauthorized|api key.*invalid/.test(texto)) {
    return "chave_resend_invalida";
  }
  if (status === 429 || /rate limit|too many requests|quota/.test(texto)) return "limite_resend";
  if (status >= 500) return "provedor_indisponivel";
  return "falha_envio";
}

// Envio real pela Resend. A chave vem do secret do Worker (env).
export async function enviarEmailResend(env, email, codigo, fetchFn) {
  const chamar = fetchFn || fetch;
  const mensagem = montarEmailVerificacao(codigo);
  const resp = await chamar("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.EMAIL_FROM, to: [email], subject: mensagem.subject, text: mensagem.text, html: mensagem.html }),
  });
  if (!resp.ok) {
    let corpo = {};
    try { corpo = await resp.json(); } catch { corpo = {}; }
    const erro = new Error("resend_" + resp.status);
    erro.codigoSeguro = classificarErroResend(resp.status, corpo, env);
    erro.statusProvedor = resp.status;
    throw erro;
  }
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
    } catch (e) {
      // Sem código gravado se o envio falhou: nada para verificar depois.
      // Só código seguro de diagnóstico; nunca mensagem bruta da Resend.
      const permitidos = ["destinatario_restrito_remetente_teste", "remetente_nao_verificado",
        "chave_resend_invalida", "limite_resend", "provedor_indisponivel", "falha_envio"];
      const erro = permitidos.includes(e && e.codigoSeguro) ? e.codigoSeguro : "falha_envio";
      return responder(env, request, 502, { ok: false, erro, remetenteTipo: tipoRemetente(env), versao: VERSAO_WORKER });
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
      return responder(env, request, 200, {
        ok: true,
        servico: "ascensao-digitall-validacao",
        configurado: configurado(env),
        remetenteTipo: tipoRemetente(env),
        versao: VERSAO_WORKER,
      });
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
