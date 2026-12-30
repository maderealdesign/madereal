// The page scroll only opens the fan. Selection belongs to the visitor.
(() => {
  const root=document.querySelector('.samples');
  if(!root)return;
  const fan=root.querySelector('.handsets');
  const cards=Array.from(fan.children);
  const tabs=root.querySelector('.categories');
  const buttons=Array.from(tabs.children);
  const links=Array.from(root.querySelectorAll('.sample-links a'));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width:840px) and (orientation:portrait), (max-width:620px)');
  const mod=v=>(v%3+3)%3;
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=v=>v*v*(3-2*v);
  let index=1,goal=1,value=1,velocity=0,last=0,frame=0,visible=false;
  let drag=null,blockClick=false,arrival=null;
  function request(){
    if(!frame)frame=requestAnimationFrame(render);
  }
  function render(now){
    frame=0;
    const dt=Math.min(.04,(now-last)*.001 || .016);
    last=now;
    const instant=reduced.matches||!visible;
    if(instant){value=goal;velocity=0}
    else if(!drag?.swiping){
      // Exact critically damped spring, including quick reversals.
      const k=14,delta=value-goal,d=(velocity+k*delta)*dt,f=Math.exp(-k*dt);
      value=goal+(delta+d)*f;velocity=(velocity-k*d)*f;
      if(Math.abs(value-goal)+Math.abs(velocity)<.001){value=goal;velocity=0}
      else request();
    }
    const box=fan.getBoundingClientRect(),vh=document.documentElement.clientHeight;
    const exposure=Math.min(vh-box.top,box.bottom)/Math.min(vh,box.height);
    // A direct #work visit can enter after the scroll animation has finished.
    if(visible&&arrival===null)arrival=now-(exposure<.35?800:0);
    const spread=instant?1:clamp((now-arrival)/740);
    if(spread<1)request();
    const open=instant?1:Math.min(ease(clamp((exposure-.06)/.61)),1-(1-spread)**3);
    const phone=narrow.matches, reach=phone ? .445 : .815;
    cards.forEach((el,i)=>{
      const distance=mod(i-value+1.5)-1.5,offset=Math.abs(distance),side=Math.sign(distance);
      const rear=Math.min(offset,1),arc=Math.sin(rear*Math.PI);
      const travel=offset>1?ease((1.5-offset)*2):rear;
      const x=side*(travel*reach*(.10+.9*open)+arc*(phone ? .20 : .132));
      const y=rear*(phone?5:6.9)-arc*2.6+7*(1-open);
      const angle=side*(travel*13.5*open+arc*1.8);
      const size=(1-(phone ? .137 : .095)*rear-.13*Math.max(0,offset-1))*(.86+.14*open);
      el.style.transform='translate3d('+x*100+'%,'+y+'%,0) rotate('+angle+'deg) scale('+size+')';
      el.style.zIndex=String(10-Math.round(offset*6));
      el.style.setProperty('--shade',String(.115*rear+.2*Math.max(0,offset-1)));
    });
  }
  function choose(n,focus=false){
    const next=mod(n);
    goal+=mod(next-index+1)-1;
    index=next;
    root.dataset.active=index;
    buttons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',i===index);
      links[i].hidden=i!==index;
      cards[i].dataset.slot=mod(i-index+1)-1;
    });
    if(focus)buttons[index].focus({preventScroll:true});
    request();
  }
  tabs.hidden=false;
  choose(1);
  buttons.forEach((button,i)=>{
    button.addEventListener('click',()=>choose(i));
    button.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      const at={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:2}[e.key];
      if(at!==undefined){e.preventDefault();choose(at,true)}
    });
  });
  // Side screens select a site. The front screen and its caption open it.
  cards.forEach((card,i)=>card.addEventListener('click',e=>{
    if(i!==index){e.preventDefault();choose(i)}
  }));
  fan.addEventListener('click',e=>{
    if(blockClick){e.preventDefault();e.stopImmediatePropagation();blockClick=false}
  },true);
  fan.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    blockClick=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:value,width:cards[0].offsetWidth};
  });
  fan.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.swiping){
      if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){drag=null;return}
      if(Math.abs(dx)<9)return;
      drag.swiping=blockClick=true;
      fan.setPointerCapture(e.pointerId);
    }
    velocity=0;
    if(!reduced.matches)value=drag.origin-Math.max(-1,Math.min(1,dx/drag.width));
    request();
  });
  function end(e){
    // Touch starts with implicit capture on the link. Transferring it
    // to the deck bubbles a loss event from that link mid-swipe.
    if(e.type==='lostpointercapture'&&e.target!==fan)return;
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,swiped=drag.swiping&&e.type==='pointerup'&&Math.abs(dx)>Math.min(drag.width*.22,42);
    drag=null;
    if(swiped)choose(index-Math.sign(dx));else request();
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])fan.addEventListener(type,end);
  const scroll=()=>{if(visible&&!reduced.matches)request()};
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(!visible)drag=null;
    request();
  }).observe(root);
  addEventListener('scroll',scroll,{passive:true});
  addEventListener('resize',request,{passive:true});
  reduced.addEventListener('change',request);
  new ResizeObserver(request).observe(root);
})();
