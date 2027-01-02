# Ascensão Digitall 2.0 — código-fonte

Reconstrução completa da loja, desenvolvida separada do site atual.
Maycon autorizou em 01/01/2027 às 21:59: "Pode publicar quando acabar o
site tem que ser o mesmo link". Link:
https://ascesaostudios.github.io/ascensao-digitall/ (preços/checkouts inalterados).

## Estrutura

```
index.html                  Página inicial
catalogo/index.html         Catálogo (busca, filtros, ordenação)
produto/<slug>/index.html   29 páginas individuais de produto
sobre/ faq/ contato/        Páginas institucionais
privacidade/ termos/ reembolso/  Políticas (reembolso: 7 dias)
404.html                    Erro personalizado
sitemap.xml robots.txt      SEO (37 URLs)
favicon.ico                 Favicon
assets/css/style.css        Design system (cores oficiais)
assets/js/main.js           Menu mobile + rastreamento de cliques
assets/js/catalogo.js       Busca/filtros/ordenação (dados via fetch do JSON)
assets/js/config.js         GA4/assistente/validação de e-mail (IDs/endpoints reais)
servidor-validacao/         Worker Cloudflare + Resend: código de verificação de e-mail (ver README da pasta; pendente de conta/domínio)
assets/js/analytics.js      GA4 com consentimento LGPD + eventos
build.py                    Gera páginas de produto, sitemap e robots do JSON
testes.py                   Testes estruturais (links, SEO, JSON-LD, segredos)
relatorios/                 Lighthouse, checkouts, screenshots, testes
assets/data/produtos.json   FONTE ÚNICA dos produtos (preço, checkout, páginas, sumário)
assets/img/capas/           Capas otimizadas WebP 720px (29)
assets/img/thumbs/          Miniaturas WebP 360px (29)
assets/img/og.jpg           Imagem de compartilhamento
RELATORIO.md                Testes, desempenho, SEO, acessibilidade e avaliação
```

## Identidade

Azul-marinho `#14243A`, azul secundário `#203B59`, dourado `#C8A45D`,
branco `#FFFFFF`, fundo claro `#F7F8FA`.

## Como testar localmente

```bash
cd site-digitall-2.0
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Publicação

Hospedagem prevista: GitHub Pages, no mesmo endereço atual
(`https://ascesaostudios.github.io/ascensao-digitall/`), para não quebrar
anúncios. Canonical, sitemap e Open Graph já apontam para esse endereço.
Publicado no mesmo link após a autorização citada acima.

## Analytics

Cliques em produto/checkout são registrados em `window.dataLayer` e em
`localStorage` (`ad_clicks`), sem nenhum ID externo inventado. Para ligar
Google Analytics/Ads, basta inserir a tag oficial com o ID real e mapear
os eventos `view_product` e `click_checkout`.
