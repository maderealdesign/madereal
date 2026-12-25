// Scroll is the playhead. Each native sticky scene has its own visual story.
// No timers, forced scrolling, wheel or touch interception, or autoplay.
(() => {
  const page = document.querySelector('.ai-page');
  const tracks = [...document.querySelectorAll('.story-track')];
  const mode = document.querySelector('.story-mode');
  if (!page || !tracks.length || !mode || !CSS.supports('position','sticky')) return;
  const mobile = matchMedia('(max-width:850px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let optedOut = false, raf = 0, resizeRaf = 0;
  const clamp = n => Math.max(0, Math.min(1,n));
  const phase = (p, a, b) => clamp((p-a)/(b-a));
  const ease = n => n*n*(3-2*n);
  const range = (p,a,b) => ease(phase(p,a,b));
  const px = n => n.toFixed(2)+'px';
  const pct = n => n.toFixed(2)+'%';
  function list(scene,selector,start,end,step=0,options={}) {
    return [...scene.querySelectorAll(selector)].map((el,i)=>({el,start:start+step*i,end:end+step*i,...options}));
  }
  function storyParts(scene,index) {
    switch(index) {
      case 0: return [...list(scene,'.gmail-row',.43,.54,.06,{y:13}),...list(scene,'.gmail-draft',.65,.82,0,{y:25,wipe:true})];
      case 1: return list(scene,'.laptop-change',.62,.82,0,{x:45});
      case 2: return [...list(scene,'.paper-line',.49,.63,.08,{y:9}),...list(scene,'.paper-total',.71,.85,0,{scale:.87})];
      case 3: return [...list(scene,'.mf-stars i',.43,.50,.033,{scale:.25}),...list(scene,'.google-reply',.64,.82,0,{wipe:true,y:10})];
      case 4: return [...list(scene,'.followup-status',.45,.61,0,{scale:.94}),...list(scene,'.followup-thread',.62,.82,0,{x:38})];
      case 5: return [...list(scene,'.trade-ad-top',.46,.58,0,{y:12}),...list(scene,'.trade-ad-photo',.54,.72,0,{wipe:true}),...list(scene,'.trade-ad-foot',.68,.78,0,{y:12}),...list(scene,'.mf-post-caption',.74,.86,0,{y:10})];
      case 6: return [...list(scene,'.cal-event',.47,.58,.047,{scale:.75,y:5}),...list(scene,'.cal-reminder',.73,.86,0,{y:15})];
      case 7: return [...list(scene,'.mf-wave',.43,.66,0,{wave:true}),...list(scene,'.call-whatsapp',.63,.85,0,{y:22,wipe:true})];
      default: return [];
    }
  }
  const states = tracks.map((track,index)=>{
    const scene=track.querySelector('.motion-feature'), art=scene.querySelector('.mf-art');
    const prompt=scene.querySelector('.mf-request'), artifact=scene.querySelector('.mf-enter');
    const guide=scene.querySelector('.story-guide'), guideLabel=guide.querySelector('.story-guide-label');
    const requestNode=[...prompt.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
    const text=requestNode?.textContent.trim()||'';
    const type=document.createElement('span'); type.className='mf-type';
    const source=document.createElement('span'); source.className='mf-type-source';source.textContent=text;
    const visual=document.createElement('span');visual.className='mf-type-visual';visual.setAttribute('aria-hidden','true');
    type.append(source,visual);requestNode?.replaceWith(type);
    const parts=storyParts(scene,index);
    for(const part of parts) {
      part.el.classList.add('story-part');
      if(part.wipe)part.el.classList.add('story-wipe');
      if(part.wave)part.el.classList.add('story-wave');
    }
    return {track,scene,art,prompt,artifact,visual,guide,guideLabel,chars:[...text],parts,index,pinned:false,travel:0,lift:0,last:-1,lastCount:-1,lastLabel:''};
  });
  function update(state,p) {
    if(Math.abs(p-state.last)<.0002) return;
    state.last=p;
    const style=state.scene.style;
    const typing=phase(p,.015,.23);
    const move=range(p,.23,.37);
    const show=range(p,.36,.59);
    const ready=range(p,.84,.96);
    const count=Math.min(state.chars.length,Math.max(1,Math.floor(state.chars.length*typing)));
    if(count!==state.lastCount){state.visual.textContent=state.chars.slice(0,count).join('');state.lastCount=count;}
    state.visual.classList.toggle('typing',p<.24);
    style.setProperty('--story-p',p.toFixed(4));
    style.setProperty('--prompt-y',px(state.lift*(1-move)));
    style.setProperty('--sent',range(p,.22,.27).toFixed(3));
    style.setProperty('--art',phase(p,.35,.47).toFixed(3));
    style.setProperty('--art-y',px((1-show)*48));
    style.setProperty('--art-cut',pct((1-show)*100));
    style.setProperty('--paper-y',px((1-show)*35));
    style.setProperty('--lid',((1-show)*-68).toFixed(2)+'deg');
    style.setProperty('--side',px((1-show)*(state.index===3?-58:54)));
    style.setProperty('--card-scale',(.88+show*.12).toFixed(3));
    style.setProperty('--ready',ready.toFixed(3));
    style.setProperty('--ready-y',px((1-ready)*14));
    for(const part of state.parts){
      const v=range(p,part.start,part.end), partStyle=part.el.style;
      partStyle.setProperty('--part',v.toFixed(3));
      partStyle.setProperty('--part-x',px((1-v)*(part.x||0)));
      partStyle.setProperty('--part-y',px((1-v)*(part.y||0)));
      partStyle.setProperty('--part-scale',(1-(1-v)*(1-(part.scale||1))).toFixed(3));
      partStyle.setProperty('--part-cut',pct((1-v)*100));
    }
    const label=p>=.98?'SCROLL FOR NEXT EXAMPLE':p<.35?'SCROLL TO SEND MESSAGE':'KEEP SCROLLING';
    if(label!==state.lastLabel){state.guideLabel.textContent=label;state.lastLabel=label;}
  }
  function paint() {
    raf=0;
    // Read all scroll track geometry before writing styles; native scrolling stays responsive.
    const positions=states.filter(s=>s.pinned).map(s=>[s,clamp(-s.track.getBoundingClientRect().top/s.travel)]);
    for(const [state,p] of positions) update(state,p);
  }
  function request(){if(!raf)raf=requestAnimationFrame(paint);}
  function configure() {
    resizeRaf=0;
    const active=mobile.matches&&!reduced.matches&&!optedOut;
    mode.hidden=!mobile.matches||reduced.matches;
    mode.textContent=optedOut?'Play the scroll stories':'Show all examples without animation';
    page.classList.toggle('story-on',active);
    // Measure laid-out scene, not transforms. A short/large-text viewport can always scroll normally.
    const viewport=window.innerHeight||document.documentElement.clientHeight;
    for(const state of states){
      const h=state.scene.offsetHeight;
      const canPin=active&&h<=viewport+3&&viewport>=580;
      if(canPin){
        state.travel=Math.max(560,Math.round(h*.93));
        state.lift=Math.max(55,Math.min(210,state.art.offsetHeight/2-state.prompt.offsetHeight/2-10));
        state.track.style.setProperty('--story-track-height',(h+state.travel)+'px');
        state.pinned=true;state.track.classList.add('story-pinned');state.guide.hidden=false;
        state.last=-1;
      } else {
        state.pinned=false;state.track.classList.remove('story-pinned');
        state.track.style.removeProperty('--story-track-height');
        state.guide.hidden=true;
      }
    }
    paint();
  }
  function scheduleResize(){if(!resizeRaf)resizeRaf=requestAnimationFrame(configure);}
  mode.addEventListener('click',()=>{optedOut=!optedOut;configure();});
  mobile.addEventListener('change',scheduleResize);
  reduced.addEventListener('change',scheduleResize);
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',scheduleResize,{passive:true});
  if('ResizeObserver' in window){const ro=new ResizeObserver(scheduleResize);for(const state of states)ro.observe(state.scene);}
  if(document.fonts?.ready)document.fonts.ready.then(scheduleResize);
  configure();
})();
