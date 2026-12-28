// Progressive scrubbing. Each batch covers the full story so a fast flick
// works before every detail arrives. Retain compressed poses, decode on demand.
(() => {
  const mode = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:540px)');
  const group = [...document.querySelectorAll('.chapter')].map(node => ({
    node, base:node.dataset.files, screen:node.querySelector('.screen'),
    ctx:node.querySelector('canvas').getContext('2d'), poster:node.querySelector('img'),
    slider:node.querySelector('input'), next:node.querySelector('.advance'),
    cards:[...node.querySelectorAll('.card')],
    hint:node.querySelector('.cue'), status:node.querySelector('.result'),
    button:node.querySelector('.copy'), poses:new Map(), pending:new Map(),
    loaded:new Set(), target:0, shown:0, busy:false
  }));
  if (!group.every(s=>s.ctx)) return;
  document.documentElement.classList.add('enhanced');
  const dialog = document.querySelector('dialog');
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  const thin = navigator.connection?.saveData || /(^|-)2g/.test(navigator.connection?.effectiveType||'');
  let active, raf=0;
  function progress(s){
    const rect=s.node.getBoundingClientRect();
    const travel=rect.height-s.screen.offsetHeight;
    return travel>0 ? clamp(-rect.top/travel,0,1) : 0;
  }
  function note(s,message) {
    clearTimeout(s.timer);
    s.status.textContent=message;
    s.timer=setTimeout(()=>s.status.textContent='',3400);
  }
  function seek(s,value){
    const r=s.node.getBoundingClientRect();
    window.scrollTo(0,scrollY+r.top+(r.height-s.screen.offsetHeight)*value/80);
    refresh();
  }
  function caption(s,n){
    const card=s.cards.findLast(item=>Number(item.dataset.at)<=n);
    if(card!==s.current){
      s.current?.removeAttribute('data-current');
      card?.setAttribute('data-current','');
      s.current=card;
    }
  }
  function display(s) {
    if (s.busy || s!==active) return;
    const n=s.target;
    if(!mode.matches && n && !s.poses.has(n)) return;
    let nearest=0;
    for(const i of s.poses.keys()) if (Math.abs(n-i)<Math.abs(n-nearest)) nearest=i;
    if (!nearest) {
      if(s.shown) s.ctx.clearRect(0,0,720,1280);
      s.shown=0;
      s.node.dataset.frame='0';
      caption(s,0);
      return;
    }
    if (nearest===s.shown) return;
    s.busy=true;
    const url=URL.createObjectURL(s.poses.get(nearest));
    const frame=new Image();
    frame.src=url;
    frame.decode().then(()=>{
      if (s===active && s.target && (mode.matches || s.target===nearest)) {
        if(s.ctx.canvas.width!==720) {
          s.ctx.canvas.width=720;
          s.ctx.canvas.height=1280;
        }
        s.ctx.drawImage(frame,0,0);
        caption(s,nearest);
        s.shown=nearest;
        s.node.dataset.frame=String(nearest);
      }
    }).catch(()=>s.poses.delete(nearest)).finally(()=>{
      URL.revokeObjectURL(url);
      s.busy=false;
      if(s===active && (s.shown!==s.target || !s.target)) display(s);
    });
  }
  async function load(s,k) {
    if (s.loaded.has(k) || s.pending.has(k)) return;
    const controller=new AbortController();
    s.pending.set(k,controller);
    try {
      const response=await fetch(s.base+k+'.bin',{signal:controller.signal});
      if (!response.ok) throw Error('Frame data unavailable');
      const data=await response.arrayBuffer(), view=new DataView(data);
      let p=0;
      for(let i=k+1;i<=80;i+=8){
        const len=view.getUint32(p,true);
        p+=4;
        s.poses.set(i,new Blob([data.slice(p,p+len)],{type:'image/webp'}));
        p+=len;
      }
      s.loaded.add(k);
      display(s);
    } catch(e) {
      if(e.name!=='AbortError') {
        s.retryAt=Date.now()+4000;
        if(active===s && !mode.matches && (s.target-1)%8===k) {
          setFrame(s,s.shown);
          note(s,'Still unavailable · tap to retry');
        } else if(!s.poses.size && active===s) note(s,'Still image · retry on next scroll');
      }
    } finally {
      s.pending.delete(k);
      if(s===active) queue(s);
    }
  }
  function queue(s){
    if (s!==active || s.retryAt>Date.now()) return;
    if (!mode.matches) {
      if(s.target) load(s,(s.target-1)%8);
      return;
    }
    if (s.pending.size>=2) return;
    const order= thin ? [7] : s.target===0 ? [7,3] : [7,3,1,5,0,4,2,6];
    for(const k of order){
      if(!s.loaded.has(k) && !s.pending.has(k)) load(s,k);
      if(s.pending.size>=2) break;
    }
  }
  function setFrame(s,n){
    s.target=n;
    // Pull back with the camera as the complete object comes into view.
    if (s.node.classList.contains('ink')) {
      const close=Math.max(1, s.screen.clientHeight * 9 / (s.screen.clientWidth * 16));
      const x=clamp((n-22)/26,0,1);
      s.node.style.setProperty('--zoom',1+(close-1)*(1-x*x*(3-2*x)));
    }
    s.slider.value=n;
    s.slider.style.setProperty('--done',n*1.25+'%');
    const step=s.beats[n<24?0:n<57?1:2];
    s.slider.setAttribute('aria-valuetext',Math.round(n*1.25)+'% · '+step);
    const hint=n>=80?'Continue':mode.matches ? (n?'Next step':'Scroll to explore'):'Next still';
    if(s.hint.textContent!==hint) s.hint.textContent=hint;
    queue(s);
    display(s);
  }
  function activate(s){
    if(active===s) return;
    if(active) {
      active.node.removeAttribute('data-active');
      active.pending.forEach(c=>c.abort());
    }
    active=s;
    if(!s) return;
    s.node.dataset.active='true';
    if(!s.prompt) fetch(s.button.href).then(r=>r.ok?r.text():'').then(t=>s.prompt=t).catch(()=>{});
    for(const other of group) {
      if(other!==s && Math.abs(other.node.getBoundingClientRect().top)>innerHeight*5) {
        other.poses.clear(); other.loaded.clear();
        if(other.shown){
          other.ctx.canvas.width=other.ctx.canvas.height=1;
          other.shown=0;
          other.node.dataset.frame='0';
          caption(other,0);
        }
      }
    }
  }
  function tick(){
    raf=0;
    const centre=innerHeight/2;
    const current=group.find(s=>{
      const rect=s.node.getBoundingClientRect();
      return rect.top<=centre && rect.bottom>centre;
    });
    activate(current);
    if(!current) return;
    setFrame(current,mode.matches ? Math.round(progress(current)*80) : current.target);
  }
  function refresh(){if(!raf) raf=requestAnimationFrame(tick)}
  function manual(s){
    dialog.querySelector('a').href=s.button.href;
    const text=dialog.querySelector('textarea');
    text.value=s.prompt;
    dialog.showModal();
    text.focus();
    text.select();
  }
  for(const s of group){
    caption(s,0);
    s.beats=JSON.parse(s.slider.dataset.beats);
    s.slider.addEventListener('input',()=>seek(s,Number(s.slider.value)));
    s.next.addEventListener('click',()=>{
      const pos=mode.matches ? Math.round(progress(s)*80) : s.target;
      if (pos>=80) {
        const next=s.node.nextElementSibling || document.querySelector('#plans');
        next.tabIndex=-1;
        next.focus({preventScroll:true});
        next.scrollIntoView();
      } else if(mode.matches) {
        const goal=(Math.floor(pos/16)+1)*16;
        const rect=s.node.getBoundingClientRect();
        window.scrollTo({top:scrollY+rect.top+(rect.height-s.screen.offsetHeight)*goal/80,behavior:'smooth'});
      } else {
        activate(s);
        s.retryAt=0;
        const goal=s.cards.length>4 ? (s.cards.slice(1).map((c,i)=>
          Math.round((Number(c.dataset.at)+Number(s.cards[i+2]?.dataset.at||80))/2)
        ).find(n=>n>pos)||80) : Math.min(pos+20,80);
        setFrame(s,goal);
        if(!s.cards.length)note(s,s.beats[goal<24?0:goal<57?1:2]);
      }
    });
    s.button.addEventListener('click',async event=>{
      event.preventDefault();
      if(!s.prompt) {
        try {
          const response=await fetch(s.button.href);
          if(!response.ok) throw Error();
          s.prompt=await response.text();
        } catch {note(s,'Couldn’t load the prompt. Try again.');return}
      }
      try {
        await navigator.clipboard.writeText(s.prompt);
        note(s,'Copied · paste into your AI chat');
      } catch {manual(s)}
    });
    s.next.setAttribute('aria-controls',s.node.id);
    s.hint.textContent=mode.matches?'Scroll to explore':'Next still';
  }
  const find=document.querySelector('.find input'), count=document.querySelector('.find output');
  const choices=[...document.querySelectorAll('.collection a')];
  const terms=choices.map(a=>document.getElementById(a.hash.slice(1)).textContent.toLowerCase()+' '+a.textContent.toLowerCase());
  function filter(){
    const words=find.value.toLowerCase().trim().split(/\s+/);
    let matches=0;
    choices.forEach((a,i)=>{
      a.hidden=!words.every(w=>terms[i].includes(w));
      if(!a.hidden)matches++;
    });
    for(const part of document.querySelectorAll('.collection'))part.hidden=!part.querySelector('a:not([hidden])');
    count.textContent=matches+' of '+choices.length;
  }
  find.addEventListener('input',filter);
  filter();
  mode.addEventListener('change',()=>{
    for(const s of group) {
      s.target=0;
      s.shown=0;
      s.ctx.clearRect(0,0,720,1280);
      s.hint.textContent=mode.matches?'Scroll to explore':'Next still';
    }
    refresh();
  });
  addEventListener('scroll',refresh,{passive:true});
  addEventListener('resize',refresh);
  addEventListener('pageshow',refresh);
  tick();
})();
