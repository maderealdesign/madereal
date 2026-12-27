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
  // The same scroll gesture controls eight different transformations, not eight entrances.
  function storyParts(scene,index) {
    switch(index) {
      case 0: return [...list(scene,'.gmail-row',.12,.25,.11,{highlight:true}),...list(scene,'.gmail-draft',.56,.82,0,{y:28,wipe:true})];
      case 1: return list(scene,'.laptop-change',.49,.78,0,{x:70,wipe:true});
      case 2: return [...list(scene,'.paper-line',.33,.48,.15,{y:8}),...list(scene,'.paper-total',.70,.88,0,{scale:.86})];
      case 3: return [...list(scene,'.mf-stars i',.06,.18,.07,{scale:.5}),...list(scene,'.google-reply',.46,.82,0,{wipe:true,y:12})];
      case 4: return [...list(scene,'.followup-status',.08,.30,0,{highlight:true}),...list(scene,'.followup-thread',.49,.83,0,{x:65})];
      case 5: return [...list(scene,'.trade-ad-top',.28,.56,0,{y:-22}),...list(scene,'.trade-ad-foot',.48,.68,0,{y:15}),...list(scene,'.mf-post-caption',.68,.86,0,{y:16})];
      case 6: return [...list(scene,'.cal-event',.16,.29,.105,{scale:.22,y:-12}),...list(scene,'.cal-reminder',.72,.86,0,{y:10})];
      case 7: return [...list(scene,'.mf-wave',.04,.42,0,{wave:true}),...list(scene,'.call-whatsapp',.46,.64,0,{y:15}),...list(scene,'.call-task',.61,.71,.085,{x:16})];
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
      if(part.highlight)part.el.classList.add('story-highlight');
    }
    return {track,scene,art,prompt,artifact,visual,guide,guideLabel,chars:[...text],parts,index,pinned:false,travel:0,lift:0,last:-1,lastCount:-1,lastLabel:''};
  });
  function update(state,p) {
    if(Math.abs(p-state.last)<.0002) return;
    state.last=p;
    const style=state.scene.style;
    const typing = state.index===2 ? phase(p,0,.18) : 1;
    const show = range(p,.04,.60);
    const ready=range(p,.83,.96);
    const count=Math.min(state.chars.length,Math.floor(state.chars.length*typing));
    if(count!==state.lastCount){state.visual.textContent=state.chars.slice(0,count).join('');state.lastCount=count;}
    state.visual.classList.toggle('typing',state.index===2&&p<.18);
    style.setProperty('--story-p',p.toFixed(4));
    style.setProperty('--sent',range(p,.05,.22).toFixed(3));
    style.setProperty('--lid',((1-range(p,0,.39))*-76).toFixed(2)+'deg');
    style.setProperty('--paper-cut',pct((1-range(p,.18,.62))*100));
    style.setProperty('--paper-y',px((1-range(p,.18,.62))*55));
    style.setProperty('--scan',pct(range(p,.08,.48)*100));
    style.setProperty('--photo-zoom',(1.16-range(p,.05,.62)*.16).toFixed(3));
    style.setProperty('--quote-progress',range(p,.08,.48).toFixed(3));
    style.setProperty('--ready',ready.toFixed(3));
    for(const part of state.parts){
      const v=range(p,part.start,part.end), partStyle=part.el.style;
      partStyle.setProperty('--part',v.toFixed(3));
      partStyle.setProperty('--part-x',px((1-v)*(part.x||0)));
      partStyle.setProperty('--part-y',px((1-v)*(part.y||0)));
      partStyle.setProperty('--part-scale',(1-(1-v)*(1-(part.scale||1))).toFixed(3));
      partStyle.setProperty('--part-cut',pct((1-v)*100));
    }
    const label='';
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
    mode.textContent=optedOut?'Enable animations':'Skip animations';
    page.classList.toggle('story-on',active);
    // Measure laid-out scene, not transforms. A short/large-text viewport can always scroll normally.
    const viewport=window.innerHeight||document.documentElement.clientHeight;
    for(const state of states){
      const h=state.scene.offsetHeight;
      const canPin=active&&h<=viewport+3&&viewport>=580;
      if(canPin){
        state.travel=Math.max(310,Math.round(h*[.62,.68,.72,.53,.61,.76,.63,.65][state.index]));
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
