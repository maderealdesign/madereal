/* The offer selector and checkout links work without JavaScript. */
(() => {
 const root=document.querySelector('.billboard-page');
 if(!root)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const replay=root.querySelector('.bb-replay');
 const preview=root.querySelector('.bb-preview');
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
 if(preview){
  preview.addEventListener('toggle',()=>{finish();if(preview.open)start()});
  for(const choice of root.querySelectorAll('.bb-radio'))choice.addEventListener('change',()=>{finish();if(preview.open)start()});
 }
 reduced.addEventListener('change',()=>{finish();if(replay)replay.hidden=reduced.matches});
 if('IntersectionObserver'in window&&!reduced.matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('bb-reveal');observer.unobserve(entry.target);}}),{threshold:.15});
  root.querySelectorAll('.bb-step-object').forEach(el=>observer.observe(el));
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()});
})();
