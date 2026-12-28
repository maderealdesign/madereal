import * as T from 'three';
export async function mount(make,view,selection,paused){
  const small=innerWidth<=800||navigator.hardwareConcurrency<=4;
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:false,powerPreference:'low-power',antialias:false});
  if(!context)throw Error('No WebGL 2');
  const renderer=new T.WebGLRenderer({canvas,context});
  const scene=new T.Scene(),section=view.closest('section');
  // Let scroll, layout and controls run between expensive construction passes.
  let prior=performance.now();
  const breathe=async()=>{
    if(performance.now()-prior<7)return;
    if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
    else await new Promise(resolve=>setTimeout(resolve,0));
    prior=performance.now();
  };
  const draw=await make({T,renderer,scene,small,breathe});
  const drag=new T.Vector2(),track=new T.Vector2(),origin=new T.Vector2();
  let x=0,y=0,hover=0,near=0,portrait,w,h,quality=1,slow=0,raf=0,dirty=true,live=false,last=0,t=0;
  const {smoothstep,lerp}=T.MathUtils;
  function size(){
    w=view.clientWidth;h=view.clientHeight;
    if(!w||!h)return;
    portrait=matchMedia('(max-width:800px)').matches;
    const dpr=Math.min(devicePixelRatio,portrait?1.65:1.33,Math.sqrt((small?800000:1700000)/(w*h)))*quality;
    renderer.setSize(Math.ceil(w*dpr),Math.ceil(h*dpr),false);dirty=true;wake();
  }
  function aim(e){
    if(paused)return;
    const r=view.getBoundingClientRect();
    const sx=(e.clientX-r.left)/w,sy=1-(e.clientY-r.top)/h;
    drag.set(2*sx-1,2*sy-1);
    const k=Math.round(selection);
    const hx=portrait||!k?.5:(k%2?.36:.64);
    const hy=portrait||!k?.35:.46;
    near=1-smoothstep(Math.hypot((sx-hx)*w/h,sy-hy),.115,.39);
  }
  let timer;
  function release(){near=0;drag.set(0,0)}
  section.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')aim(e)});
  section.addEventListener('pointerdown',e=>{clearTimeout(timer);if(!e.target.closest('button,a'))aim(e)},{passive:true});
  section.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')timer=setTimeout(release,1190)});
  section.addEventListener('pointerleave',release);
  section.addEventListener('pointercancel',release);
  window.addEventListener('blur',release);
  function wake(){
    if(live&&!document.hidden&&!raf&&(!paused||dirty))raf=requestAnimationFrame(frame);
  }
  function frame(now){
    raf=0;
    if(!live||!w||!h||document.hidden)return;
    const dt=paused?0:Math.min(.067,last?(now-last)*.001:.016);
    if(!paused&&dt<.014&&!dirty){wake();return}
    if(!paused&&dt>.035&&last&&quality>.7&&++slow>=18){slow=0;quality*=.81;size()}
    last=now;t+=dt;
    const p=selection,k=Math.floor(p),f=smoothstep(p-k,.2,.8);
    origin.set(portrait?.5:.5+.231*(k%2?-1:1)*(1-2*f),portrait?.309:.5);
    track.lerp(drag,1-Math.exp(-4.85*dt));
    hover=lerp(hover,near,1-Math.exp(-6*dt));
    x=track.x;y=track.y;
    draw({t,p,x,y,hover,portrait,w,h,aspect:w/h,origin,quality});
    if(!canvas.isConnected)view.append(canvas);
    dirty=false;wake();
  }
  size();
  new ResizeObserver(size).observe(view);
  new IntersectionObserver(([entry])=>{live=entry.isIntersecting;last=0;wake()}).observe(view);
  document.addEventListener('visibilitychange',()=>{last=0;wake()});
  canvas.addEventListener('webglcontextlost',()=>{canvas.style.visibility='hidden';view.classList.add('lost')});
  canvas.addEventListener('webglcontextrestored',()=>{canvas.style.visibility='';view.classList.remove('lost');dirty=true;wake()});
  return {
    pause(value){paused=value;if(paused){release();track.set(0,0);hover=0}last=0;dirty=true;wake()},
    select(value){if(selection!==value){selection=value;dirty=true;wake()}}
  }
}
