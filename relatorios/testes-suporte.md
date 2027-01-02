# Testes do assistente de suporte — 200 cenários

- Base: **100 perguntas/respostas** (compra 12, pagamento 12, entrega 10, acesso 12, reembolso 10, leitura 10, conta 10, segurança 10, produtos 14)
- Resultado: **200/200 pass, 0 fail**
- Botão clicável “Falar no Instagram” no fallback: **OK** (https://www.instagram.com/ascensao.digitall/)
- Formulário humano (atendente/especialista/humano/pessoa): **32/32 pass** — detecção, validação dos 4 campos obrigatórios, botão “Enviar no direct” travado até tudo válido + e-mail verificado, mensagem preparada para colar no Instagram
- Verificação de e-mail por código: **22/22 pass** — gating (sem verificar não libera; trocou o e-mail, invalida), cliente mock enviar/verificar, pendência sem endpoint, selo verde. Worker: `node servidor-validacao/testes-validacao.mjs` (cenários mock, incl. remetente de teste/logo/diagnóstico seguro)

| Tipo | Pass/Total |
|---|---|
| base-exata | 100/100 |
| parafrase | 50/50 |
| produto | 29/29 |
| borda | 21/21 |

Sem falhas.
