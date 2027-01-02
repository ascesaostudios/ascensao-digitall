// Busca nas dúvidas do suporte (ignora acentos). Sem chat: só filtra o conteúdo da página.
(function(){
var input=document.getElementById('busca-suporte');if(!input)return;
var itens=[].slice.call(document.querySelectorAll('#lista-duvidas details'));
var count=document.getElementById('suporte-count'),empty=document.getElementById('suporte-empty');
var norm=function(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');};
function filtrar(){
 var q=norm(input.value.trim()),vis=0;
 itens.forEach(function(d){var ok=!q||norm(d.textContent).indexOf(q)>-1;d.hidden=!ok;if(ok)vis++;});
 count.textContent=q?vis+' dúvida(s) encontrada(s) para "'+input.value.trim()+'"':itens.length+' dúvidas frequentes';
 empty.hidden=vis>0;
}
input.addEventListener('input',filtrar);filtrar();
})();
