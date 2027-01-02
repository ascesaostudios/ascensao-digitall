# Ascensão Digitall 2.0 — Relatório de correção (01/01/2027)

Ordem oficial de correção executada. **Publicação autorizada por Maycon no
mesmo link** `https://ascesaostudios.github.io/ascensao-digitall/` — versão
pronta para publicação; preços e checkouts inalterados.

## Correções realizadas

1. **Conteúdo real dos produtos** — Páginas e sumários extraídos dos PDFs
   reais locais: **28/29 produtos** com páginas e capítulos verdadeiros
   (25 em `ebooks-digitall-capas` com 46p, Emagrecimento 61p, Renda Extra
   51p no PDF local, Marketing Digital 46p). Descrições específicas por
   ebook a partir de subtítulo e capítulos reais; benefícios derivados dos
   capítulos. **Pendência:** "Domine a IA com o Muse" — PDF original não
   localizado localmente; página declara sumário em conferência, sem
   inventar páginas. Divergência: Renda Extra tem 51 páginas no PDF local;
   conferir se o arquivo da Kiwify é o mesmo.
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
3. Confirmar arquivo/páginas do Renda Extra na Kiwify.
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
