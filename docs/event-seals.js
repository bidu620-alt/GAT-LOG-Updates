(()=>{'use strict';
 const retroArt='data:image/svg+xml;charset=utf-8,'+encodeURIComponent("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128 128\"><defs><linearGradient id=\"g\" x2=\"1\" y2=\"1\"><stop stop-color=\"#fff2a1\"/><stop offset=\".5\" stop-color=\"#c48d31\"/><stop offset=\"1\" stop-color=\"#805019\"/></linearGradient><radialGradient id=\"b\"><stop stop-color=\"#25415c\"/><stop offset=\"1\" stop-color=\"#101e32\"/></radialGradient></defs><path d=\"M64 3 83 10 103 14 112 32 125 48 122 68 119 89 103 102 88 119 64 125 40 119 25 102 9 89 6 68 3 48 16 32 25 14 45 10Z\" fill=\"url(#g)\" stroke=\"#fff0ad\" stroke-width=\"2\"/><circle cx=\"64\" cy=\"64\" r=\"53\" fill=\"url(#b)\" stroke=\"#f1c86c\" stroke-width=\"2\"/><circle cx=\"64\" cy=\"64\" r=\"47\" fill=\"none\" stroke=\"#c99b4b\" stroke-dasharray=\"1 4\" stroke-width=\"3\"/><path d=\"M22 76 45 48 57 59 78 35 108 76Z\" fill=\"#496581\"/><path d=\"M50 88 59 57 69 57 84 88Z\" fill=\"#d1a44a\"/><path d=\"M64 60 64 65M65 71 66 77M67 82 68 87\" stroke=\"#fff0be\" stroke-width=\"2\"/><path d=\"m64 17 3 8 9 1-7 6 2 8-7-4-7 4 2-8-7-6 9-1Z\" fill=\"#ffe397\"/><path d=\"M31 57H65V78H28V62Z M65 63H80L92 73V84H65Z\" fill=\"#f4d17f\" stroke=\"#15243a\" stroke-width=\"2\"/><path d=\"M70 66H79L85 73H70Z\" fill=\"#375977\"/><circle cx=\"40\" cy=\"84\" r=\"7\" fill=\"#15243a\" stroke=\"#f4d17f\" stroke-width=\"2\"/><circle cx=\"80\" cy=\"84\" r=\"7\" fill=\"#15243a\" stroke=\"#f4d17f\" stroke-width=\"2\"/><path d=\"M21 92H107L100 106H28Z\" fill=\"#142437\" stroke=\"#d9aa53\"/><text x=\"64\" y=\"101\" font-size=\"8\" font-family=\"sans-serif\" font-weight=\"bold\" text-anchor=\"middle\" fill=\"#ffe6a1\">LENDA DAS ESTRADAS</text><text x=\"64\" y=\"117\" font-size=\"10\" font-family=\"sans-serif\" font-weight=\"bold\" text-anchor=\"middle\" fill=\"#201b12\">2026</text></svg>");
 const definitions=[
  {id:'verao_2027',title:'Motorista do Verão',art:'assets/verao-2027-capa.webp',aliases:['Verão na Estrada'],serverOnly:true},
  {id:'natal_feliz_2026',title:'Transportador do Noel',art:'eventos/natal-feliz/assets/transportador.webp',aliases:['Transportador do Natal','Natal Feliz','Natal Feliz 2026','Evento Natal Feliz','transportador_do_noel'],serverOnly:true},
  {id:'retrospectiva_2026',title:'Lenda das Estradas 2026',art:retroArt,aliases:['Retrospectiva BiduLog 2026','lenda_das_estradas_2026'],serverOnly:true},
  {id:'halloween_2026',title:'Halloween',file:'halloween',aliases:['Halloween 2026']},
  {id:'children_2026',title:'Dia das Crianças',file:'dia-das-criancas',aliases:['Dia das Crianças 2026']},
  {id:'special_cargo_2026',title:'Rei das Escoltas',file:'rei-das-escoltas',aliases:['O Rei do Special Transport','Carga Especial — Rei das Escoltas']},
  {id:'energia_total_2026',title:'Energia Total',file:'energia-total',aliases:['Operação Energia Total','Operação Energia Total — Refinaria e Combustíveis']},
  {id:'alimentando_cidades_2026',title:'Alimentando as Cidades',file:'alimentando-as-cidades',aliases:['Alimentando as Cidades — Cadeia de Alimentos']},
  {id:'fazenda_bidu_2026',title:'Fazenda do Bidu',file:'fazenda-do-bidu',aliases:['Fazenda do Bidu — Do Campo ao Mundo']},
  {id:'iceland_2026',title:'Desbravador da Islândia',file:'desbravador-da-islandia',aliases:['Islândia — Terra de Fogo e Gelo']}
 ];
 const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 function collect(profile,registry){
  let computed=[];try{computed=registry?.achievementList(profile)||[]}catch{}
  const saved=Array.isArray(profile?.achievements)?profile.achievements:[];
  const events=definitions.flatMap(def=>{
   const keys=new Set([def.id,'event_'+def.id].map(norm));
   const titles=new Set([def.title,...def.aliases].map(norm));
   const matches=a=>a.kind!=='event_cargo'&&(keys.has(norm(a.id))||keys.has(norm(a.eventId))||titles.has(norm(a.title)));
   const earned=(def.serverOnly?saved:[...saved,...computed]).filter(a=>a&&a.unlocked===true&&matches(a)&&(!def.serverOnly||!a.goal||Number(a.progress)>=Number(a.goal)));
   if(!earned.length)return [];
   const dated=earned.find(a=>a.completedAt||a.unlocked_at||a.completed_at);
   return [{...def,completedAt:dated?.completedAt||dated?.unlocked_at||dated?.completed_at||null}];
  });
  const tier=Number(profile?.pass_tier?.tier);
  const pass=Number.isSafeInteger(tier)&&tier>0?[{id:'pass_tier',kind:'pass_tier',tier,title:'Tier '+tier,completedAt:profile.pass_tier.latest_completed_at||null,profile}]:[];
  return [...pass,...events];
 }
 const sealArt=seal=>seal.art||'assets/event-seals/'+seal.file+'.webp';
 const dateLabel=value=>{
  if(value==null||value==='')return 'Data de conclusão não disponível';
  const date=new Date(value);return Number.isFinite(date.getTime())?'Conquistado em '+date.toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'}):'Data de conclusão não disponível';
 };
 let earned=[],signature='';
 function reset(){document.getElementById('gat-event-seals')?.remove();document.getElementById('gat-event-seals-dialog')?.remove();earned=[];signature='';}
 function makeSeal(seal){
  const button=document.createElement('button');button.type='button';button.className='gat-event-seal';
  const label=seal.title+' — '+dateLabel(seal.completedAt);button.title=label;button.setAttribute('aria-label',label);
  if(seal.kind==='pass_tier'){
   const art=window.GATPassTierArtwork?.(seal.profile);if(art)button.appendChild(art);
   button.addEventListener('click',()=>openCollection(seal.id));return button;
  }
  const image=document.createElement('img');image.src=sealArt(seal);image.alt='';image.width=48;image.height=48;image.decoding='async';
  button.appendChild(image);button.addEventListener('click',()=>openCollection(seal.id));return button;
 }
 function openCollection(selected){
  document.getElementById('gat-event-seals-dialog')?.remove();
  const dialog=document.createElement('dialog');dialog.id='gat-event-seals-dialog';dialog.className='gat-seals-dialog';dialog.setAttribute('aria-labelledby','gat-seals-title');
  const head=document.createElement('div');head.className='gat-seals-dialog-head';
  const title=document.createElement('h2');title.id='gat-seals-title';title.textContent='Selos e Conquistas';
  const close=document.createElement('button');close.type='button';close.className='gat-seals-close';close.textContent='Fechar';close.addEventListener('click',()=>dialog.close());head.append(title,close);
  const grid=document.createElement('div');grid.className='gat-seals-collection';
  for(const seal of earned){
   const item=document.createElement('article');item.className='gat-seals-detail'+(seal.id===selected?' selected':'');
   let img;
   if(seal.kind==='pass_tier'){img=window.GATPassTierArtwork?.(seal.profile)||document.createElement('span');img.classList.add('gat-tier-detail');}
   else{img=document.createElement('img');img.src=sealArt(seal);img.alt='';img.width=96;img.height=96;}
   const name=document.createElement('h3');name.textContent=seal.title;
   const date=document.createElement('p');date.textContent=dateLabel(seal.completedAt);
   item.append(img,name,date);if(seal.kind==='pass_tier'){const info=document.createElement('p');info.textContent=seal.tier+' passe'+(seal.tier===1?' mensal concluído':'s mensais concluídos');item.appendChild(info)}grid.appendChild(item);
  }
  dialog.append(head,grid);dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});document.body.appendChild(dialog);dialog.showModal();
 }
 function render(profile){
  const hero=document.querySelector('.driver-hero');if(!hero)return;
  const next=collect(profile,window.GATEventRegistry),sig=JSON.stringify([profile?.user,next.map(({profile,...seal})=>seal)]);if(sig===signature)return;
  reset();earned=next;signature=sig;if(!earned.length)return;
  const section=document.createElement('section');section.id='gat-event-seals';section.className='gat-event-seals';section.setAttribute('aria-label','Selos e conquistas do motorista');
  const label=document.createElement('div');label.className='gat-seals-label';
  const heading=document.createElement('h2');heading.textContent='SELOS E CONQUISTAS';
  const total=document.createElement('span');total.textContent=earned.length+' conquistado'+(earned.length===1?'':'s');label.append(heading,total);
  const row=document.createElement('div');row.className='gat-seals-row';row.setAttribute('role','group');row.setAttribute('aria-label','Passes e eventos concluídos');earned.slice(0,8).forEach(seal=>row.appendChild(makeSeal(seal)));
  const all=document.createElement('button');all.className='gat-seals-all';all.type='button';all.textContent=(earned.length>8?'+'+(earned.length-8)+' · ':'')+'Ver todos';all.addEventListener('click',()=>openCollection());
  section.append(label,row,all);hero.insertAdjacentElement('afterend',section);
 }
 window.addEventListener('gat-driver-profile-updated',event=>render(event.detail?.profile));window.addEventListener('gat-account-change',reset);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>render(window.GATCurrentDriverProfile),{once:true});else render(window.GATCurrentDriverProfile);
})();
