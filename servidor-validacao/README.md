# Servidor de verificação de e-mail (Cloudflare Worker + Resend)

O formulário "Falar com atendente" do site só libera o botão
**Enviar no direct** depois que a pessoa prova que o e-mail é dela:
o site pede um código de 6 dígitos, o código chega no e-mail, a pessoa
digita e aparece o selo verde **✓ E-mail verificado**.

Como o site é estático (GitHub Pages), ele não pode guardar chave de
API nem enviar e-mail. Quem faz isso é este Worker (gratuito nos planos
free da Cloudflare e da Resend, dentro dos limites deles).

## Estado atual: Worker configurado (02/01/2027)

- Worker publicado em
  `https://ascensao-digitall-validacao.mayconbari1.workers.dev`;
- `/saude` respondeu `ok:true` e `configurado:true` após a implantação
  do secret da Resend;
- em 02/01/2027, o `/saude` ao vivo ainda não trazia `versao` nem
  `remetenteTipo`: prova de que a Cloudflare estava com código anterior
  ao `worker.js` local (e-mail profissional com logo + diagnóstico).
  É preciso colar/implantar o `worker.js` atual no Worker existente,
  preservando secret `RESEND_API_KEY`, variáveis e KV `VALIDACAO_KV`;
  depois o `/saude` deve mostrar
  `versao:"2027-01-02-logo-remetente-diagnostico"` e
  `remetenteTipo:"teste_resend"` enquanto durar o remetente de teste;
- `VALIDACAO_EMAIL_ENDPOINT` em `assets/js/config.js` aponta para esse
  Worker, sem nenhuma chave no site;
- o formulário só libera **Enviar no direct** com os quatro campos
  válidos e o e-mail verificado.

**Ressalva de entrega:** enquanto o remetente for
`onboarding@resend.dev`, a Resend pode entregar somente para o e-mail
do dono da conta. Para clientes em geral, ainda é necessário verificar
um domínio próprio na Resend e trocar `EMAIL_FROM` para um remetente
desse domínio, seguido de teste ponta a ponta.

## Referência de ativação/manutenção

1. **Domínio de envio na Resend** — criar conta gratuita em
   resend.com e verificar um domínio próprio (registros DNS que a
   Resend mostra). Sem domínio verificado, a Resend só entrega para o
   e-mail do dono da conta — não serve para clientes. O site atual é
   `ascesaostudios.github.io` (sem domínio próprio), então este é o
   pré-requisito real: ter um domínio (ex.: `ascensaodigitall.com.br`).
2. **Chave da Resend** — criar API key na Resend (só permissão de
   envio). Ela nunca vai para o site nem para o GitHub.
3. **Cloudflare** — conta gratuita; instalar o Wrangler
   (`npm i -g wrangler`), `wrangler login` e, nesta pasta:
   ```bash
   npx wrangler kv namespace create VALIDACAO_KV   # colar o id no wrangler.toml
   npx wrangler secret put RESEND_API_KEY          # colar a chave (fica só na Cloudflare)
   npx wrangler secret put CODIGO_PEPPER           # opcional: texto aleatório longo
   ```
4. Preencher `EMAIL_FROM` no `wrangler.toml` com remetente do domínio
   verificado, ex.: `Ascensão Digitall <suporte@seudominio.com.br>`.
5. `npx wrangler deploy` — copiar a URL retornada
   (`https://validacao-email-ascensao-digitall.<conta>.workers.dev`).
6. Colar essa URL em `VALIDACAO_EMAIL_ENDPOINT` no
   `assets/js/config.js` do site e publicar o site.
7. Testar de ponta a ponta: pedir código com um e-mail real, conferir
   chegada (entrada/spam), verificar, selo verde, botão liberando só
   com os 4 campos válidos + e-mail verificado.

## Endpoints

| Rota | Método | Corpo | Resposta |
|---|---|---|---|
| `/enviar-codigo` | POST | `{email}` | `{ok:true, expiraEmSegundos:600}` |
| `/verificar-codigo` | POST | `{email, codigo}` | `{ok:true, emailVerificado}` |
| `/saude` | GET | — | `{ok:true, configurado}` |

Erros: `email_invalido`/`codigo_invalido`/`codigo_incorreto`/
`codigo_expirado` (400), `limite_envios`/`muitas_tentativas` (429),
`origem_nao_permitida` (403), `validacao_nao_configurada` (503, sem
secret/remetente/KV) e, no envio (502), diagnóstico seguro sem mensagem
bruta/chave/destinatário/código:
`destinatario_restrito_remetente_teste` (remetente
`onboarding@resend.dev` tentando outro e-mail),
`remetente_nao_verificado`, `chave_resend_invalida`, `limite_resend`,
`provedor_indisponivel` ou `falha_envio`.

## Segurança e limites

- Código de 6 dígitos gerado com aleatoriedade criptográfica, vale
  **10 minutos**, **uso único**, máx. **5 tentativas**.
- No KV fica só o **hash SHA-256** do código (com pepper opcional),
  nunca o código em texto; nome/telefone/dúvida nunca chegam ao Worker.
- Reenvio no mínimo a cada **60s**, máx. **3 envios/15min por e-mail**
  e **10 envios/hora por IP**.
- CORS só para a origem do site (`ALLOWED_ORIGINS` no `wrangler.toml`).
- A chave da Resend existe só como secret da Cloudflare.

## Testes (mock, sem rede e sem chave real)

```bash
node servidor-validacao/testes-validacao.mjs   # Worker: cenários mock
node testes-suporte.js                          # site: fluxo + gating
```
