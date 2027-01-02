// Testes mock do Worker de verificação de e-mail (sem rede, sem chave real).
// Uso: node servidor-validacao/testes-validacao.mjs
import { criarManipulador, enviarEmailResend, hashCodigo, montarEmailVerificacao, tipoRemetente, VERSAO_WORKER } from "./worker.js";

let pass = 0, fail = 0;
function ok(nome, cond) {
  if (cond) { pass++; } else { fail++; console.log("FAIL:", nome); }
}
function kvMock() {
  const m = new Map();
  return {
    mapa: m,
    async get(k) { return m.has(k) ? m.get(k) : null; },
    async put(k, v) { m.set(k, v); },
    async delete(k) { m.delete(k); },
  };
}
const ORIGEM = "https://ascesaostudios.github.io";
function req(caminho, corpo, extras = {}) {
  return new Request("https://worker.exemplo" + caminho, {
    method: extras.method || "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGEM, "CF-Connecting-IP": extras.ip || "1.2.3.4", ...(extras.headers || {}) },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
}
const ENV = { RESEND_API_KEY: "chave-de-teste", EMAIL_FROM: "Loja <suporte@exemplo.com>", ALLOWED_ORIGINS: ORIGEM };

let relogio = 1_700_000_000_000;
const enviados = [];
const kv = kvMock();
const fetchWorker = criarManipulador({
  kv,
  enviarEmail: async (env, email, codigo) => { enviados.push({ email, codigo }); },
  agora: () => relogio,
  gerarCodigo: () => "123456",
});
const chamar = async (r, env = ENV) => {
  const resp = await fetchWorker(r, env);
  return { status: resp.status, corpo: await resp.json().catch(() => ({})), headers: resp.headers };
};

// Saúde e configuração
let r = await chamar(req("/saude", undefined, { method: "GET" }));
ok("GET /saude configurado + versão/remetente", r.status === 200 && r.corpo.configurado === true && r.corpo.versao === VERSAO_WORKER && r.corpo.remetenteTipo === "dominio_configurado");
r = await chamar(req("/saude", undefined, { method: "GET" }), { ALLOWED_ORIGINS: ORIGEM });
ok("GET /saude sem chave = não configurado", r.corpo.configurado === false);
r = await chamar(req("/enviar-codigo", { email: "maria@email.com" }), { ALLOWED_ORIGINS: ORIGEM });
ok("enviar sem secret = 503 validacao_nao_configurada", r.status === 503 && r.corpo.erro === "validacao_nao_configurada");

// Origem e rota
r = await chamar(req("/enviar-codigo", { email: "maria@email.com" }, { headers: { Origin: "https://site-malicioso.exemplo" } }));
ok("origem estranha = 403", r.status === 403);
r = await chamar(req("/outra-rota", {}));
ok("rota desconhecida = 404", r.status === 404);
const pre = await fetchWorker(new Request("https://worker.exemplo/enviar-codigo", { method: "OPTIONS", headers: { Origin: ORIGEM } }), ENV);
ok("CORS preflight libera origem oficial", pre.status === 204 && pre.headers.get("Access-Control-Allow-Origin") === ORIGEM);

// Validação de entrada
r = await chamar(req("/enviar-codigo", { email: "nao-e-email" }));
ok("e-mail inválido = 400", r.status === 400 && r.corpo.erro === "email_invalido");
r = await chamar(req("/verificar-codigo", { email: "maria@email.com", codigo: "12" }));
ok("código fora do formato = 400", r.status === 400 && r.corpo.erro === "codigo_invalido");

// Fluxo feliz: enviar -> KV só com hash -> verificar -> uso único
r = await chamar(req("/enviar-codigo", { email: " Maria@Email.com " }));
ok("enviar código ok (normaliza e-mail)", r.status === 200 && r.corpo.ok === true && enviados.length === 1 && enviados[0].email === "maria@email.com");
const gravado = kv.mapa.get("codigo:maria@email.com") || "";
ok("KV guarda só hash, nunca o código", gravado.includes(await hashCodigo("maria@email.com", "123456")) && !gravado.includes('"123456"'));
ok("CORS na resposta p/ origem oficial", r.headers.get("Access-Control-Allow-Origin") === ORIGEM);
r = await chamar(req("/verificar-codigo", { email: "maria@email.com", codigo: "000000" }));
ok("código errado = codigo_incorreto", r.status === 400 && r.corpo.erro === "codigo_incorreto");
r = await chamar(req("/verificar-codigo", { email: "maria@email.com", codigo: "123456" }));
ok("código certo verifica", r.status === 200 && r.corpo.ok === true && r.corpo.emailVerificado === "maria@email.com");
r = await chamar(req("/verificar-codigo", { email: "maria@email.com", codigo: "123456" }));
ok("código é uso único", r.status === 400 && r.corpo.erro === "codigo_expirado");

// Cooldown e limite por e-mail (3/15min)
r = await chamar(req("/enviar-codigo", { email: "maria@email.com" }));
ok("reenvio imediato = 429 cooldown", r.status === 429 && r.corpo.erro === "limite_envios");
relogio += 61_000;
r = await chamar(req("/enviar-codigo", { email: "maria@email.com" }));
ok("reenvio após 60s ok", r.status === 200);
relogio += 61_000;
r = await chamar(req("/enviar-codigo", { email: "maria@email.com" }));
ok("3º envio na janela ok", r.status === 200);
relogio += 61_000;
r = await chamar(req("/enviar-codigo", { email: "maria@email.com" }));
ok("4º envio/15min = 429", r.status === 429);

// Expiração (10 min)
relogio += 11 * 60_000;
r = await chamar(req("/verificar-codigo", { email: "maria@email.com", codigo: "123456" }));
ok("código expirado após 10 min", r.status === 400 && r.corpo.erro === "codigo_expirado");

// Tentativas: 5 erradas invalidam
await chamar(req("/enviar-codigo", { email: "joao@email.com" }));
let ultimo;
for (let i = 0; i < 5; i++) ultimo = await chamar(req("/verificar-codigo", { email: "joao@email.com", codigo: "999999" }));
ok("5ª tentativa errada = muitas_tentativas", ultimo.corpo.erro === "muitas_tentativas");
r = await chamar(req("/verificar-codigo", { email: "joao@email.com", codigo: "123456" }));
ok("após limite, nem o código certo vale", r.status === 400);

// Limite por IP (10/hora), e-mails diferentes
let limiteIp = false;
for (let i = 0; i < 12; i++) {
  relogio += 61_000;
  const rr = await chamar(req("/enviar-codigo", { email: "user" + i + "@email.com" }, { ip: "9.9.9.9" }));
  if (rr.status === 429) { limiteIp = true; break; }
}
ok("limite de envios por IP", limiteIp);

// Falha da Resend: 502 e nenhum código gravado
const kv2 = kvMock();
const fetchFalha = criarManipulador({
  kv: kv2,
  enviarEmail: async () => { throw new Error("resend_500"); },
  agora: () => relogio,
  gerarCodigo: () => "654321",
});
const respFalha = await fetchFalha(req("/enviar-codigo", { email: "ana@email.com" }), ENV);
ok("falha Resend = 502 sem gravar código", respFalha.status === 502 && !kv2.mapa.has("codigo:ana@email.com"));

// enviarEmailResend: monta chamada certa, chave só no header
let chamadaResend = null;
await enviarEmailResend(ENV, "maria@email.com", "123456", async (url, opts) => {
  chamadaResend = { url, opts };
  return { ok: true, status: 200 };
});
const corpoResend = JSON.parse(chamadaResend.opts.body);
ok("Resend: endpoint/from/to/código no corpo",
  chamadaResend.url === "https://api.resend.com/emails"
  && corpoResend.from === ENV.EMAIL_FROM
  && corpoResend.to[0] === "maria@email.com"
  && corpoResend.text.includes("123456"));
ok("Resend: chave só no Authorization, fora do corpo",
  chamadaResend.opts.headers.Authorization === "Bearer chave-de-teste"
  && !chamadaResend.opts.body.includes("chave-de-teste"));


// E-mail profissional atual: logo oficial publicada + código/validade
const emailProfissional = montarEmailVerificacao("123456");
ok("e-mail com logo oficial e código",
  emailProfissional.html.includes("https://ascesaostudios.github.io/ascensao-digitall/assets/img/logo-digitall.jpg")
  && emailProfissional.html.includes("123456")
  && emailProfissional.text.includes("10 minutos"));
ok("tipoRemetente reconhece teste Resend",
  tipoRemetente({ EMAIL_FROM: "Ascensão Digitall <onboarding@resend.dev>" }) === "teste_resend");

// Recusa típica do remetente de teste: diagnóstico seguro, sem vazar bruto/chave
let erroTeste = null;
try {
  await enviarEmailResend(
    { RESEND_API_KEY: "chave-de-teste", EMAIL_FROM: "Ascensão Digitall <onboarding@resend.dev>" },
    "cliente@email.com", "123456",
    async () => ({ ok: false, status: 403, json: async () => ({ name: "validation_error", message: "You can only send testing emails to your own email address. To send emails to other recipients, please verify a domain." }) })
  );
} catch (e) { erroTeste = e; }
ok("onboarding p/ terceiro = destinatario_restrito_remetente_teste",
  erroTeste && erroTeste.codigoSeguro === "destinatario_restrito_remetente_teste"
  && !String(erroTeste.message).includes("chave-de-teste"));

const kv3 = kvMock();
const fetchRestrito = criarManipulador({
  kv: kv3,
  enviarEmail: async () => { const e = new Error("resend_403"); e.codigoSeguro = "destinatario_restrito_remetente_teste"; throw e; },
  agora: () => relogio,
  gerarCodigo: () => "111111",
});
const respRestrito = await fetchRestrito(req("/enviar-codigo", { email: "cliente@email.com" }),
  { ...ENV, EMAIL_FROM: "Ascensão Digitall <onboarding@resend.dev>" });
const corpoRestrito = await respRestrito.json();
ok("handler devolve diagnóstico seguro + remetenteTipo/versão",
  respRestrito.status === 502
  && corpoRestrito.erro === "destinatario_restrito_remetente_teste"
  && corpoRestrito.remetenteTipo === "teste_resend"
  && corpoRestrito.versao === VERSAO_WORKER
  && !JSON.stringify(corpoRestrito).includes("cliente@email.com")
  && !kv3.mapa.has("codigo:cliente@email.com"));

console.log(pass + "/" + (pass + fail) + " testes do Worker pass");
process.exit(fail ? 1 : 0);
