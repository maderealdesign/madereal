import {position,coordinates,nearest,postcode,locate} from './finder-geo.js';
import {street} from './campaign.js';
import {screenLabel} from './screen-label.js';

const get=id=>document.getElementById('finder-'+id);
const clamp=(x,min,max)=>Math.max(min,Math.min(x,max));
const norm=s=>s.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f'’]/g,'').replace(/\W+/g,' ').trim();
const formatDistance=d=>d<.1?`${Math.round(d*1609.344)} m`:`${d.toFixed(1)} mi`;
const cities=['Edinburgh','Belfast','Manchester','Cardiff','London'];
export function finder({plan,places,board,openCampaign,ask}) {
  const stage=get('map'),pin=get('pin'),input=get('input'),placesList=get('places');
  const status=get('status'),review=get('review'),more=get('more'),streetLink=get('street');
  const tabs=stage.querySelector('.finder-cities');
  const towns=places.map(([name,lat,lng,region])=>({name,lat,lng,region,key:norm(name)}));
  let current,point,xy,drag,raf,request,options=[],focus=-1;
  function locateElement(node,pos) {
    node.style.left=pos.x*100+'%';
    node.style.top=pos.y*100+'%';
  }
  for(const name of cities) {
    const town=towns.find(t=>t.name===name);
    if(!town)continue;
    const {lat,lng}=town;
    const label=document.createElement('span');
    label.textContent=name;
    label.className=lng < -3 || name==='Manchester'?'west':'east';
    label.point={lat,lng,name};
    locateElement(label,position(label.point));
    tabs.append(label);
  }
  function summary() {
    const count=plan.selected.size;
    const included=plan.selected.has(current);
    more.firstElementChild.textContent=count&&!included?'Add this board':'Add more boards';
    review.textContent=count?`View campaign · ${count.toLocaleString('en-GB')} ${count===1?'board':'boards'} · £${plan.total.toLocaleString('en-GB')}`:'Check availability ↗';
    get('rate').textContent=`£${(plan.rate*plan.periods).toLocaleString('en-GB')} for ${plan.weeks} weeks`;
  }
  function result(p,{start=false}={}) {
    const {screen:s,distance}=nearest(plan.screens,p);
    if(current!==s) {
      current=s;
      const {title,context}=screenLabel(s);
      const name=get('name');
      name.textContent=title;
      name.title=s.address;
      name.dataset.id=s.id;
      name.dataset.length=title.length>24?'long':title.length>17?'mid':'short';
      get('icon').innerHTML=board(s.format);
      // Some listings supply only a postcode district. Use the board's
      // location rather than the search term to give the visitor context.
      let location=context;
      if(/^[A-Z]{1,2}\d[A-Z0-9]?(?: \d[A-Z]{2})?$/.test(context)) {
        const town=nearest(towns,s);
        if(town.distance<4 && !norm(title).includes(town.screen.key)) {
          location=context+' · near '+town.screen.name;
        }
      }
      get('context').textContent=location;
      get('format').title=s.owner+' · '+s.id;
      get('warning').hidden=!(s.check||s.sharedOwner);
      get('warning').textContent=s.check?`Approximate pin. Listings differ by ${s.check} m.`:s.sharedOwner?'Several providers list this site. Confirm the screen with Dom.':'';
      streetLink.href=street(s);
      streetLink.setAttribute('aria-label',`Open Street View near ${s.address}`);
      summary();
    }
    const format=s.format==='D48'?'D48 billboard':'D6 screen';
    get('format').textContent=start?format:'Nearest '+format;
    get('distance').textContent=start?'':formatDistance(distance)+' from pin';
    pin.setAttribute('aria-description',`${s.address}, nearest screen, ${formatDistance(distance)} away`);
  }
  function place(p,{start=false,live=false}={}) {
    point=p;
    xy=position(point);
    locateElement(pin,xy);
    pin.classList.toggle('flip',xy.x>.62);
    pin.classList.toggle('down',xy.y<.15);
    const label=start?'Drag me':p.name||'Move pin';
    pin.querySelector('span').textContent=label;
    pin.setAttribute('aria-label',label+'. Use the arrow keys to move the pin. Press Enter to search by postcode.');
    pin.classList.toggle('silent',!start&&!p.name&&!live);
    for(const child of tabs.children) {
      const c=position(child.point);
      child.hidden=Math.abs(c.x-xy.x)<.21 && Math.abs(c.y-xy.y)<.105;
    }
    if(raf)cancelAnimationFrame(raf);
    if(live)raf=requestAnimationFrame(()=>result(point));
    else result(point,{start});
  }
  function move({x,y},live) {
    place(coordinates({x:clamp(x,.075,.925),y:clamp(y,.04,.965)}),{live});
  }
  function closeSearch() {
    if(request)request.abort();
    request=null;
    input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-expanded','false');
    placesList.hidden=status.hidden=true;
    options=[];focus=-1;
  }
  function message(text) {
    status.textContent=text;
    status.hidden=false;
  }
  function use(p) {
    closeSearch();
    input.value=p.name||'';
    input.blur();
    place(p);
  }
  function suggest() {
    closeSearch();
    const q=norm(input.value);
    if(q.length<2||/\d/.test(q))return;
    options=towns.filter(t=>t.key.startsWith(q))
      .sort((a,b)=>Number(b.key===q)-Number(a.key===q)).slice(0,5);
    if(!options.length)return;
    placesList.replaceChildren(...options.map((t,i)=>{
      const b=document.createElement('button'),small=document.createElement('small');
      b.type='button';b.id='finder-option-'+i;b.tabIndex=-1;
      b.setAttribute('role','option'); b.setAttribute('aria-selected','false');
      b.textContent=t.name;small.textContent=t.region;
      b.append(small);
      b.onclick=()=>use(t);
      return b;
    }));
    placesList.hidden=false;input.setAttribute('aria-expanded','true');
  }
  function highlight(i) {
    focus=i;
    Array.from(placesList.children).forEach((o,j)=>o.setAttribute('aria-selected',String(i===j)));
    input.setAttribute('aria-activedescendant','finder-option-'+i);
  }
  input.oninput=suggest;
  input.onfocus=()=>{input.select();suggest()};
  input.onkeydown=e=>{
    if(e.key==='Escape')return closeSearch();
    if(!options.length||!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    highlight((focus+options.length+(e.key==='ArrowDown'?1:focus<0?0:-1))%options.length);
  };
  get('search').onsubmit=async e=>{
    e.preventDefault();
    if(options.length && (focus>=0||!placesList.hidden))return use(options[Math.max(focus,0)]);
    const value=input.value.trim();
    const code=postcode(value);
    closeSearch();
    if(/^bt\d/i.test(value.replace(/\s/g,'')))return message('For Northern Ireland, enter a town or move the pin.');
    if(!code)return message('Enter a full postcode or choose a town.');
    const controller=request=new AbortController();
    const timer=setTimeout(()=>controller.abort(),7500);
    message('Finding the nearest board…');
    try {
      const p=await locate(code,controller.signal);
      if(controller===request)use(p);
    }catch(error) {
      if(controller===request)message(error.name==='Error'?error.message:'Lookup unavailable. Try a town or move the pin.');
    }finally{clearTimeout(timer)}
  };
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
    if(!get('search').contains(e.target)){
      closeSearch();
      input.value=point?.name||'';
    }
  });
  function pointer(e) {
    const rect=stage.getBoundingClientRect();
    return {x:(e.clientX-rect.left)/rect.width,y:(e.clientY-rect.top)/rect.height};
  }
  stage.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const origin=pointer(e);
    const grab=pin.contains(e.target);
    drag={id:e.pointerId,origin,base:grab?xy:origin,grab,city:e.target.point};
    stage.setPointerCapture(e.pointerId);
    if(grab)stage.classList.add('held');
  };
  function moved(e,live) {
    if(!drag||drag.id!==e.pointerId)return;
    // A swipe on the map should scroll the page. Only the pin captures touch drags.
    if(!drag.grab && e.pointerType==='touch' && live)return;
    const pos=pointer(e);
    const dx=pos.x-drag.origin.x,dy=pos.y-drag.origin.y;
    if(!drag.moved && Math.hypot(dx,dy)*stage.clientWidth<4) {
      if(live||drag.grab)return;
      if(drag.city)return use(drag.city);
    }
    if(!drag.grab && e.pointerType==='touch' && Math.hypot(dx,dy)*stage.clientWidth>12)return;
    drag.moved=true;
    stage.classList.add('held');
    input.value='';
    move({x:drag.base.x+dx,y:drag.base.y+dy},live);
  }
  function stop() {
    if(!point.name && drag?.moved)pin.classList.add('silent');
    drag=null;
    stage.classList.remove('held');
  }
  stage.onpointermove=e=>moved(e,true);
  stage.onpointerup=e=>{if(drag?.id===e.pointerId){moved(e,false);stop()}};
  stage.onpointercancel=stage.onlostpointercapture=stop;
  pin.onkeydown=e=>{
    const offsets={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1]};
    if(e.key==='Enter'||e.key===' '){e.preventDefault();input.focus();return}
    if(!offsets[e.key])return;
    e.preventDefault();
    const [dx,dy]=offsets[e.key],amount=e.shiftKey ? .03 : .003;
    input.value='';
    move({x:xy.x+dx*amount,y:xy.y+dy*amount},false);
  };
  more.onclick=()=>openCampaign(current);
  review.onclick=()=>plan.selected.size?openCampaign():ask(current);
  const first=plan.screens.find(s=>s.id==='2000204191')||plan.screens[0];
  place({lat:first.lat,lng:first.lng},{start:true});
  get('search').querySelector('[type=submit]').disabled=pin.disabled=more.disabled=review.disabled=input.disabled=false;
  stage.classList.add('ready');
  return summary;
}
