// Configuração do site — Ascensão Digitall 2.0
// PENDÊNCIA: preencher GA4_MEASUREMENT_ID com o ID real (formato G-XXXX)
// criado na conta Google Analytics do proprietário. Vazio = nenhum dado é
// enviado a terceiros; eventos ficam só no dataLayer local.
// ASSISTENTE_ENDPOINT: URL de servidor próprio (guarda a chave da IA).
// Vazio = assistente local. NUNCA coloque chave de API aqui.
// VALIDACAO_EMAIL_ENDPOINT: URL do Worker Cloudflare de verificação de
// e-mail (pasta servidor-validacao/; a chave da Resend fica só como
// secret no Worker). Ex.: "https://validacao-email.<conta>.workers.dev"
// PENDÊNCIA (01/01/2027): sem conta Resend/Cloudflare e sem domínio de
// envio verificado, fica vazio de propósito — nesse modo o formulário de
// atendente NÃO libera o botão "Enviar no direct" (e-mail não verificado
// não envia). Preencher só depois do deploy e do teste do Worker.
window.AD_CONFIG = { GA4_MEASUREMENT_ID: "", ASSISTENTE_ENDPOINT: "", VALIDACAO_EMAIL_ENDPOINT: "" };
