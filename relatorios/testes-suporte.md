# Testes do assistente de suporte — 200 cenários

- Base: **100 perguntas/respostas** (compra 12, pagamento 12, entrega 10, acesso 12, reembolso 10, leitura 10, conta 10, segurança 10, produtos 14)
- Resultado: **200/200 pass, 0 fail**
- Botão clicável “Falar no Instagram” no fallback: **OK** (https://www.instagram.com/ascensao.digitall/)
- Formulário humano (atendente/especialista/humano/pessoa): **32/32 pass** — detecção, validação dos 4 campos obrigatórios, botão “Enviar no direct” travado até os 4 campos completos/válidos (sem código), mensagem preparada para colar no Instagram
- Sem verificação de e-mail (removida 02/01/2027): **11/11 pass** — formulário completo libera direto, sem campo/botões de código, sem endpoint no config, privacidade atualizada e botão “Falar no Instagram” só no fallback (IA não souber)

| Tipo | Pass/Total |
|---|---|
| base-exata | 100/100 |
| parafrase | 50/50 |
| produto | 29/29 |
| borda | 21/21 |

Sem falhas.
