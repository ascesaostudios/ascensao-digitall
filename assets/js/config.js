// Configuração do site — Ascensão Digitall 2.0
// PENDÊNCIA: preencher GA4_MEASUREMENT_ID com o ID real (formato G-XXXX)
// criado na conta Google Analytics do proprietário. Vazio = nenhum dado é
// enviado a terceiros; eventos ficam só no dataLayer local.
// ASSISTENTE_ENDPOINT: URL de servidor próprio (guarda a chave da IA).
// Vazio = assistente local. NUNCA coloque chave de API aqui.
// VALIDACAO_EMAIL_ENDPOINT: URL pública do Worker Cloudflare de
// verificação de e-mail. A chave da Resend fica somente como secret no
// Worker; nunca coloque essa chave neste arquivo ou no site.
window.AD_CONFIG = {
  GA4_MEASUREMENT_ID: "",
  ASSISTENTE_ENDPOINT: "",
  VALIDACAO_EMAIL_ENDPOINT: "https://ascensao-digitall-validacao.mayconbari1.workers.dev"
};
