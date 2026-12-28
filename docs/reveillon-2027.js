/* Contagem em horário de Brasília e confetes decorativos, sem rede ou dependências. */
(() => {
  'use strict';
  const root=document.documentElement;
  if (!root.hasAttribute('data-bidulog-reveillon')) return;
  const newYear=Date.parse('2027-01-01T00:00:00-03:00');
  const end=Date.parse('2027-01-07T00:00:00-03:00');
  if(Date.now()>=end){root.removeAttribute('data-bidulog-reveillon');return}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='bidulog-reveillon-effects-2027';
  let enabled=true;
  try{enabled=localStorage.getItem(key)!=='off'}catch{}
  const start=()=>{
    const countdown=document.querySelector('.bidulog-ny-countdown');
    const time=countdown?.querySelector('.bidulog-ny-time');
    const label=countdown?.querySelector('.bidulog-ny-label');
    const message=countdown?.querySelector('.bidulog-ny-celebrate');
    const badge=document.querySelector('.bidulog-ny-badge-text');
    const units=time?[...time.querySelectorAll('strong')]:[];
    let timer=0,frame=0,width=0,height=0,last=0,particles=[],sparks=[],nextBurst=0;
    const hero=document.querySelector('.home-hero');
    const canvas=document.createElement('canvas');
    canvas.className='bidulog-ny-effects';canvas.setAttribute('aria-hidden','true');canvas.hidden=true;
    const ctx=canvas.getContext('2d');
    if(ctx)document.body.append(canvas);
    const button=document.createElement('button');
    button.type='button';button.className='bidulog-ny-control';
    button.setAttribute('aria-label','Ativar ou desativar efeitos festivos');
    // On pages without a footer, the preference set elsewhere (including the home page) applies.
    (document.querySelector('body > footer')||document.querySelector('footer'))?.append(button);
    function updateCountdown(){
      const now=Date.now();
      if(now>=end){
        root.removeAttribute('data-bidulog-reveillon');
        clearInterval(timer);cancelAnimationFrame(frame);canvas.remove();button.remove();
        return false;
      }
      if(now>=newYear){
        if(time)time.hidden=true;
        if(label)label.hidden=true;
        if(message)message.hidden=false;
        if(badge)badge.textContent='FELIZ 2027!';
        return true;
      }
      if(units.length===4){
        let remaining=Math.max(0,Math.ceil((newYear-now)/1000));
        const values=[Math.floor(remaining/86400),Math.floor(remaining/3600)%24,Math.floor(remaining/60)%60,remaining%60];
        units.forEach((unit,i)=>{unit.textContent=String(values[i]).padStart(2,'0')});
      }
      return true;
    }
    const palette=['#f4d178','#e1a844','#f6e8cb','#d6e5f4','#b9cbdc'];
    function resize(){
      if(!ctx)return;
      width=window.innerWidth;height=window.innerHeight;
      const dpr=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const max=document.body.classList.contains('map-page')?16:width<700?23:48;
      const count=Math.min(max,Math.max(9,Math.floor(width*height/26000)));
      particles=Array.from({length:count},()=>({x:Math.random()*width,y:Math.random()*height,
        w:2+Math.random()*3,h:4+Math.random()*5,v:19+Math.random()*30,
        drift:-8+Math.random()*16,alpha:.28+Math.random()*.38,
        color:palette[Math.floor(Math.random()*palette.length)],phase:Math.random()*Math.PI*2,angle:Math.random()*Math.PI}));
    }
    function draw(now){
      frame=0;
      if(!ctx||!enabled||document.hidden||reduced.matches||!root.hasAttribute('data-bidulog-reveillon'))return;
      const dt=last?Math.min((now-last)/1000,.05):0;last=now;
      ctx.clearRect(0,0,width,height);
      for(const p of particles){
        p.y+=p.v*dt;p.x+=(p.drift+Math.sin(now/1200+p.phase)*8)*dt;p.angle+=dt*.65;
        if(p.y>height+10){p.y=-10;p.x=Math.random()*width}
        if(p.x<-10)p.x=width+10;if(p.x>width+10)p.x=-10;
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
        ctx.globalAlpha=p.alpha;ctx.fillStyle=p.color;
        ctx.fillRect(-p.w/2,-p.h/2,p.w*Math.cos(p.angle),p.h);ctx.restore();
      }
      // One soft burst over the hero art at a time, away from the reading area.
      const area=hero?.getBoundingClientRect();
      if(width>=820&&area&&area.bottom>120&&area.top<height&&now>nextBurst){
        const x=width*(.72+Math.random()*.20),y=Math.max(area.top+65,70)+Math.random()*75;
        sparks=Array.from({length:24},(_,i)=>{
          const angle=i*Math.PI*2/24, speed=15+Math.random()*20;
          return {x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:1.25+Math.random()*.7};
        });
        nextBurst=now+8000;
      }
      ctx.save();ctx.lineWidth=1.1;ctx.strokeStyle='#ffdf9d';
      for(const spark of sparks){
        spark.life-=dt;spark.x+=spark.vx*dt;spark.y+=spark.vy*dt;spark.vy+=dt*9;
        ctx.globalAlpha=Math.max(0,Math.min(.42,spark.life*.25));
        ctx.beginPath();ctx.moveTo(spark.x,spark.y);ctx.lineTo(spark.x-spark.vx*.09,spark.y-spark.vy*.09);ctx.stroke();
      }
      ctx.restore();sparks=sparks.filter(s=>s.life>0);
      frame=requestAnimationFrame(draw);
    }
    function sync(){
      if(frame)cancelAnimationFrame(frame);frame=0;last=0;
      const active=Boolean(ctx)&&enabled&&!reduced.matches&&root.hasAttribute('data-bidulog-reveillon');
      canvas.hidden=!active;button.disabled=!ctx||reduced.matches;
      button.textContent=reduced.matches?'Efeitos festivos desativados':active?'Desativar efeitos festivos':'Ativar efeitos festivos';
      button.setAttribute('aria-pressed',String(active));
      if(active&&!document.hidden){resize();sparks=[];nextBurst=performance.now()+2500;frame=requestAnimationFrame(draw)}
    }
    button.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(key,enabled?'on':'off')}catch{}sync()});
    window.addEventListener('resize',()=>{if(!canvas.hidden)resize()},{passive:true});
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('storage',e=>{if(e.key===key){enabled=e.newValue!=='off';sync()}});
    if(reduced.addEventListener)reduced.addEventListener('change',sync);else if(reduced.addListener)reduced.addListener(sync);
    if(updateCountdown()){timer=setInterval(updateCountdown,countdown?1000:60000);sync()}
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
