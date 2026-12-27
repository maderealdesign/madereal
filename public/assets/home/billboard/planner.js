import {finder} from './finder.js?v=3';
import {locate,ranked,nearest} from './finder-geo.js?v=3';
import {Campaign,getScreens,street,csv} from './campaign.js';

const el = id=>document.getElementById('uk-'+id);
const num = new Intl.NumberFormat('en-GB').format;
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm = s=>s.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f'’]/g,'').replace(/\W+/g,' ').trim();
const file = name=>new URL(name,import.meta.url).href;
const json = async name=>{const r=await fetch(file(name));if(!r.ok) throw Error(name);return r.json()};
function css() {
  return new Promise((resolve,reject)=>{
    const link=document.createElement('link');
    link.rel='stylesheet'; link.href=file('lib/leaflet.css');
    link.onload=resolve;link.onerror=reject;document.head.append(link);
  });
}
async function start() {
  try {
    const [directory,places]=await Promise.all([json('screens.json'),json('places.json')]);
    const plan=new Campaign(getScreens(directory));
    const enquire=setupEnquiry(plan);
    let controls,loading=false;
    const modal=el('planner');
    function ask(s) {
      const single=new Campaign([s]);
      single.frequency=plan.frequency;
      single.periods=plan.periods;
      single.include([s]);
      enquire(single);
    }
    async function openCampaign(s,origin) {
      if(loading||modal.open)return;
      if(s&&!plan.selected.has(s))plan.include([s]);
      modal.showModal();
      modal.scrollTop=0;
      if(!controls) {
        loading=true;
        try {
          const [land,{createMap}]=await Promise.all([
            json('isles.json'),import('./screen-map.js?v=3'),
            css(),import('./lib/leaflet.js'),import('./lib/supercluster.js')
          ]);
          if(!modal.open)return;
          el('app').hidden=false;
          el('loading').hidden=true;
          controls=mount(directory,places,land,createMap,plan);
        } catch(error) {
          console.error('Campaign map',error);
          el('app').hidden=true;
          el('loading').hidden=false;
          el('loading').innerHTML='The full map could not load. <a href="https://wa.me/message/6KIH4X5JNMV7F1">Ask Dom for help</a>.';
          return;
        } finally {loading=false}
      }
      controls(s,origin);
    }
    const refresh=finder({plan,places,board,openCampaign,ask});
    el('done').onclick=()=>modal.close();
    modal.onclose=refresh;
    modal.addEventListener('click',e=>{
      if(e.target!==modal)return;
      const box=modal.getBoundingClientRect();
      if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
    });
  } catch(error) {
    console.error('UK finder',error);
    const status=document.getElementById('finder-status');
    status.hidden=false;
    status.innerHTML='The directory could not load. <button type="button">Try again</button>';
    status.querySelector('button').onclick=()=>location.reload();
  }
}
const target=document.getElementById('nationwide');
if('IntersectionObserver' in window && location.hash!=='#nationwide') {
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){observer.disconnect();start()}
  },{rootMargin:'380px'});
  observer.observe(target);
} else start();

function board(format) {
  const wide=format==='D48';
  return `<svg aria-hidden="true" class="uk-board" viewBox="0 0 52 46">
    <path fill="#65685c" d="${wide?'M10 34h4v7h-4zm27 0h4v7h-4z':'M20 35h12v8H20z'}"/>
    <g transform="${wide?'translate(1 9) skewY(-3)':'translate(12 2) skewY(-4)'}">
      <rect x="1" y="3" width="${wide?49:27}" height="${wide?26:38}" rx="1" fill="#686a5d"/>
      <rect x="0" y="0" width="${wide?48:26}" height="${wide?26:38}" rx="1.5" fill="#191c16"/>
      <path class="uk-face" fill="#dbfb42" d="${wide?'M3 3h42v20H3z':'M3 3h20v32H3z'}"/>
      <path stroke="#171a14" stroke-width="2.6" fill="none" d="${wide?'M7 8h19M7 13h15M7 18h12M31 15h10m-5-5 5 5-5 5':'M7 9h12M7 14h10M7 19h7M9 27h10m-4-4 4 4-4 4'}"/>
    </g></svg>`;
}
function mount(directory,places,land,createMap,plan) {
  const screens=plan.screens;
  const byId=new Map(screens.map(s=>[s.id,s]));
  for(const s of screens) s.search=norm(`${s.address} ${s.id} ${s.owner}`);
  let selectedTab=false, display=[], visible=[], viewportOnly=false;
  const list=el('list'), layer=list.firstElementChild;
  const rowHeight=108;
  const towns=places.map(([name,lat,lng])=>({name,lat,lng}));
  let origin=null,firstView=true,ordered=[];
  const options=el('options'),panel=el('settings'),dialog=el('planner');
  dialog.querySelector('.uk-tools').hidden=false;
  function settings(open) {
    panel.hidden=!open;
    options.setAttribute('aria-expanded',String(open));
  }
  options.onclick=()=>settings(panel.hidden);
  dialog.addEventListener('pointerdown',e=>{
    if(!panel.contains(e.target)&&!options.contains(e.target))settings(false);
  });
  dialog.addEventListener('focusin',e=>{
    if(!panel.contains(e.target)&&!options.contains(e.target))settings(false);
  });
  dialog.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!panel.hidden){e.preventDefault();settings(false);options.focus()}
  });
  dialog.addEventListener('close',()=>settings(false));
  function mapPin(format) {
    return '<svg class="uk-drop-icon" aria-hidden="true" viewBox="0 0 32 42"><path d="M16 40C12 32 2 23 2 15a14 14 0 1 1 28 0c0 8-10 17-14 25Z" fill="#d0f44e" stroke="#25261b" stroke-width="1.8"/>'+
      (format==='D48'?'<circle cx="16" cy="15" r="5.3"/>':'<rect x="12.3" y="8.5" width="7.4" height="13" rx="1.8"/>')+'</svg>';
  }
  const tabs=[el('browse'),el('selected')];
  function row(s,i) {
    const active=plan.selected.has(s);
    const ref=s.id.startsWith('op-')?s.id.slice(3).replaceAll('-',' '):s.id;
    const note=s.check?`<span class="uk-confirm" title="Owner and mapped positions differ by ${s.check} m">Check pin</span>`:
      s.sharedOwner?'<span class="uk-confirm" title="Multiple providers at these coordinates">Check site</span>':'';
    return `<div class="uk-row" ${i===undefined?'':`role="listitem" aria-posinset="${i+1}" aria-setsize="${display.length}" style="top:${i*rowHeight}px"`} data-id="${s.id}">
      <button type="button" class="uk-locate" data-go="${s.id}" title="View on map · ${esc(s.address)}">
        ${mapPin(s.format)}<span><strong>${esc(s.address)}</strong><b>${s.format}</b> ${s.format==='D48'?'digital billboard':'digital screen'} · ${esc(ref)}</span>
      </button>
      <button type="button" class="uk-pick" data-toggle="${s.id}" aria-label="${active?'Remove':'Add'} ${s.format} ${esc(ref)}" aria-pressed="${active}">${active?'✓':'+'}</button>
      <div class="uk-row-foot"><span>${esc(s.owner)}</span>${note}
      <a href="${esc(street(s))}" target="_blank" rel="noopener">Street View ↗</a></div>
    </div>`;
  }
  // Keep the entire selection in order. Only nearby rows need DOM nodes,
  // so selecting the country costs the same to scroll as a small campaign.
  let lastWindow='';
  function paint(force=false) {
    const first=Math.max(0,Math.floor(list.scrollTop/rowHeight)-4);
    const end=Math.min(display.length,Math.ceil((list.scrollTop+list.clientHeight)/rowHeight)+5);
    const key=first+'-'+end;
    if(!force && key===lastWindow)return;
    lastWindow=key;
    const focus=document.activeElement;
    const restore=layer.contains(focus) && (focus.dataset.go?'data-go':focus.dataset.toggle?'data-toggle':'');
    layer.innerHTML=display.length?display.slice(first,end).map((s,i)=>row(s,first+i)).join(''):
      `<p class="uk-empty">${selectedTab?'Choose a screen or add an area to see your list here.':'No matching screens here. Zoom out or change your filters.'}</p>`;
    if(restore)layer.querySelector(`[${restore}="${focus.getAttribute(restore)}"]`)?.focus({preventScroll:true});
  }
  list.addEventListener('scroll',()=>paint(),{passive:true});
  new ResizeObserver(()=>paint(true)).observe(list);
  list.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    const current=e.target.closest('[aria-posinset]');
    if(!current)return;
    e.preventDefault();
    const idx=Number(current.getAttribute('aria-posinset'))-1+(e.key==='ArrowDown'?1:-1);
    if(!display[idx])return;
    list.scrollTop=Math.max(0,idx*rowHeight);
    paint(true);
    layer.querySelector(`[aria-posinset="${idx+1}"] .${e.target.classList.contains('uk-pick')?'uk-pick':'uk-locate'}`)?.focus({preventScroll:true});
  });
  function price() {
    el('price').textContent='£'+num(plan.total);
    el('breakdown').textContent=`${num(plan.selected.size)} ${plan.selected.size===1?'screen':'screens'} × £${num(plan.periods*plan.rate)}`;
    el('csv').disabled=el('enquire').disabled=!plan.selected.size;
    el('clear').disabled=!plan.selected.size&&!plan.areas.length;
  }
  function render(reset=false) {
    const count=plan.selected.size;
    tabs.forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',selectedTab===(i===1));
      btn.querySelector('span').textContent=num(i?count:visible.length);
    });
    display=selectedTab?ordered.filter(s=>plan.selected.has(s)):visible;
    layer.style.height=display.length*rowHeight+'px';
    if(reset)list.scrollTop=0;
    paint(true);
    price();
    const total=plan.matching.length;
    el('here').hidden=!viewportOnly || !visible.length || visible.length===total;
    el('here').textContent=`Add ${num(visible.length)} in view`;
    el('here').disabled=visible.every(s=>plan.selected.has(s));
    el('all').textContent=total===screens.length?`All UK (${num(total)})`:`All matches (${num(total)})`;
    if(el('here').hidden)el('all').textContent='Select '+el('all').textContent.replace('All','all');
    el('all').disabled=!total || (count>=total && plan.matching.every(s=>plan.selected.has(s)));
  }
  const map=createMap({el,plan,places,land,board:mapPin,esc,num,row,
    onViewport(bounds,overview) {
      viewportOnly=!overview;
      const center=bounds.getCenter();
      const town=nearest(towns,center);
      const prefix=!overview && town.distance<5 && town.screen.name.length<19 ? town.screen.name:'UK';
      el('title').textContent=prefix+' digital billboards';
      const inView=overview?plan.matching:plan.matching.filter(s=>bounds.contains(s));
      const reference=origin&&bounds.contains(origin)?origin:center;
      visible=ranked(inView,reference).map(r=>r.screen);
      tabs[0].firstChild.nodeValue=viewportOnly?'In view ':'Our screens ';
      render(!selectedTab);
    },
    onArea(reset) {selectedTab=true;render(reset)}
  });
  function tab(selected){selectedTab=selected;render(true)}
  tabs[0].onclick=()=>tab(false);
  tabs[1].onclick=()=>tab(true);
  function changeFilter() {
    plan.owner=el('owner').value;
    options.classList.toggle('filtered',!!plan.owner||plan.formats.size<2);
    plan.filter();
    map.filter();
    if(selectedTab&&!plan.areas.length)tab(false);
    if(plan.areas.length)map.notify('Filters update all areas. Individual picks stay selected.');
  }
  const filters=[...target.querySelectorAll('[data-format]')];
  for(const btn of filters){
    const fmt=btn.dataset.format;
    btn.insertAdjacentHTML('afterbegin',board(fmt));
    btn.onclick=()=>{
      if(plan.formats.has(fmt)) {
        if(plan.formats.size===1)plan.formats.add(fmt==='D6'?'D48':'D6');
        plan.formats.delete(fmt);
      } else plan.formats.add(fmt);
      for(const f of filters)f.setAttribute('aria-pressed',plan.formats.has(f.dataset.format));
      changeFilter();
    };
  }
  for(const owner of [...directory.owners].sort((a,b)=>a.localeCompare(b))) el('owner').add(new Option(owner,owner));
  el('owner').onchange=changeFilter;
  target.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    if(button.dataset.toggle) {
      const s=byId.get(button.dataset.toggle);
      plan.toggle(s);
      map.update(s);
      render();
    }
    if(button.dataset.go)map.show(byId.get(button.dataset.go));
  });
  el('all').onclick=()=>{
    settings(false);
    plan.include(plan.matching);
    map.update();
    tab(true);
  };
  el('here').onclick=()=>{
    settings(false);
    plan.include(visible);
    map.update();
    tab(true);
  };
  el('clear').onclick=()=>{
    settings(false);
    map.clear();
    plan.clear();
    map.update();
    tab(false);
  };
  for(const id of ['freq','duration'])el(id).onchange=()=>{
    plan.frequency=Number(el('freq').value);
    plan.periods=Number(el('duration').value);
    price();
  };
  el('coverage').innerHTML=`<b>${num(screens.length)} screens across ${directory.owners.length} providers.</b> Locations from <a href="https://www.route.org.uk/inventory.php">Route Research</a> (${esc(directory.release)}, ${esc(directory.quarter)}), <a href="https://alightmedia.com/locations">Alight Media</a> and <a href="https://www.outdoorplatform.co.uk/locations/">Outdoor Platform</a>. Coverage varies, especially in Northern Ireland. UK places adapted from <a href="https://www.geonames.org/export/">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).`;
  setupSearch(plan,places,map);
  return (s,point)=>{
    origin=point;
    ordered=ranked(screens,origin).map(r=>r.screen);
    const filtered=s && (!plan.formats.has(s.format) || (plan.owner && plan.owner!==s.owner));
    if(filtered) {
      // Preserve filtered areas and their prices. An explicit pick remains
      // selectable even when hidden by the active map filter.
      map.notify('This board is selected. Change the map filters to see it.');
    }
    map.resume(s || (firstView?plan.selected.values().next().value:null));
    firstView=false;
    tab(Boolean(filtered || !s));
  };
}
function setupSearch(plan,places,map) {
  const query=el('query'),results=el('results');
  const towns=places.map(([name,lat,lng,label])=>({name,lat,lng,label,key:norm(name)}));
  let options=[], index=-1, stamp=0;
  function close() {
    results.hidden=true;
    query.setAttribute('aria-expanded','false');
    query.removeAttribute('aria-activedescendant');
    stamp++;
  }
  function focus(i) {
    index=i;
    const rows=[...results.querySelectorAll('button')];
    rows.forEach((b,j)=>b.setAttribute('aria-selected',i===j));
    if(rows[i]) {
      query.setAttribute('aria-activedescendant',rows[i].id);
      rows[i].scrollIntoView({block:'nearest'});
    }
  }
  function choose(i) {
    const s=options[i];
    if(!s)return;
    close();
    query.value='';
    query.blur();
    if(map.dropping())map.add(s);
    else if(s.id)map.show(s);
    else map.find(s);
  }
  function suggest() {
    const q=norm(query.value);
    if(q.length<2)return close();
    const compact=q.replaceAll(' ','');
    const postcode=/^[a-z]{1,2}\d[a-z\d]?\d[a-z]{2}$/.test(compact);
    const matches=towns.filter(p=>p.key.startsWith(q)).sort((a,b)=>Number(b.key===q)-Number(a.key===q)).slice(0,4);
    options=[...matches,...plan.matching.filter(s=>s.search.includes(q)||(postcode&&s.search.replaceAll(' ','').includes(compact))).slice(0,6)];
    // A BT postcode may match an owner's listing. Free third-party geocoding
    // is limited to Great Britain. Keep town and screen search available UK-wide.
    if(postcode&&!compact.startsWith('bt'))options.unshift({name:compact.toUpperCase(),label:'Find postcode',postcode:true});
    index=-1;query.removeAttribute('aria-activedescendant');
    results.innerHTML=options.length?options.map((s,i)=>
      `<button type="button" role="option" id="uk-result-${i}" data-result="${i}" tabindex="-1" aria-selected="false"><strong>${esc(s.name||s.address)}</strong><span>${s.id?esc(s.format+' · '+s.owner+' · '+s.id):esc(s.label)+(map.dropping()?' · Add pin':'')}</span></button>`).join(''):
      compact.startsWith('bt')?'<p>Search Northern Ireland by town, street or screen name.</p>':'<p>No matches. Try a postcode or check your filters.</p>';
    results.hidden=false;
    results.scrollTop=0;
    query.setAttribute('aria-expanded','true');
    stamp++;
  }
  async function pick(i) {
    const item=options[i];
    if(!item?.postcode)return choose(i);
    const request=++stamp;
    results.innerHTML='<p>Looking up postcode…</p>';
    try {
      const found=await locate(item.name,AbortSignal.timeout(7000));
      if(stamp!==request)return;
      options[i]=found;
      choose(i);
    }catch {
      if(stamp===request)results.innerHTML='<p>Couldn’t find that postcode. Try the town, street or screen ID.</p>';
    }
  }
  query.oninput=suggest;
  query.onfocus=suggest;
  query.onkeydown=e=>{
    if(e.key==='Escape')return close();
    if(results.hidden||!options.length)return;
    if(e.key==='Enter'){e.preventDefault();pick(Math.max(index,0))}
    if(['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      focus((index+(e.key==='ArrowDown'?1:index===-1?0:-1)+options.length)%options.length);
    }
  };
  results.onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.result)};
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.uk-search'))close()});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.uk-search'))close()});
}
function setupEnquiry(campaign) {
  let plan=campaign;
  const dialog=el('dialog'),form=dialog.querySelector('form');
  const fileForPlan=()=>new File([csv(plan)],'MadeReal-'+plan.selected.size+'-screens.csv',{type:'text/csv;charset=utf-8'});
  el('csv').onclick=()=>{
    plan=campaign;
    const data=fileForPlan(),a=document.createElement('a');
    a.href=URL.createObjectURL(data);
    a.download=data.name;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  el('close').onclick=()=>dialog.close();
  el('enquire').onclick=()=>show(campaign);
  function show(selection) {
    plan=selection;
    form.hidden=false;
    el('recap').textContent=`${num(plan.selected.size)} ${plan.selected.size===1?'screen':'screens'} · ${plan.weeks} weeks · ${plan.schedule} · £${num(plan.total)} estimated`;
    form.elements.start.min=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/London'});
    el('reply').textContent='';
    if(plan.selected.size===1)el('recap').textContent+=' · '+plan.selected.values().next().value.address;
    dialog.showModal();
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    const submit=form.querySelector('[type=submit]');
    if(submit.disabled||!plan.selected.size)return;
    const data=new FormData(form);
    const attachment=fileForPlan();
    data.set('campaign',el('recap').textContent);
    data.set('screens',attachment,attachment.name);
    data.set('form-name','Billboard Campaign');
    submit.disabled=true;
    el('reply').textContent='Sending your list…';
    try {
      if(attachment.size>7500000) throw Error('File size');
      const response=await fetch('/',{method:'POST',body:data,signal:AbortSignal.timeout(30000)});
      if(!response.ok)throw Error('Enquiry');
      form.reset();
      form.hidden=true;
      el('reply').textContent='Thanks. Your enquiry has been received. Dom will check the screens and get back to you.';
    }catch {
      el('reply').innerHTML='We couldn’t confirm delivery. Download your CSV and email it to <a href="mailto:maderealdesign@gmail.com">maderealdesign@gmail.com</a>.';
    }finally {submit.disabled=false}
  };
  return show;
}
