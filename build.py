#!/usr/bin/env python3
"""Gera páginas de produto, sitemap e corrige <head> a partir da fonte única
assets/data/produtos.json. Uso: python3 build.py"""
import json, os, re, html
ROOT=os.path.dirname(os.path.abspath(__file__))
BASE='https://ascesaostudios.github.io/ascensao-digitall/'
prods=json.load(open(os.path.join(ROOT,'assets/data/produtos.json')))
esc=lambda s: html.escape(str(s),quote=True)

def head(title,desc,url,img,ld,depth):
    p='../'*depth
    return f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc[:300])}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ascensão Digitall">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc[:300])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{p}favicon.ico" sizes="64x64">
<link rel="icon" type="image/png" href="{p}assets/img/favicon.png">
<link rel="stylesheet" href="{p}assets/css/style.css">
<script src="{p}assets/js/config.js"></script>
<script src="{p}assets/js/analytics.js" defer></script>
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>
</head>'''

def header(depth,atual=''):
    p='../'*depth
    items=[('','Início'),('catalogo/','Catálogo'),('sobre/','Sobre'),('faq/','Perguntas frequentes'),('suporte/','Suporte'),('contato/','Contato')]
    lis=''.join(f'<li><a href="{p}{u}"'+(' aria-current="page"' if u==atual else '')+f'>{n}</a></li>' for u,n in items)
    return f'''<body>
<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header class="top"><div class="wrap nav">
<a class="brand" href="{p}"><span class="mark" aria-hidden="true">A</span><span><b>ASCENSÃO DIGITALL</b><small>Ebooks práticos para evoluir</small></span></a>
<button class="burger" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu">☰ Menu</button>
<nav aria-label="Navegação principal"><ul class="menu" id="menu">{lis}</ul></nav>
</div></header>'''

def footer(depth):
    p='../'*depth
    return f'''<footer><div class="wrap foot">
<div><h3>Ascensão Digitall</h3><p>Ebooks práticos em português, sem promessa milagrosa. Marca: Ascensão Digitall. Editor: Maycon Vinícius de Oliveira Rodrigues.</p></div>
<nav aria-label="Loja"><h3>Loja</h3><ul><li><a href="{p}catalogo/">Catálogo</a></li><li><a href="{p}sobre/">Sobre</a></li><li><a href="{p}faq/">Perguntas frequentes</a></li><li><a href="{p}suporte/">Suporte</a></li><li><a href="{p}contato/">Contato</a></li></ul></nav>
<nav aria-label="Institucional"><h3>Institucional</h3><ul><li><a href="{p}privacidade/">Privacidade</a></li><li><a href="{p}termos/">Termos de uso</a></li><li><a href="{p}reembolso/">Reembolso</a></li></ul></nav>
</div><div class="wrap"><p>Compras processadas pela Kiwify. Confira nome e preço no checkout antes de pagar.</p></div></footer>
<script src="{p}assets/js/main.js" defer></script>
<script src="{p}assets/js/assistente.js" defer></script>
</body>
</html>
'''

def card(p,depth):
    pre='../'*depth
    return f'''<article class="card"><a class="cover" href="{pre}produto/{p['slug']}/" data-track="view_product" data-produto="{esc(p['nome'])}"><img src="{pre}{p['thumb']}" alt="Capa do ebook {esc(p['nome'])}" loading="lazy" width="360" height="540"></a>
<div class="body"><span class="catlabel">{esc(p['catNome'])}</span><h3><a href="{pre}produto/{p['slug']}/">{esc(p['nome'])}</a></h3>
<div class="price"><small>Pagamento único</small>R$ {p['preco']}</div>
<a class="buy" href="{p['checkout']}" target="_blank" rel="noopener" data-track="click_checkout" data-produto="{esc(p['nome'])}" data-preco="{p['preco']}">Comprar na Kiwify</a>
<a class="details" href="{pre}produto/{p['slug']}/">Ver detalhes</a></div></article>'''

for p in prods:
    url=BASE+'produto/'+p['slug']+'/'
    desc=p['descricao']+f" Pagamento único de R$ {p['preco']}, acesso digital após confirmação na Kiwify e 7 dias para reembolso."
    ld={"@context":"https://schema.org","@graph":[
      {"@type":"Product","name":p['nome'],"description":p['descricao'],"category":p['catNome'],
       "image":BASE+p['capa'],"brand":{"@type":"Brand","name":"Ascensão Digitall"},
       "offers":{"@type":"Offer","url":p['checkout'],"priceCurrency":"BRL","price":f"{p['precoNum']:.2f}","availability":"https://schema.org/InStock"}},
      {"@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"Início","item":BASE},
        {"@type":"ListItem","position":2,"name":"Catálogo","item":BASE+"catalogo/"},
        {"@type":"ListItem","position":3,"name":p['nome'],"item":url}]}]}
    rel=[q for q in prods if q['cat']==p['cat'] and q['slug']!=p['slug']][:4]
    sumario=''
    if p['sumario']:
        lis=''.join(f'<li>{esc(c)}</li>' for c in p['sumario'])
        extra=''.join(f'<li>{esc(c)}</li>' for c in p['extras'])
        sumario=f'<h2>Sumário do ebook</h2><ol class="sumario">{lis}{extra}</ol>'
    else:
        sumario='<h2>Sumário do ebook</h2><p>Sumário em conferência com o arquivo original; será publicado aqui sem informação inventada.</p>'
    pag=f"<li><strong>Páginas:</strong> {p['paginas']}</li>" if p['paginas'] else ''
    page=head(p['nome']+' — Ascensão Digitall',desc,url,BASE+p['capa'],ld,2)+header(2,'catalogo/')+f'''
<main id="conteudo"><div class="wrap">
<nav class="crumbs" aria-label="Você está aqui"><a href="../../">Início</a> › <a href="../../catalogo/">Catálogo</a> › <a href="../../catalogo/?categoria={p['cat']}">{esc(p['catNome'])}</a> › <span aria-current="page">{esc(p['nome'])}</span></nav>
<div class="product">
<div class="cover"><img src="../../{p['capa']}" alt="Capa do ebook {esc(p['nome'])}" width="720" height="1080"></div>
<div><span class="catlabel">{esc(p['catNome'])}</span>
<h1 class="ptitle">{esc(p['nome'])}</h1>
{f'<p class="psub">{esc(p["subtitulo"])}</p>' if p['subtitulo'] else ''}
<p>{esc(p['descricao'])}</p>
<div class="buybox"><div class="price"><small>Pagamento único, sem mensalidade</small>R$ {p['preco']}</div>
<ul class="specs"><li><strong>Formato:</strong> {esc(p['formato'])}, para celular, tablet ou computador</li>{pag}
<li><strong>Entrega:</strong> acesso liberado após confirmação do pagamento na Kiwify</li>
<li><strong>Pagamento:</strong> Pix, cartão ou boleto, conforme disponibilidade no checkout</li>
<li><strong>Reembolso:</strong> 7 dias, conforme a <a href="../../reembolso/">política da loja</a></li></ul>
<a class="buy big" href="{p['checkout']}" target="_blank" rel="noopener" data-track="click_checkout" data-produto="{esc(p['nome'])}" data-preco="{p['preco']}">Comprar agora na Kiwify</a>
<p class="note">Você será levado ao checkout oficial deste ebook na Kiwify. Confira nome e preço antes de pagar. Dúvidas? Veja o <a href="../../suporte/">suporte</a>.</p></div>
</div></div>
<section class="psec"><div class="prose">
<h2>Capítulos em destaque (do sumário)</h2>
<ul class="checks">{''.join(f'<li>{esc(b)}</li>' for b in p['beneficios'])}</ul>
{sumario}
<h2>Para quem é</h2><p>{esc(p['publico'])}</p>
<h2>Perguntas frequentes</h2><div class="faq">
<details><summary>Como recebo o ebook?</summary><p>Após a confirmação do pagamento na Kiwify, o acesso ao PDF é liberado no e-mail cadastrado na compra.</p></details>
<details><summary>Posso ler no celular?</summary><p>Sim, o PDF abre no celular, tablet ou computador.</p></details>
<details><summary>E se eu não gostar?</summary><p>Você tem 7 dias para pedir reembolso, conforme a política da loja e as regras da Kiwify.</p></details>
</div></div></section>
<section class="psec"><h2>Você também pode gostar</h2><div class="grid">{''.join(card(q,2) for q in rel)}</div></section>
</div></main>
'''+footer(2)
    d=os.path.join(ROOT,'produto',p['slug']); os.makedirs(d,exist_ok=True)
    open(os.path.join(d,'index.html'),'w').write(page)

# sitemap
urls=['','catalogo/','sobre/','faq/','suporte/','contato/','privacidade/','termos/','reembolso/']+[f"produto/{p['slug']}/" for p in prods]
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{BASE}{u}</loc></url>\n' for u in urls)+'</urlset>\n'
open(os.path.join(ROOT,'sitemap.xml'),'w').write(sm)
open(os.path.join(ROOT,'robots.txt'),'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n')

# corrige heads das páginas estáticas: remove og:image duplicado, injeta config/analytics
for dirpath,_,files in os.walk(ROOT):
    if 'produto' in dirpath or 'relatorios' in dirpath: continue
    for f in files:
        if not f.endswith('.html'): continue
        path=os.path.join(dirpath,f); s=open(path).read(); orig=s
        seen=set()
        def dedupe(m):
            k=m.group(1)
            if k in seen: return ''
            seen.add(k); return m.group(0)
        s=re.sub(r'<meta property="(og:[^"]+)"[^>]*>\n?',dedupe,s)
        depth=os.path.relpath(dirpath,ROOT).count(os.sep)+1 if os.path.relpath(dirpath,ROOT)!='.' else 0
        pre='../'*depth
        if 'config.js' not in s:
            s=s.replace('</head>',f'<script src="{pre}assets/js/config.js"></script>\n<script src="{pre}assets/js/analytics.js" defer></script>\n</head>',1)
        if s!=orig: open(path,'w').write(s)
print('produtos',len(prods),'urls sitemap',len(urls))
