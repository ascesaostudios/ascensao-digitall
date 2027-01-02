// Analytics GA4 com consentimento (LGPD): nada carrega antes do aceite.
// Eventos: page_view, view_product, search, click_checkout.
// Compras confirmadas dependem de integração Kiwify (webhook), não do clique.
(function(){
  var id=(window.AD_CONFIG||{}).GA4_MEASUREMENT_ID||"";
  window.dataLayer=window.dataLayer||[];
  function gtag(){window.dataLayer.push(arguments);}
  window.adTrack=function(event,data){
    var payload=Object.assign({event:event,page:location.pathname},data||{});
    window.dataLayer.push(payload);
    if(id && localStorage.getItem('ad_consent')==='aceito' && window.__gaLoaded){
      gtag('event',event,data||{});
    }
    document.dispatchEvent(new CustomEvent('ad:track',{detail:payload}));
  };
  function loadGA(){
    if(!id||window.__gaLoaded)return;
    var s=document.createElement('script');s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);
    document.head.appendChild(s);
    gtag('js',new Date());
    gtag('config',id,{anonymize_ip:true});
    window.__gaLoaded=true;
  }
  document.addEventListener('DOMContentLoaded',function(){
    var consent=null; try{consent=localStorage.getItem('ad_consent');}catch(e){}
    if(consent==='aceito')loadGA();
    if(!consent){
      var bar=document.createElement('div');bar.className='consent';bar.setAttribute('role','region');
      bar.setAttribute('aria-label','Aviso de cookies');
      bar.innerHTML='<p>Usamos cookies de análise para entender visitas e melhorar a loja, conforme a <a href="'+
        (location.pathname.includes('/produto/')?'../../':(location.pathname.split('/').filter(Boolean).length?'../':''))+
        'privacidade/">política de privacidade</a>. Você pode recusar sem perder acesso ao site.</p>'+
        '<div><button type="button" class="btn" id="ad-aceitar">Aceitar</button> '+
        '<button type="button" class="btn ghost dark" id="ad-recusar">Recusar</button></div>';
      document.body.appendChild(bar);
      bar.querySelector('#ad-aceitar').addEventListener('click',function(){
        try{localStorage.setItem('ad_consent','aceito');}catch(e){} bar.remove(); loadGA();
      });
      bar.querySelector('#ad-recusar').addEventListener('click',function(){
        try{localStorage.setItem('ad_consent','recusado');}catch(e){} bar.remove();
      });
    }
    window.adTrack('page_view',{title:document.title});
  });
})();
