// One page, one scroll surface. Only the current section draws. Each small
// preview sheet covers the whole journey while nearby sharp frames load.
(()=>{
  const $=s=>document.querySelector(s);
  const mode=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:440px)');
  const lean=navigator.connection?.saveData||/(^|-)2g|3g/.test(navigator.connection?.effectiveType||'');
  const choices=[...document.querySelectorAll('.collection a')];
  const scenes=[...document.querySelectorAll('.chapter')].map((node,i)=>({
    node,i,base:node.dataset.files,screen:node.querySelector('.screen'),
    canvas:node.querySelector('canvas'),still:node.querySelector('.still'),
    cards:[...node.querySelectorAll('.card')],current:node.querySelector('.card'),
    frames:new Map(),pending:new Map(),retry:new Map(),n:0,drawn:0,dir:1,exact:true,
    keywords:(node.textContent+' '+node.getAttribute('aria-label')+' '+choices[i].textContent).toLowerCase()
  }));
  if(!scenes[0]?.canvas.getContext('2d'))return;
  const menu=$('.menu'),pane=$('#stories'),copy=$('.copy'),manual=$('textarea'),status=$('[role=status]'),search=$('#filter');
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  let active,raf=0,previous=0,layout=true,idle=0;
  document.documentElement.classList.add('enhanced');
  function draw(s){
    const n=s.n,group=Math.floor(n/9);
    let image=n&&s.frames.get(group),exact=!n||!!image,pose=n;
    if(!exact){
      image=s.frames.get('quick');
      if(!image)return;
      pose=clamp(Math.round(n/4),1,20)*4;
      if(!mode.matches&&s.pending.has(group))return;
      if(pose===s.drawn&&s.exact)return;
    }
    if(s.drawn===pose && (s.exact||!exact))return;
    const canvas=s.canvas;
    if(!pose)canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
    else{
      if(canvas.width!==504){canvas.width=504;canvas.height=896}
      const side=exact?3:4,w=exact?504:252,h=exact?896:448,index=exact?pose%9:pose/4-1;
      canvas.getContext('2d').drawImage(image,index%side*w,Math.floor(index/side)*h,w,h,0,0,504,896);
    }
    s.drawn=pose;
    s.exact=exact;
    s.node.dataset.frame=String(pose);
    if(s.i===0)s.node.toggleAttribute('data-started',pose>0);
    const card=s.cards.findLast(c=>Number(c.dataset.at)<=pose);
    if(card!==s.current){
      s.current?.removeAttribute('data-current');
      card?.setAttribute('data-current','');
      s.current=card;
    }
  }
  async function decode(blob){
    if('createImageBitmap' in window){
      try{return await createImageBitmap(blob)}catch{}
    }
    const url=URL.createObjectURL(blob);
    try{const image=new Image();image.src=url;await image.decode();return image}
    finally{URL.revokeObjectURL(url)}
  }
  async function load(s,k,low=false){
    if(!s||s.frames.has(k)||s.pending.has(k)||s.retry.get(k)>Date.now())return;
    const c=new AbortController();
    s.pending.set(k,c);
    try{
      const r=await fetch(s.base+k+'.webp',{signal:c.signal,priority:low?'low':'high'});
      if(!r.ok)throw Error();
      const image=await decode(await r.blob());
      if(c.signal.aborted){image.close?.();return}
      s.frames.set(k,image);
      s.retry.delete(k);
    }catch{
      if(!c.signal.aborted){
        s.retry.set(k,Date.now()+2400);
        if(active===s&&!mode.matches){s.still.textContent='Retry still';s.failed=true}
      }
    }finally{
      if(s.pending.get(k)===c)s.pending.delete(k);
      if(active===s&&!c.signal.aborted)refresh();
    }
  }
  function prune(s,keep){
    for(const [key,c] of s.pending)if(!keep.includes(key)){c.abort();s.pending.delete(key)}
    for(const [key,image] of s.frames)if(!keep.includes(key)){image.close?.();s.frames.delete(key)}
  }
  function select(s){
    if(s===active)return;
    clearTimeout(idle);
    if(active)active.node.removeAttribute('data-active');
    active=s;
    if(s)s.node.dataset.active='true';
    for(const other of scenes){
      if(other===s)continue;
      const near=s&&Math.abs(s.i-other.i)===1;
      prune(other,near?['quick']:[]);
      if(!near&&other.canvas.width>1){
        other.canvas.width=other.canvas.height=1;
        other.drawn=0;other.exact=true;
        other.node.dataset.frame='0';
        if(other.current!==other.cards[0]){
          other.current?.removeAttribute('data-current');
          other.current=other.cards[0];other.current?.setAttribute('data-current','');
        }
      }
    }
  }
  function request(s,changed){
    const k=Math.floor(s.n/9);
    if(!mode.matches){if(s.n){prune(s,[k]);load(s,k)}return}
    load(s,'quick');
    if(!s.n)return;
    const next=k+s.dir;
    prune(s,['quick',k,next]);
    // On an immediate flick, finish the small sheet before competing for
    // bandwidth. Slower connections upgrade the final pose after settling.
    if(!s.frames.has('quick')&&!s.retry.has('quick'))return;
    if(!lean||s.retry.has('quick')){
      load(s,k);
      if(next>=0&&next<9&&s.frames.has(k))load(s,next,true);
      if(s.dir>0&&s.n>49)load(scenes[s.i+1],'quick',true);
      if(s.dir<0&&s.n<28)load(scenes[s.i-1],'quick',true);
    }else if(changed||!s.frames.has(k)){
      clearTimeout(idle);
      idle=setTimeout(()=>{if(active===s&&s.n)load(s,k)},145);
    }
  }
  function tick(){
    raf=0;
    if(layout){
      for(const s of scenes){
        s.top=s.node.offsetTop;
        s.height=s.node.offsetHeight;
        s.travel=Math.max(1,s.height-s.screen.offsetHeight);
      }
      layout=false;
    }
    const y=scrollY,middle=y+innerHeight/2;
    let s=active;
    if(!s||middle<s.top||middle>=s.top+s.height){
      s=scenes.find(t=>middle>=t.top&&middle<t.top+t.height);
      select(s);
    }
    if(!s)return;
    const n=mode.matches?clamp(Math.round(80*(y-s.top)/s.travel),0,80):s.n;
    const changed=n!==s.n;
    if(y!==previous)s.dir=y>previous?1:-1;
    previous=y;
    s.n=n;
    request(s,changed);
    draw(s);
  }
  function refresh(){if(!raf)raf=requestAnimationFrame(tick)}
  function reset(){
    layout=true;
    for(const s of scenes){
      prune(s,[]);
      s.n=0;s.failed=false;
      s.node.dataset.frame='0';
      draw(s);
      s.still.hidden=mode.matches;
      s.still.textContent='Next still ↓';
    }
    tick();
  }
  for(const s of scenes)s.still.onclick=()=>{
    select(s);
    if(s.failed){s.retry.clear();s.failed=false}
    else if(s.n>=80)s.n=0;
    else if(s.cards.length>1){
      const start=s.cards.findIndex(c=>Number(c.dataset.at)>s.n);
      s.n=start<0?80:Math.round((Number(s.cards[start].dataset.at)+Number(s.cards[start+1]?.dataset.at||80))/2);
    }else s.n+=20;
    s.still.textContent=s.n>=80?'First still ↑':'Next still ↓';
    request(s,true);draw(s);
  };
  const filter=()=>{
    const words=search.value.trim().toLowerCase().split(/\s+/);
    choices.forEach((a,i)=>a.hidden=!words.every(w=>scenes[i].keywords.includes(w)));
    $('.empty').hidden=choices.some(a=>!a.hidden);
  };
  search.oninput=filter;
  async function promptFor(s){
    if(!s.prompt){
      const r=await fetch(choices[s.i].dataset.prompt);
      if(!r.ok)throw Error();
      s.prompt=await r.text();
    }
    return s.prompt;
  }
  function open(){
    const s=active||scenes.at(-1),link=choices[s.i];
    $('.selected').textContent=link.querySelector('b').textContent;
    for(const a of choices)if(a===link)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
    search.value='';filter();
    manual.hidden=true;status.textContent='';
    copy.href=link.dataset.prompt;
    promptFor(s).catch(()=>{});
    copy.onclick=async e=>{
      e.preventDefault();
      let text;
      try{text=s.prompt||await promptFor(s)}
      catch{status.textContent='Prompt unavailable. Try again.';return}
      try{await navigator.clipboard.writeText(text);status.textContent='Copied. Paste into your AI chat.'}
      catch{manual.hidden=false;manual.value=text;manual.focus();manual.select();status.textContent='Select and copy this prompt.'}
    };
    pane.showModal();pane.scrollTop=0;
  }
  menu.hidden=false;
  menu.onclick=open;
  pane.onclick=e=>{
    const a=e.target.closest('a[href^="#"]');
    const rect=pane.getBoundingClientRect();
    if(a||(e.target===pane&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))){
      if(a?.hash==='#photo-credits')$('#photo-credits').open=true;
      pane.close();
      if(a&&location.hash===a.hash)$(a.hash)?.scrollIntoView();
    }
  };
  pane.onclose=()=>{if(location.hash==='#stories')history.replaceState(null,'',location.pathname+location.search)};
  function hash(){
    if(location.hash==='#stories'&&!pane.open)open();
    if(location.hash==='#photo-credits')$('#photo-credits').open=true;
    refresh();
  }
  mode.addEventListener('change',reset);
  addEventListener('resize',()=>{layout=true;refresh()});
  addEventListener('hashchange',hash);
  addEventListener('scroll',refresh,{passive:true});
  addEventListener('pageshow',()=>{layout=true;refresh()});
  reset();
  hash();
})();
