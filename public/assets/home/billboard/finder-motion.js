import {position} from './finder-geo.js?v=3';

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
export function locateElement(node,pos) {
  node.style.left=pos.x*100+'%';
  node.style.top=pos.y*100+'%';
}

// Light up actual screen positions as the wave reaches them. Several faces
// can occupy one pixel at UK scale. Keep the nearest light in each small area.
export function pinMotion(stage,pin,wave,spot) {
  const drop=pin.querySelector('.finder-drop');
  let timer;
  function clear() {
    clearTimeout(timer);
    wave.replaceChildren();
    for(const animation of drop.getAnimations())animation.cancel();
    spot.hidden=true;
  }
  function lift() {
    clear();
    stage.classList.add('held');
  }
  function focus(screen,flash=true) {
    locateElement(spot,position(screen));
    spot.hidden=false;
    for(const a of spot.getAnimations())a.cancel();
    if(flash&&!reduced.matches)spot.animate([
      {scale:2.7,opacity:.15},{scale:.84,opacity:1,offset:.7},{scale:1}
    ],{duration:380,easing:'ease-out'});
  }
  function land(xy,rows) {
    stage.classList.remove('held');
    clear();
    focus(rows[0].screen,false);
    if(reduced.matches)return;
    const shift=pin.classList.contains('down')?18:-18;
    drop.animate([
      {transform:'translateY('+shift+'px) rotate(-6deg) scale(1.13)',easing:'cubic-bezier(.6,0,.93,.55)'},
      {transform:'scale(1.12,.83)',offset:.34,easing:'ease-out'},
      {transform:'translateY('+shift*.29+'px) scale(.97,1.06)',offset:.58,easing:'ease-in'},
      {transform:'scale(1.03,.96)',offset:.79,easing:'ease-out'},
      {transform:'none'}
    ],{duration:440});
    const radius=Math.max(.145,rows[0].distance/848+.06);
    const ring=document.createElement('i');
    ring.className='finder-ring';
    locateElement(ring,xy);
    ring.style.width=radius*200+'%';
    const fragment=document.createDocumentFragment();
    fragment.append(ring);
    const lights=[],spacing=12/Math.max(stage.clientWidth,1);
    for(const {screen,distance} of rows) {
      if(distance>radius*875 || lights.length>=46)break;
      const pos=position(screen);
      if(lights.some(l=>(l.x-pos.x)**2+(l.y-pos.y)**2<spacing**2))continue;
      const progress=Math.hypot(pos.x-xy.x,pos.y-xy.y)/radius;
      if(progress>1)continue;
      const dot=document.createElement('b');
      locateElement(dot,pos);
      dot.style.animationDelay=Math.round(148+distance/(848*radius)*800)+'ms';
      lights.push(pos);
      fragment.append(dot);
    }
    wave.replaceChildren(fragment);
    timer=setTimeout(()=>wave.replaceChildren(),1800);
  }
  return {lift,land,focus};
}

export function browse(reel,prev,next,step) {
  const slide=reel.firstElementChild;
  const jump=amount=>{
    if(!step(amount))return false;
    if(!reduced.matches) {
      for(const animation of slide.getAnimations())animation.cancel();
      slide.animate([{transform:'translateY('+Math.sign(amount)*25+'px)',opacity:.18},
        {transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.16,.82,.24,1)'});
    }
    return true;
  };
  prev.onclick=()=>jump(-1);
  next.onclick=()=>jump(1);
  reel.onkeydown=e=>{
    const amount={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1,Home:-Infinity,End:Infinity,PageUp:-5,PageDown:5}[e.key];
    if(!amount||e.ctrlKey||e.altKey||e.metaKey)return;
    e.preventDefault();
    jump(amount);
  };
  // Ignore the tail of a trackpad gesture, but let a reversal take effect immediately.
  let last=0,when=0,sum=0,sign=0;
  reel.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
    const dir=Math.sign(e.deltaY),now=performance.now();
    if(dir!==sign||now-last>145){sum=0;when=0}
    sign=dir;last=now;
    if((dir<0?prev:next).disabled)return;
    e.preventDefault();
    sum+=Math.abs(e.deltaY)*(e.deltaMode?24:1);
    if(sum<22 || (when && now-when<220))return;
    if(when&&Math.abs(e.deltaY)<5&&!e.deltaMode)return;
    sum=0;when=now;
    jump(dir);
  },{passive:false});
  let start;
  reel.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    start={id:e.pointerId,x:e.clientX,y:e.clientY};
    reel.setPointerCapture(e.pointerId);
  };
  reel.onpointerup=e=>{
    if(start?.id!==e.pointerId)return;
    const y=start.y-e.clientY,x=start.x-e.clientX;
    start=null;
    const delta=Math.abs(y)>=Math.abs(x)?y:x;
    if(Math.abs(delta)>24)jump(Math.sign(delta));
  };
  reel.onpointercancel=()=>{start=null};
}
