/* Progressive enhancement: no scroll locking, no backend changes. */
(() => {
 const root=document.querySelector('.billboard-page');
 if(!root)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const replay=root.querySelector('.bb-replay');
 const loops=[...root.querySelectorAll('.bb-loop')].map(el=>[...el.children]);
 let timer=0,step=0;
 function finish(){clearInterval(timer);timer=0;loops.flat().forEach(el=>el.classList.remove('bb-current'));if(replay)replay.disabled=false}
 function start(){
  if(reduced.matches||timer)return;
  step=0;if(replay)replay.disabled=true;
  function tick(){if(document.hidden||reduced.matches||step>=12){finish();return}loops.forEach((list)=>{list.forEach((el,i)=>el.classList.toggle('bb-current',i===step));});step++}
  tick();timer=setInterval(tick,380);
 }
 if(replay){replay.hidden=reduced.matches;replay.addEventListener('click',start)}
 reduced.addEventListener('change',()=>{finish();if(replay)replay.hidden=reduced.matches});
 if('IntersectionObserver'in window&&!reduced.matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('bb-reveal');observer.unobserve(entry.target);}}),{threshold:.15});
  root.querySelectorAll('.bb-map-frame,.bb-step-object').forEach(el=>observer.observe(el));
  const priceObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){start();priceObserver.disconnect();}}},{threshold:.45});
  if(loops[0]?.[0])priceObserver.observe(loops[0][0].parentElement);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()});
})();
