let PRODUTOS=[];
const CATS={"dinheiro": "Dinheiro e Negócios", "saude": "Saúde e Beleza", "casa": "Casa e Comida", "criatividade": "Criatividade e Digital", "mente": "Mente e Hábitos"};
function start(){
 const grid=document.getElementById('grid'),count=document.getElementById('count'),empty=document.getElementById('empty');
 const q=document.getElementById('q'),preco=document.getElementById('preco'),ordem=document.getElementById('ordem'),chips=document.getElementById('chips');
 let categoria='';
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function chip(key,label){
   const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=label;
   b.setAttribute('aria-pressed',key===categoria?'true':'false');
   b.addEventListener('click',()=>{categoria=key;chips.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');render();});
   chips.appendChild(b);return b;
 }
 const params=new URLSearchParams(location.search);
 categoria=params.get('categoria')||''; if(params.get('q'))q.value=params.get('q');
 chip('','Todos (29)');
 Object.keys(CATS).forEach(k=>chip(k,CATS[k]+' ('+PRODUTOS.filter(p=>p.cat===k).length+')'));
 function card(p){
   const a=document.createElement('article');a.className='card';
   a.innerHTML='<a class="cover" href="../produto/'+p.slug+'/" data-track="view_product" data-produto="'+p.nome+'">'+
   '<img src="../'+p.thumb+'" alt="Capa do ebook '+p.nome+'" loading="lazy" width="360" height="540"></a>'+
   '<div class="body"><span class="catlabel">'+p.catNome+'</span>'+
   '<h3><a href="../produto/'+p.slug+'/">'+p.nome+'</a></h3>'+
   '<div class="price"><small>Pagamento único</small>R$ '+p.preco+'</div>'+
   '<a class="buy" href="https://pay.kiwify.com.br/'+p.codigo+'" target="_blank" rel="noopener" data-track="click_checkout" data-produto="'+p.nome+'" data-preco="'+p.preco+'">Comprar na Kiwify</a>'+
   '<a class="details" href="../produto/'+p.slug+'/">Ver detalhes</a></div>';
   a.querySelectorAll('[data-track]').forEach(el=>el.addEventListener('click',()=>{
     if(window.track)track(el.dataset.track,{produto:el.dataset.produto,preco:el.dataset.preco||null,destino:el.href});
   }));
   return a;
 }
 function render(){
   const termo=norm(q.value.trim());
   let list=PRODUTOS.filter(p=>
     (!categoria||p.cat===categoria)&&
     (!termo||norm(p.nome+' '+p.catNome).includes(termo))&&
     (!preco.value||(()=>{const[a,b]=preco.value.split('-').map(Number);return p.precoNum>=a&&p.precoNum<=b;})())
   );
   if(ordem.value==='az')list.sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
   if(ordem.value==='za')list.sort((a,b)=>b.nome.localeCompare(a.nome,'pt-BR'));
   if(ordem.value==='menor')list.sort((a,b)=>a.precoNum-b.precoNum);
   if(ordem.value==='maior')list.sort((a,b)=>b.precoNum-a.precoNum);
   grid.innerHTML='';list.forEach(p=>grid.appendChild(card(p)));
   empty.hidden=list.length>0;grid.hidden=list.length===0;
   count.textContent='Mostrando '+list.length+' de '+PRODUTOS.length+' ebooks'+(categoria?' em '+CATS[categoria]:'')+'.';
 }
 [q,preco,ordem].forEach(el=>el.addEventListener('input',render));
 q.addEventListener('change',()=>{if(window.adTrack&&q.value.trim())adTrack('search',{search_term:q.value.trim()});});
 document.getElementById('limpar').addEventListener('click',()=>{
   q.value='';preco.value='';ordem.value='relevancia';categoria='';
   chips.querySelectorAll('.chip').forEach((c,i)=>c.setAttribute('aria-pressed',i===0?'true':'false'));render();
 });
 render();
}
fetch('../assets/data/produtos.json').then(r=>r.json()).then(d=>{PRODUTOS=d;start();}).catch(()=>{document.getElementById('count').textContent='Não foi possível carregar o catálogo. Recarregue a página.';});
