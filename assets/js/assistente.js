// Assistente automático Ascensão Digitall — base local (FAQ + produtos.json).
// NÃO é atendimento humano nem IA externa: respostas por intenção, sem inventar.
// IA externa futura: defina AD_CONFIG.ASSISTENTE_ENDPOINT (URL de um servidor
// próprio que guarda a chave). NUNCA coloque chave de API neste arquivo/site.
(function(){
"use strict";
var norm=function(s){return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");};
var FALLBACK="Não encontrei essa resposta na minha base. Fale com a loja no Instagram @ascensao.digitall (respondemos em dias úteis). Se for sobre uma compra, informe o nome do ebook e o e-mail usado — nunca envie senha ou dados do cartão.";
var FAQ=[
 [/reembolso|devolver|devolucao|cancelar compra|arrepend/,"Você tem 7 dias a partir da compra para pedir reembolso, conforme a política da loja e as regras da Kiwify. Veja a página de reembolso do site ou chame no Instagram @ascensao.digitall."],
 [/pix.*(nao|não) (recebi|chegou)|paguei.*nao recebi|nao recebi|não recebi|cade meu ebook|cadê meu ebook/,"Aguarde alguns minutos e confira entrada e spam do e-mail da compra. Não chegando, chame no Instagram @ascensao.digitall com o nome do ebook e o e-mail da compra (nunca senha/cartão)."],
 [/boleto/,"Boleto é aceito conforme disponibilidade no checkout da Kiwify. O acesso libera só após a compensação do boleto."],
 [/pix|cartao|cartão|forma.*pagamento|como pago|parcel/,"Pagamento pela Kiwify: Pix, cartão ou boleto, conforme disponibilidade no checkout daquele ebook. Confira nome e preço antes de pagar."],
 [/como (compro|comprar)|quero comprar|onde compro/,"Abra a página do ebook no catálogo e clique em “Comprar na Kiwify”. Você finaliza no checkout oficial daquele produto."],
 [/como recebo|entrega|quando recebo|acesso imediato/,"Após a confirmação do pagamento, a Kiwify libera o acesso ao PDF (e extras, quando houver) e envia instruções para o e-mail da compra."],
 [/celular|tablet|computador|ler no|formato|pdf/,"Os ebooks são em PDF digital e abrem no celular, tablet ou computador. Nada é enviado pelos Correios."],
 [/trocar.*email|trocar.*e-mail|email errado|e-mail errado|comprei.*errado/,"Chame no Instagram @ascensao.digitall informando o ebook, o e-mail usado na compra e o correto. A troca depende das regras da Kiwify e da comprovação da compra."],
 [/perdi.*(acesso|email|e-mail)|nao consigo acessar|não consigo acessar|recuperar acesso/,"Procure mensagens da Kiwify no e-mail da compra (inclusive spam). Não achando, chame no Instagram @ascensao.digitall com o ebook e o e-mail da compra."],
 [/mensalidade|assinatura|todo mes|todo mês/,"Não há mensalidade: é pagamento único pelo ebook escolhido."],
 [/garant.*resultado|ficar rico|dinheiro facil|dinheiro fácil|milagre|emagrecer garant/,"Não garantimos resultado. Os ebooks ensinam método e prática; o resultado depende da aplicação de cada pessoa. Sem promessa de riqueza ou milagre."],
 [/quantos ebooks|quantos livros|catalogo|catálogo/,"São 29 ebooks em 5 categorias: Dinheiro e Negócios, Saúde e Beleza, Casa e Comida, Criatividade e Digital e Mente e Hábitos. Veja o catálogo do site."],
 [/preco|preço|quanto custa|valor/,"Os ebooks custam entre R$ 19,50 e R$ 24,90, pagamento único. Pergunte por um título (ex.: “preço do Renda Extra”) que eu informo o valor exato."],
 [/oi|ola|olá|bom dia|boa tarde|boa noite|ajuda/,"Olá! Sou o assistente automático da Ascensão Digitall. Pergunte sobre um ebook, preço, pagamento, entrega ou reembolso."],
 [/humano|atendente|pessoa de verdade|falar com (alguem|alguém|a loja)/,"Sou um assistente automático, não uma pessoa. Para falar com a loja, chame no Instagram @ascensao.digitall (dias úteis)."]
];
function acharProduto(q,prods){
 var nq=norm(q),best=null,score=0;
 prods.forEach(function(p){
  var nome=norm(p.nome).replace(" na pratica",""),s=0;
  nome.split(/\s+/).forEach(function(w){if(w.length>2&&nq.indexOf(w)>-1)s++;});
  if(nq.indexOf(nome)>-1)s+=5;
  if(s>score){score=s;best=p;}
 });
 return score>=2?best:null;
}
function responder(pergunta,prods){
 var q=norm(pergunta),p=acharProduto(pergunta,prods||[]);
 if(p&&/preco|preço|quanto|valor|comprar|link|paginas|páginas|sumario|sumário|conteudo|conteúdo|sobre|o que (tem|ensina)|extras/.test(q)){
  var r=p.nome+" — R$ "+p.preco+" (pagamento único), "+p.formato+(p.paginas?", "+p.paginas+" páginas":"")+". "+p.descricao;
  if(p.sumario&&p.sumario.length)r+=" Capítulos: "+p.sumario.slice(0,4).join("; ")+".";
  r+=" Comprar: "+p.checkout;
  return r;
 }
 for(var i=0;i<FAQ.length;i++)if(FAQ[i][0].test(q))return FAQ[i][1];
 if(p)return p.nome+" — R$ "+p.preco+". "+p.descricao+" Comprar: "+p.checkout;
 return FALLBACK;
}
if(typeof module!=="undefined"&&module.exports){module.exports={responder:responder};return;}
// ---- Widget ----
var script=document.currentScript,base=script?script.src.replace(/assets\/js\/assistente\.js.*$/,""):"";
var prods=[];
fetch(base+"assets/data/produtos.json").then(function(r){return r.json();}).then(function(d){prods=d;}).catch(function(){});
var btn=document.createElement("button");btn.className="ad-chat-btn";btn.textContent="💬 Suporte";
btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-controls","ad-chat");
var box=document.createElement("section");box.className="ad-chat";box.id="ad-chat";box.hidden=true;
box.setAttribute("aria-label","Assistente automático de suporte");
box.innerHTML='<div class="ad-chat-head"><b>Assistente automático</b><button aria-label="Fechar suporte">✕</button></div>'
+'<p class="ad-chat-note">Respostas automáticas da base da loja — não é uma pessoa nem atendimento 24h.</p>'
+'<div class="ad-chat-msgs" aria-live="polite"></div>'
+'<div class="ad-chat-chips"></div>'
+'<form class="ad-chat-form"><label class="sr" for="ad-chat-input">Sua dúvida</label>'
+'<input id="ad-chat-input" placeholder="Ex.: preço do Renda Extra" autocomplete="off"><button>Enviar</button></form>';
document.body.appendChild(btn);document.body.appendChild(box);
var msgs=box.querySelector(".ad-chat-msgs"),form=box.querySelector("form"),input=box.querySelector("input");
function add(txt,cls){var d=document.createElement("div");d.className="ad-msg "+cls;d.textContent=txt;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;}
add("Olá! Sou o assistente automático da Ascensão Digitall. Pergunte sobre ebooks, preço, Pix, entrega ou reembolso.","bot");
["Preço do Renda Extra","Como recebo o ebook?","Reembolso","Paguei no Pix e não recebi"].forEach(function(t){
 var c=document.createElement("button");c.type="button";c.textContent=t;
 c.onclick=function(){add(t,"user");add(responder(t,prods),"bot");};
 box.querySelector(".ad-chat-chips").appendChild(c);});
btn.onclick=function(){box.hidden=!box.hidden;btn.setAttribute("aria-expanded",String(!box.hidden));if(!box.hidden)input.focus();};
box.querySelector(".ad-chat-head button").onclick=function(){box.hidden=true;btn.setAttribute("aria-expanded","false");};
form.onsubmit=function(e){e.preventDefault();var v=input.value.trim();if(!v)return;input.value="";add(v,"user");
 var ep=(window.AD_CONFIG||{}).ASSISTENTE_ENDPOINT;
 if(ep){add("Consultando…","bot");fetch(ep,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pergunta:v})})
  .then(function(r){return r.json();}).then(function(d){msgs.lastChild.textContent=d.resposta||responder(v,prods);})
  .catch(function(){msgs.lastChild.textContent=responder(v,prods);});}
 else add(responder(v,prods),"bot");};
})();
