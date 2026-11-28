/* Neve decorativa, sem dependências nem chamadas de rede. */
(() => {
  'use strict';
  if (document.getElementById('bidulog-snow')) return;
  const canvas=document.createElement('canvas');
  canvas.id='bidulog-snow'; canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d'); if(!ctx)return;
  document.body.append(canvas);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='bidulog-natal-snow-2026';
  let enabled=true;
  try{enabled=localStorage.getItem(key)!=='off'}catch{}
  let frame=0,width=0,height=0,last=0,flakes=[];
  const button=document.createElement('button');button.type='button';button.className='natal-snow-control';
  (document.querySelector('footer')||document.body).append(button);
  function resize(){
    width=window.innerWidth;height=window.innerHeight;
    const dpr=Math.min(window.devicePixelRatio||1,1.5);
    canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.min(width<700?32:76,Math.max(15,Math.floor(width*height/15000)));
    flakes=Array.from({length:count},()=>({x:Math.random()*width,y:Math.random()*height,r:.65+Math.random()*2.1,v:13+Math.random()*33,drift:-9+Math.random()*18,alpha:.18+Math.random()*.53,phase:Math.random()*Math.PI*2}));
  }
  function draw(now){
    frame=0;if(!enabled||document.hidden||reduced.matches)return;
    const dt=last?Math.min((now-last)/1000,.05):0;last=now;
    ctx.clearRect(0,0,width,height);
    for(const f of flakes){
      f.y+=f.v*dt;f.x+=(f.drift+Math.sin(now/1600+f.phase)*9)*dt;
      if(f.y>height+5){f.y=-5;f.x=Math.random()*width}
      if(f.x<-5)f.x=width+5;if(f.x>width+5)f.x=-5;
      ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fillStyle='rgba(235,248,255,'+f.alpha+')';ctx.fill();
    }
    frame=requestAnimationFrame(draw);
  }
  function sync(){
    if(frame)cancelAnimationFrame(frame);frame=0;last=0;
    const active=enabled&&!reduced.matches;
    canvas.hidden=!active;
    button.disabled=reduced.matches;
    button.textContent=reduced.matches?'Neve desativada (movimento reduzido)':active?'❄ Desativar neve':'❄ Ativar neve';
    button.setAttribute('aria-pressed',String(active));
    if(active&&!document.hidden){resize();frame=requestAnimationFrame(draw)}
  }
  button.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(key,enabled?'on':'off')}catch{}sync()});
  window.addEventListener('resize',()=>{if(!canvas.hidden)resize()},{passive:true});
  document.addEventListener('visibilitychange',sync);
  if(reduced.addEventListener)reduced.addEventListener('change',sync);else if(reduced.addListener)reduced.addListener(sync);
  sync();
})();