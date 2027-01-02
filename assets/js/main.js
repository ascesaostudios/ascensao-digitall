// Ascensão Digitall 2.0 — menu mobile + rastreamento de cliques (sem IDs externos)
window.dataLayer = window.dataLayer || [];
function track(event, data){
  var payload = Object.assign({event:event, ts:new Date().toISOString(), page:location.pathname}, data||{});
  window.dataLayer.push(payload);
  try{
    var log = JSON.parse(localStorage.getItem('ad_clicks')||'[]');
    log.push(payload); if(log.length>200) log=log.slice(-200);
    localStorage.setItem('ad_clicks', JSON.stringify(log));
  }catch(e){}
  document.dispatchEvent(new CustomEvent('ad:track',{detail:payload}));
}
document.addEventListener('DOMContentLoaded', function(){
  var burger=document.querySelector('.burger'), menu=document.getElementById('menu');
  if(burger&&menu){
    burger.addEventListener('click',function(){
      var open=menu.classList.toggle('open');
      burger.setAttribute('aria-expanded',open?'true':'false');
    });
    menu.addEventListener('click',function(e){ if(e.target.tagName==='A'){menu.classList.remove('open');burger.setAttribute('aria-expanded','false');} });
  }
  document.querySelectorAll('[data-track]').forEach(function(el){
    el.addEventListener('click',function(){
      (window.adTrack||track)(el.dataset.track,{produto:el.dataset.produto||null,preco:el.dataset.preco||null,destino:el.href||null});
    });
  });
});
