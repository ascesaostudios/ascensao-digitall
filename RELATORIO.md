# Ascensão Digitall 2.0 — Relatório de correção (01/01/2027)

Ordem oficial de correção executada. **Autorização de publicação:** Maycon
disse em 01/01/2027 às 21:59: "Pode publicar quando acabar o site tem que
ser o mesmo link". Link mantido:
`https://ascesaostudios.github.io/ascensao-digitall/`; preços e checkouts
inalterados.

## Correções realizadas

1. **Conteúdo real dos produtos** — Páginas e sumários extraídos dos PDFs
   reais locais: **28/29 produtos** com páginas e capítulos verdadeiros
   (25 em `ebooks-digitall-capas` com 46p, Emagrecimento 61p, Renda Extra
   54p no PDF publicado local, Marketing Digital 46p). Descrições específicas por
   ebook a partir de subtítulo e capítulos reais; benefícios derivados dos
   capítulos. **Pendência:** "Domine a IA com o Muse" — PDF original não
   localizado localmente; página declara sumário em conferência, sem
   inventar páginas. Renda Extra conferido no PDF publicado local
   `Renda-Extra-na-Pratica-7bdc7b79.pdf`: **54 páginas**, sumário na p.4
   (a versão antiga de 51p foi descartada).
2. **Fonte única de dados** — `assets/data/produtos.json` é a única fonte
   (nome, preço, checkout, capa, páginas, sumário, descrição). Catálogo
   carrega o JSON via fetch (cópia embutida em `catalogo.js` removida).
   `build.py` gera as 29 páginas de produto, sitemap e robots a partir do
   JSON — escalar para 200+ é adicionar itens ao JSON e rodar o build.
3. **SEO** — `og:image` duplicado nas páginas de produto eliminado (havia 2);
   teste automatizado garante 1 canonical, 1 de cada og:*, title único e
   JSON-LD válido nas 38 páginas. Sitemap 37 URLs e robots regenerados.
4. **Analytics** — GA4 configurável em `assets/js/config.js`
   (`GA4_MEASUREMENT_ID` **vazio = pendência**: falta o ID real; nenhum ID
   inventado). Com ID, carrega só após aceite no aviso de cookies (LGPD).
   Eventos: `page_view`, `view_product`, `search`, `click_checkout`.
   Compra confirmada exige webhook Kiwify (pendência), não é o clique.
   **Estratégia webhook:** endpoint serverless (Cloudflare Worker/Vercel)
   recebe o webhook da Kiwify, valida assinatura/segredo, deduplica por
   ID do pedido, grava venda confirmada e só então envia evento de compra
   ao GA4 (Measurement Protocol) com valor/moeda; reembolso gera evento
   de estorno. Sem endpoint e segredo do proprietário, nada é simulado.
5. **Visual premium** — Cores oficiais; tipografia e hierarquia do produto
   (subtítulo dourado, especificações, sumário em 2 colunas), botão de
   compra dourado, aviso de cookies. Evidências em `relatorios/*.png`.
6. **Segurança/LGPD** — Scan de segredos sem achados; privacidade atualizada
   com consentimento; links externos `rel="noopener"`.

## Testes executados (evidências em `relatorios/`)

- **Lighthouse real** (Chrome headless, servidor local): Home Performance
  **98**, Acessibilidade **100**, SEO **100**; Catálogo 95/98/100; Produto
  100/100/100. Metas 90/95/95 atingidas. Remedir após publicar.
- **Checkouts:** 29/29 links Kiwify HTTP 200 (`checkouts.json`). Preço não
  vem no HTML inicial do checkout (JS), então a correspondência foi
  conferida contra o catálogo atual; compra de ponta a ponta pendente.
- **Estruturais** (`testes.py`): 38 páginas, 1.365 links internos, **0 erros**.
- **Funcional no Chrome:** busca `?q=receitas` → 2 de 29; filtro saúde →
  5 de 29. Screenshots desktop/mobile conferidos.

## Pendências

1. ID real do GA4 + Search Console após publicar.
2. PDF do "Domine a IA com o Muse" (páginas/sumário).
4. Webhook Kiwify (compras confirmadas) e prova social verdadeira.
5. Lighthouse pós-publicação e compra real de ponta a ponta.

## Avaliação sincera — 7 critérios

| Critério | Nota |
|---|---|
| Identidade visual e design | 93 |
| Experiência do usuário | 94 |
| Catálogo e produtos | 90 |
| Comercial e conversão | 91 |
| Tecnologia e desempenho | 95 |
| Segurança e conformidade | 93 |
| Marketing e posicionamento | 88 |

**Média: 644 ÷ 7 = 92,0/100** — abaixo dos 95, sem falha crítica. Falta para
95: GA4 com ID, PDF do Muse, prova social e compra de ponta a ponta.

## Revisão pós-crítica (01/01/2027)

- Fonte única confirmada: `catalogo.js` só tem `let PRODUTOS=[]` e
  `fetch('../assets/data/produtos.json')` — nenhuma lista embutida.
- JSON-LD: parse de todos os blocos nas 38 páginas, 0 inválidos;
  `og:image` exatamente 1 por página (teste automatizado).
- Textos-template removidos: descrições agora são páginas + subtítulo +
  capítulos do sumário real; "Dominar... passo a passo" eliminado.
- PDF do Muse: busca em todo o workspace (115 PDFs) não localizou
  arquivo do ebook; pendência mantida, sem inventar sumário.
- GA4 sem ID real = pendência; nenhuma coleta externa até o proprietário
  fornecer o ID.
- Lighthouse: evidências anteriores em `relatorios/` (Home 98/100/100,
  Catálogo 95/98/100, Produto 100/100/100); nova execução neste ambiente
  falhou ao lançar o Chrome (sandbox), sem alterar os relatórios salvos.

## Suporte + assistente automático (01/01/2027)

- Página `/suporte/` com busca nas dúvidas (compra, entrega Kiwify,
  Pix/cartão/boleto, reembolso 7 dias, leitura no celular, acesso e troca
  de e-mail), botão Instagram @ascensao.digitall e links no menu/rodapé de
  todas as páginas, home e produtos. Sem chat falso nem promessa 24h.
- Chat "💬 Suporte" em todas as páginas: assistente **automático** com base
  local (FAQ + `produtos.json` dos 29 ebooks), respostas por intenção
  (preço/páginas/sumário/checkout por título, pagamento, entrega, reembolso,
  acesso, troca de e-mail), fallback para o Instagram sem inventar.
- IA externa futura: `AD_CONFIG.ASSISTENTE_ENDPOINT` em `config.js`
  (servidor próprio guarda a chave; nenhuma chave no site). Vazio = local.
- Testes: 9 perguntas conferidas (preço/páginas corretos, Pix não recebido,
  reembolso, celular, troca de e-mail, sem garantia, fora da base →
  fallback, humano → Instagram); estruturais 39 páginas, 0 erros;
  sitemap com `/suporte/` (38 URLs).

## Suporte IA — base 100 + homologação 200 cenários (01/01/2027)

- Base inicial de **100 perguntas/respostas reais** em
  `assets/js/assistente.js`: compra 12, pagamento 12, entrega 10,
  acesso 12, reembolso 10, leitura 10, conta 10, segurança 10,
  produtos 14. Respostas só com políticas já publicadas no site
  (Kiwify, reembolso 7 dias, PDF, uso pessoal, sem garantia de
  resultado, contato @ascensao.digitall em dias úteis); o que não
  está confirmado (cupom, combo, WhatsApp, nota, lançamento) é
  declarado como não confirmado, sem inventar política.
- **Fallback com botão clicável “Falar no Instagram”** abrindo
  https://www.instagram.com/ascensao.digitall/ em nova aba
  (`rel="noopener noreferrer"`), exibido no fallback e em toda
  resposta que direciona ao Instagram — não só o texto @.
- Homologação automatizada em `testes-suporte.js`
  (`node testes-suporte.js`): **200 cenários — 200 pass, 0 fail**
  (100 perguntas exatas da base, 50 paráfrases de clientes,
  29 produtos preço+checkout, 21 bordas/fallback/segurança).
  Evidências: `relatorios/testes-suporte.md` e
  `relatorios/testes-suporte.json`. Primeira rodada: 175/200;
  falhas de sinônimo/prioridade corrigidas e reexecutadas até
  200/200. Testes estruturais do site: 0 erros.
- Não publicado nesta etapa (aguardando o agente pai/Maycon).

## Formulário de atendimento humano no chat (01/01/2027)

- Quando a pessoa pede atendente/especialista/humano/pessoa real/
  "falar com alguém" (detecção por intenção em `querHumano`), o chat
  abre formulário dentro da conversa com **Nome, Telefone (com DDD),
  E-mail e Dúvida — todos obrigatórios**, com validação e erro por
  campo. Chip "Falar com atendente" também abre. Não dispara em
  "comprar para outra pessoa" nem "como falo com a loja?".
- Botão **"Enviar no direct" nasce travado** e só libera quando os 4
  campos estão completos e válidos (validação a cada digitação).
- Ao enviar: mensagem é preparada e copiada (com botão "Copiar
  mensagem" e texto visível para copiar manualmente) e o Instagram
  @ascensao.digitall abre em nova aba para colar no direct.
  **Nada é enviado a servidor** e o chat avisa que só chega à loja
  quando a pessoa enviar pelo Instagram — sem promessa de recebimento.
  Aviso para nunca informar senha/código/cartão.
- Testes: homologação mantida **200/200** + **32/32** do formulário
  (10 detecções, 6 não-detecções, válido/+55/fixo, 9 bloqueios,
  mensagem com 4 campos, botão travado, obrigatórios, sem servidor)
  em `testes-suporte.js`; evidências em `relatorios/testes-suporte.*`.
  Testes estruturais do site: 0 erros. Sem teste de DOM automatizado
  neste ambiente (sem jsdom) — conferir visual no navegador ao publicar.
- Não publicado nesta etapa (aguardando o agente pai/Maycon).

## Verificação de e-mail por código no formulário de atendente (01/01/2027)

- Fluxo no chat: preencher e-mail válido → botão **"Enviar código
  para meu e-mail"** → campo **código de 6 dígitos** → **"Verificar
  código"** → selo verde **"✓ E-mail verificado"**. Botão **"Enviar no
  direct" só libera com os 4 campos válidos E o e-mail atual
  verificado** (`podeEnviarFormulario`); trocar o e-mail depois de
  verificar invalida a verificação. Mensagem preparada marca
  "(e-mail verificado)". Reenvio com espera de 60s na tela.
- Como o GitHub Pages é estático, o envio/conferência fica num
  **Worker Cloudflare pronto em `servidor-validacao/`** (worker.js +
  wrangler.toml + README passo a passo), enviando pela **Resend** com a
  chave **só como secret** do Worker — nenhuma chave no site/GitHub
  (teste estrutural agora também procura padrão de chave Resend).
  Endpoints `POST /enviar-codigo`, `POST /verificar-codigo`,
  `GET /saude`; código vale **10 min**, uso único, máx. 5 tentativas,
  reenvio ≥60s, máx. 3 envios/15min por e-mail e 10/hora por IP; no KV
  só o **hash** do código; CORS só para a origem do site.
  `VALIDACAO_EMAIL_ENDPOINT` em `assets/js/config.js`.
- **PENDÊNCIA clara (sem conta/chave/domínio):** ainda não há conta
  Resend/Cloudflare nem domínio de envio verificado (a Resend sem
  domínio verificado só entrega ao dono da conta; o site é
  github.io). Endpoint fica **vazio** de propósito: o formulário mostra
  "Verificação de e-mail ainda não ativada (pendente de configuração
  do servidor)" e o **botão do direct NÃO libera** em modo não
  verificado. Ativação: passo a passo em `servidor-validacao/README.md`
  (domínio → chave Resend → KV/secret/deploy Cloudflare → colar URL no
  config → teste de ponta a ponta). Nada publicado nesta etapa.
- Privacidade atualizada: nome/telefone/dúvida só no navegador; e-mail
  só para o código de verificação.
- Testes mock (sem rede/chave real): Worker **25/25**
  (`node servidor-validacao/testes-validacao.mjs` — fluxo, hash no KV,
  expiração, tentativas, limites e-mail/IP, CORS, 503 sem secret,
  falha Resend sem gravar código, chave só no header); site
  **200/200 + formulário 32/32 + validação de e-mail 20/20**
  (`node testes-suporte.js`); estruturais 0 erros. Sem teste de DOM
  automatizado neste ambiente — conferir visual ao publicar/ativar.

## Remoção da verificação de e-mail (02/01/2027)

- A pedido do dono ("Tira validação de e-mail do site de vendas"), a
  verificação por código foi **removida do site**: sem botão "Enviar
  código", sem campo de código, sem selo de e-mail verificado, sem
  `VALIDACAO_EMAIL_ENDPOINT` no `config.js` e sem pasta
  `servidor-validacao/` no pacote (código do Worker arquivado fora do
  site, em `arquivo-validacao-email-removida/`, para eventual retorno).
  A seção anterior fica como histórico.
- Formulário de atendente: **"Enviar no direct" libera direto com os
  4 campos completos e válidos** (nome, telefone com DDD, e-mail em
  formato válido e dúvida). Nada é enviado a servidor; a mensagem é
  preparada para copiar/colar no direct do Instagram.
- Botão **"Falar no Instagram" só aparece quando a IA não souber**
  (resposta fallback), não em respostas conhecidas que apenas citam o
  @ da loja. O link "Abrir Instagram para colar" do fluxo do
  formulário permanece, pois faz parte do envio ao direct.
- Privacidade atualizada: nome, telefone, e-mail e dúvida ficam só no
  navegador.
- Testes: suporte **200/200**, formulário **32/32**, sem-validação
  **11/11** (`node testes-suporte.js`); estruturais em `testes.py`.
