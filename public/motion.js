(() => {
  'use strict';
  const preference = matchMedia('(prefers-reduced-motion: no-preference) and (min-height:431px)');
  if (!window.WebGL2RenderingContext || !CSS.supports('height','100svh') || !CSS.supports('position','sticky')) return;
  const sections = Array.from(document.querySelectorAll('main>section[data-scene]'));
  const stages = sections.map(s => s.querySelector('.stage'));
  const root = document.documentElement;
  let current, tick=0, enabled=false, index=-1, waiting=0, resize=0;
  const warmed=new Set();
  function showPoster(s){
    const t=s?.querySelector('template');
    if(t)t.replaceWith(t.content);
  }
  function warm(i){
    const s=sections[i],link=navigator.connection;
    showPoster(s);
    if(!s||warmed.has(i)||link?.saveData||/(2g|3g)/.test(link?.effectiveType||''))return;
    warmed.add(i);
    // Network cache only. Never instantiate a second renderer for preloading.
    for(const file of ['',...s.dataset.resources.split(' ')]){
      const hint=document.createElement('link');
      hint.rel='prefetch';
      hint.href=path(s)+file;
      document.head.append(hint);
    }
  }
  const path = s => '/assets/motion-native/'+s.dataset.scene+'/';
  const clamp = x => Math.min(1,Math.max(0,x));
  function still(s,end) {
    showPoster(s);
    const pos = end ? 'end' : 'opening';
    if((s.dataset.still || 'opening')===pos)return;
    s.dataset.still=pos;
    const prefix=path(s)+pos;
    s.querySelector('source').srcset=prefix+'-mobile.webp';
    s.querySelector('img').src=prefix+'-desktop.webp';
  }
  function close(){
    clearTimeout(waiting);
    if(!current)return;
    const {s,frame,timer}=current;
    current=null;
    clearTimeout(timer);
    delete s.dataset.live;
    try { frame.contentWindow?.disposeScene?.() } catch {}
    frame.remove();
  }
  function fail(item){
    if(!item || item!==current)return;
    const {s}=item;
    const y=s.getBoundingClientRect().top;
    close();
    still(s,false);
    s.dataset.static='';
    if(y<0)scrollBy(0,y);
    schedule();
  }
  function draw(item){
    if(!item.ready||current!==item)return;
    try{
      const win=item.frame.contentWindow;
      if(!win.motionReady)return;
      const p=item.p;
      if(item.drawn!==p){
        win.renderScene(p);
        item.drawn=p;
        item.s.dataset.live='';
        // Only two native stills per story, to hold the correct boundary when detached.
        if(p>.82)still(item.s,true);
        else if(p<.18)still(item.s,false);
        if(p>.72)warm(index+1);
        else if(p<.10)warm(index-1);
      }
    }catch{fail(item)}
  }
  function open(i){
    if(!enabled||i!==index||current||document.hidden)return;
    const s=sections[i];
    if(s.hasAttribute('data-static'))return;
    const frame=document.createElement('iframe');
    frame.tabIndex=-1;
    frame.title=s.querySelector('h2').textContent;
    frame.setAttribute('scrolling','no');
    frame.src=path(s);
    const item=current={s,frame,p:Number(s.dataset.progress),ready:false};
    frame.addEventListener('error',()=>fail(item));
    frame.addEventListener('load',()=>{
      if(current!==item)return;
      try{
        if(frame.contentWindow?.motionReady)activate(item);
        else if(!frame.contentDocument?.querySelector('script'))fail(item);
      }catch{fail(item)}
    });
    item.timer=setTimeout(()=>fail(item),14000);
    warmed.add(i);
    stages[i].append(frame);
  }
  function activate(item){
    if(item.ready||current!==item)return;
    clearTimeout(item.timer);
    item.ready=true;
    draw(item);
  }
  window.addEventListener('message',event=>{
    if(!current||event.origin!==location.origin||event.source!==current.frame.contentWindow)return;
    if(event.data?.type==='motion-ready')activate(current);
    else if(event.data?.type==='motion-error')fail(current);
  });
  function update(){
    tick=0;
    if(!enabled||document.hidden)return;
    const mid=innerHeight*.5;
    let i=0,rect;
    while(i<sections.length){
      rect=sections[i].getBoundingClientRect();
      if(rect.bottom>mid||i===sections.length-1)break;
      i++;
    }
    const s=sections[i], travel=rect.height-stages[i].offsetHeight;
    const p=travel>0?clamp(-rect.top/travel):0;
    s.dataset.progress=p.toFixed(6);
    if(i!==index){
      const initial=index===-1;
      close();
      index=i;
      if(s.hasAttribute('data-static'))return;
      still(s,p>.5);
      if(initial)open(i);
      else waiting=setTimeout(()=>open(i),36);
    }
    if(current){
      current.p=p;
      draw(current);
    }
  }
  function schedule(){
    if(enabled&&!tick)tick=requestAnimationFrame(update);
  }
  function reset(){
    const previous=sections[index];
    const offset=previous?.getBoundingClientRect().top;
    close();
    index=-1;
    enabled=preference.matches;
    root.classList.toggle('enhanced',enabled);
    if(!enabled)sections.forEach(s=>still(s,false));
    if(previous&&offset<=0)scrollBy(0,previous.getBoundingClientRect().top);
    update();
  }
  addEventListener('scroll',schedule,{passive:true});
  let lastWidth=innerWidth;
  addEventListener('resize',()=>{
    if(current)current.drawn=undefined;
    schedule();
    if(lastWidth!==innerWidth){
      lastWidth=innerWidth;
      clearTimeout(resize);
      resize=setTimeout(reset,160);
    }
  });
  preference.addEventListener('change',reset);
  function hide(){close();index=-1}
  document.addEventListener('visibilitychange',()=>document.hidden?hide():schedule());
  addEventListener('pagehide',hide);
  addEventListener('pageshow',schedule);
  reset();
})();
