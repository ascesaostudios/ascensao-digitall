#!/usr/bin/env python3
"""Testes estruturais: links internos, SEO, JSON-LD, produtos, segredos."""
import json,os,re,sys
ROOT=os.path.dirname(os.path.abspath(__file__))
prods=json.load(open(os.path.join(ROOT,'assets/data/produtos.json')))
erros=[]; avisos=[]; paginas=0; links=0
titles={}
for dirpath,dirs,files in os.walk(ROOT):
    if 'relatorios' in dirpath: continue
    for f in files:
        if not f.endswith('.html'): continue
        paginas+=1; path=os.path.join(dirpath,f); s=open(path).read()
        rel=os.path.relpath(path,ROOT)
        m=re.search(r'<title>([^<]+)</title>',s)
        if not m: erros.append(f'{rel}: sem title')
        elif m.group(1) in titles: erros.append(f'{rel}: title duplicado com {titles[m.group(1)]}')
        else: titles[m.group(1)]=rel
        for prop in ['og:title','og:description','og:url','og:image']:
            n=s.count(f'property="{prop}"')
            if n!=1: erros.append(f'{rel}: {prop} x{n}')
        if s.count('rel="canonical"')!=1: erros.append(f'{rel}: canonical !=1')
        for ld in re.findall(r'application/ld\+json">(.*?)</script>',s,re.S):
            try: json.loads(ld)
            except Exception as e: erros.append(f'{rel}: JSON-LD inválido {e}')
        if '<h1' not in s: erros.append(f'{rel}: sem h1')
        for img in re.findall(r'<img [^>]*>',s):
            if 'alt="' not in img: erros.append(f'{rel}: img sem alt')
        for href in re.findall(r'(?:href|src)="([^"]+)"',s):
            if href.startswith(('http','mailto:','#','data:','/ascensao-digitall/')): continue  # 404 usa caminho absoluto do GitHub Pages
            links+=1
            alvo=os.path.normpath(os.path.join(dirpath,href.split('?')[0].split('#')[0]))
            if href.endswith('/') or os.path.isdir(alvo): alvo=os.path.join(alvo,'index.html')
            if not os.path.exists(alvo): erros.append(f'{rel}: link quebrado {href}')
# produtos
assert len(prods)==29, len(prods)
for p in prods:
    pg=os.path.join(ROOT,'produto',p['slug'],'index.html')
    s=open(pg).read()
    if p['checkout'] not in s: erros.append(p['slug']+': checkout ausente')
    if 'R$ '+p['preco'] not in s: erros.append(p['slug']+': preço ausente')
    if p['sumario'] and p['sumario'][0] not in s: erros.append(p['slug']+': sumário ausente')
    if not os.path.exists(os.path.join(ROOT,p['capa'])): erros.append(p['slug']+': capa ausente')
# segredos
padroes=[r'G-[A-Z0-9]{8,}',r'sk-[A-Za-z0-9]{20,}',r'ghp_[A-Za-z0-9]+',r'AKIA[0-9A-Z]{16}',r'-----BEGIN',r'\bre_[A-Za-z0-9]{20,}']
for dirpath,dirs,files in os.walk(ROOT):
    if 'relatorios' in dirpath: continue
    for f in files:
        if f!='testes.py' and f.rsplit('.',1)[-1] in ('html','js','mjs','json','md','py','css','xml','txt','toml'):
            s=open(os.path.join(dirpath,f),errors='ignore').read()
            for pat in padroes:
                if re.search(pat,s): erros.append(f'segredo suspeito {pat} em {f}')
res={'paginas':paginas,'links_internos':links,'produtos':len(prods),
 'com_paginas_e_sumario':sum(1 for p in prods if p['paginas']),
 'erros':erros,'avisos':avisos}
os.makedirs(os.path.join(ROOT,'relatorios'),exist_ok=True)
json.dump(res,open(os.path.join(ROOT,'relatorios/testes-estruturais.json'),'w'),ensure_ascii=False,indent=1)
print(json.dumps(res,ensure_ascii=False,indent=1))
sys.exit(1 if erros else 0)
