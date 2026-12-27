import {miles,edgeOf} from './campaign.js';

export function createMap({el,plan,places,land,board,esc,num,row,onViewport,onArea}) {
  const L=window.L;
  const root=el('map');
  const map=L.map(root,{minZoom:4.5,maxZoom:19,zoomSnap:.25,zoomDelta:1,zoomControl:false,scrollWheelZoom:true,
    zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false,maxBounds:[[44,-19],[67,10]],maxBoundsViscosity:1});
  map.attributionControl.setPrefix(false);
  // Centre the chosen site in the unobscured part of the map, including when
  // the floating list is docked on the right. Mobile stacks the list below.
  const side=el('app').querySelector('.uk-side');
  function inset() {
    const panel=side.getBoundingClientRect(),scene=root.getBoundingClientRect();
    return Math.round(panel.left>scene.left+100 ? Math.max(0,scene.right-panel.left+15):0);
  }
  function centre(point,zoom) {
    const origin=map.project(L.latLng(point),zoom).add([inset()/2,0]);
    map.setView(map.unproject(origin,zoom),zoom,{animate:false});
  }
  const overview=L.geoJSON(land,{interactive:false,style:f=>({stroke:true,weight:1.2,color:'#bbcdc5',
    fillColor:f.id==='826'?'#fffefa':'#e4e3df',fillOpacity:1})});
  const roads=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxNativeZoom:19,maxZoom:19,noWrap:true,keepBuffer:2,
    attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  });
  let failed=false;
  roads.on('tileerror',()=>{
    if(!failed)notify('Street tiles unavailable. The screen list still works.');
    failed=true;
  });
  const labels=L.layerGroup();
  const markers=L.layerGroup().addTo(map);
  const areaLayers=L.layerGroup().addTo(map);
  const pinPane=map.createPane('pins');
  pinPane.style.zIndex=620;
  let tree,groups=[],active=null,nextId=0,dropping=false,tipTimer,lastZoom=0;
  let popup=null, shown=[];
  function notify(message) {
    clearTimeout(tipTimer);
    el('tip').hidden=false;
    el('tip').textContent=message;
    tipTimer=setTimeout(()=>el('tip').hidden=true,3500);
  }
  function icon(cls,html,w,h=w,anchor=[w/2,h/2]) {
    return L.divIcon({className:cls,html,iconSize:[w,h],iconAnchor:anchor});
  }
  function pin(point,options) {
    return L.marker(point,{keyboard:true,autoPanOnFocus:false,riseOnHover:true,...options});
  }
  function drawLand() {
    if(map.getZoom()<7) {
      roads.remove();
      if(!map.hasLayer(overview)){
        overview.addTo(map).bringToBack();
        labels.addTo(map);
        map.attributionControl.addAttribution('Natural Earth');
      }
    } else {
      overview.remove();labels.remove();
      if(!map.hasLayer(roads)){
        map.attributionControl.removeAttribution('Natural Earth');
        roads.addTo(map);
      }
    }
  }
  function drawNames() {
    labels.clearLayers();
    if(map.getZoom()>=7)return;
    const occupied=groups.map(g=>map.latLngToContainerPoint(g.marker.getLatLng()));
    const names=[['London',51.51,-.12,1],['Birmingham',52.48,-1.9,1],['Manchester',53.48,-2.24,-1],
      ['Belfast',54.6,-5.93,-1],['Edinburgh',55.95,-3.19,1],['Cardiff',51.48,-3.18,-1],
      ['Aberdeen',57.15,-2.09,1],['Newcastle',54.97,-1.62,1],['Glasgow',55.86,-4.25,-1],['Plymouth',50.38,-4.14,-1],
      ['Norwich',52.63,1.3,1],['Leeds',53.8,-1.55,1],['Inverness',57.48,-4.22,-1]];
    const size=map.getSize();
    for (const [name,lat,lng,side] of names) {
      const pt=map.latLngToContainerPoint([lat,lng]);
      let pos;
      for(const distance of [28,41,54,67,80]) {
        const x=pt.x+side*(distance+name.length*3.35);
        const margin=name.length*3.35+6;
        if(x<margin || x>size.x-margin || pt.y<65 || pt.y>size.y-18 ||
           (x>size.x-margin-55 && pt.y<175))continue;
        if(occupied.every(p=>Math.abs(p.x-x)>name.length*3.35+23 || Math.abs(p.y-pt.y)>23)) {
          pos=L.point(x,pt.y);break;
        }
      }
      if(!pos)continue;
      occupied.push(pos);
      const x=pos.x-pt.x;
      const dash=Math.abs(x)-name.length*3.35-17;
      const str=`<span style="text-align:${side===1?'left':'right'}">${name}</span><i style="width:${dash}px;${side===1?'right':'left'}:calc(100% + 3px)"></i>`;
      pin([lat,lng],{interactive:false,keyboard:false,icon:icon('uk-city',str,99,18,[side===1?-x+name.length*3.35:99-x-name.length*3.35,9])}).addTo(labels);
    }
  }
  function index() {
    tree=new window.Supercluster({maxZoom:19,radius:76,extent:512}).load(plan.matching.map(s=>({
      type:'Feature',properties:{s},geometry:{type:'Point',coordinates:[s.lng,s.lat]}
    })));
  }
  function refreshMarkers() {
    for(const {node,items} of groups) {
      let n=0;
      for(const item of items) if(plan.selected.has(item))n++;
      node.classList.toggle('is-selected',n>0);
      node.classList.toggle('is-partial',n>0 && n<items.length);
      const title=items.length===1?`${items[0].format} · ${items[0].address} · ${items[0].id}`:`${num(items.length)} screens`;
      node.title=title+(n?` · ${num(n)} selected`:'');
      node.setAttribute('aria-label',node.title);
    }
  }
  function details(items) {
    return `<div class="uk-details">${items.length>1?`<b>${items.length} screens here</b>`:''}${items.map(s=>{
      const extra=[s.environment,s.check?`Map and owner positions differ by ${s.check} m.`:'',
        s.sharedOwner?'Multiple providers list this point. Check the screen ID with Dom.':'',
        s.source?`<a href="${esc(s.source)}" target="_blank" rel="noopener">Owner listing ↗</a>`:''].filter(Boolean);
      return row(s)+(extra.length?`<p>${extra.join(' · ')}</p>`:'');
    }).join('')}</div>`;
  }
  function open(items,point) {
    map.closePopup();
    shown=items;
    const small=map.getSize().x<480;
    popup=L.popup({minWidth:Math.min(255,map.getSize().x-60),maxWidth:Math.min(312,map.getSize().x-42),
      autoPanPaddingTopLeft:[8,63],autoPanPaddingBottomRight:[8+inset(),active?108:23],
      offset:[0,-14],className:'uk-popup',closeOnClick:false});
    popup.setLatLng(point).setContent(details(items)).openOn(map);
    const content=popup.getElement().querySelector('.uk-details');
    content.style.maxHeight=Math.max(127,map.getSize().y-(active?240:156))+'px';
    if(small)content.classList.add('uk-narrow');
    popup.update();
  }
  map.on('popupclose',()=>{popup=null;shown=[]});
  function drawMarkers() {
    markers.clearLayers();
    groups=[];
    const bounds=map.getBounds().pad(.12);
    const z=Math.min(19,Math.floor(map.getZoom()));
    const features=tree.getClusters([bounds.getWest(),bounds.getSouth(),bounds.getEast(),bounds.getNorth()],z);
    for(const f of features) {
      const [lng,lat]=f.geometry.coordinates;
      const cluster=f.properties.cluster;
      const items=cluster?tree.getLeaves(f.id,Infinity).map(x=>x.properties.s):[f.properties.s];
      const size=items.length>=1000?52:items.length>=100?44:items.length>=10?37:33;
      const badge=cluster?icon('uk-group',`<span>${num(items.length)}</span>`,size):
        icon('uk-marker',board(items[0].format),32,42,[16,41]);
      const marker=pin([lat,lng],{icon:badge});
      marker.on('click',e=>{
        if(dropping)return add(cluster&&e.originalEvent?.clientX?map.mouseEventToLatLng(e.originalEvent):{lat,lng});
        if(cluster && z<19 && !items.every(s=>s.lat===items[0].lat&&s.lng===items[0].lng)) {
          map.closePopup();
          centre([lat,lng],Math.min(19,Math.max(z+2,tree.getClusterExpansionZoom(f.id))));
        } else open(items,[lat,lng]);
      });
      marker.addTo(markers);
      groups.push({marker,node:marker.getElement(),items});
    }
    refreshMarkers();
    drawNames();
  }
  function refreshView() {
    drawLand();
    drawMarkers();
    const size=map.getSize();
    const view=L.latLngBounds(map.containerPointToLatLng([0,0]),map.containerPointToLatLng([size.x-inset(),size.y]));
    onViewport(view,map.getZoom()<=lastZoom+.01 && view.contains([[50.1,-6.67],[57.69,1.75]]));
    el('in').disabled=map.getZoom()>=19;
    el('out').disabled=map.getZoom()<=map.getMinZoom();
  }
  function uk() {
    map.closePopup();
    const bounds=L.latLngBounds([[49.8,-8.45],[58.9,2.15]]);
    const zoom=map.getBoundsZoom(bounds,false,[35+inset(),80]);
    lastZoom=zoom;
    centre([54.65,-3.18],zoom);
  }
  index();
  uk();
  map.on('moveend',refreshView);
  refreshView();
  el('reset').onclick=uk;
  function zoomBy(delta){
    const size=map.getSize();
    const point=map.containerPointToLatLng([(size.x-inset())/2,size.y/2]);
    centre(point,Math.min(map.getMaxZoom(),Math.max(map.getMinZoom(),map.getZoom()+delta)));
  }
  el('in').onclick=()=>zoomBy(1);
  el('out').onclick=()=>zoomBy(-1);
  el('colne').onclick=()=>{
    map.closePopup();
    map.fitBounds([[53.846,-2.199],[53.863,-2.159]],{paddingTopLeft:[36,54],paddingBottomRight:[36+inset(),54],maxZoom:15,animate:false});
    if(dropping) add({lat:53.85713,lng:-2.16851});
  };
  function scrollToMap() {
    el('planner').scrollTop=0;
  }
  function show(s) {
    stopDrop();
    centre(s,17);
    open([s],s);
    scrollToMap();
  }
  function find(s) {
    map.closePopup();
    if(s.name==='Colne' && Math.abs(s.lat-53.857)<.02)el('colne').click();
    else centre(s,s.postcode?15:12);
    scrollToMap();
  }
  const panel=el('app').querySelector('.uk-area');
  function stopDrop() {
    dropping=false;root.classList.remove('is-dropping');
    el('drop').setAttribute('aria-pressed','false');
    el('drop').querySelector('span').textContent=plan.areas.length?'Add pin':'Drop a pin';
    el('tip').hidden=true;
  }
  el('drop').onclick=e=>{
    if(dropping)return stopDrop();
    map.closePopup();
    if(e.detail===0){add(map.containerPointToLatLng([(map.getSize().x-inset())/2,map.getSize().y/2]));return}
    dropping=true;
    el('drop').setAttribute('aria-pressed','true');
    el('drop').querySelector('span').textContent='Cancel';
    root.classList.add('is-dropping');
    notify('Tap the map or search for a place to add your pin.');
  };
  map.on('click',e=>{
    if(popup)return map.closePopup();
    add(e.latlng);
  });
  function areaInfo() {
    panel.hidden=!active;
    if(!active)return;
    const list=el('areas');
    for(const a of plan.areas) {
      const text=`${a.id}. ${a.name} · ${num(a.hits)}`;
      let option=[...list.options].find(o=>o.value===String(a.id));
      if(!option){option=new Option(text,a.id);list.add(option)}
      if(option.text!==text)option.text=text;
      a.circle.setStyle({weight:a===active?2.5:1.7,fillOpacity:a===active ? .18 : .1});
      a.handle.setOpacity(a===active?1:.78);
    }
    list.value=String(active.id);
    if(document.activeElement!==el('distance'))el('distance').value=active.radius;
    el('range').value=Math.round(Math.sqrt(active.radius/500)*1000);
    el('range').setAttribute('aria-valuetext',active.radius+' miles');
  }
  function areaName(a) {
    let name='Area '+a.id,min=25;
    for(const [place,lat,lng] of places) {
      if(Math.abs(lat-a.lat)>.4) continue;
      const d=miles(a,{lat,lng});
      if(d<min){name=place;min=d}
    }
    return name;
  }
  function choose(a,fit=false) {
    active=a;
    areaInfo();
    if(fit) {
      map.closePopup();
      const pad=Math.min(72,map.getSize().x*.17);
      map.fitBounds(a.circle.getBounds(),{paddingTopLeft:[pad,76],paddingBottomRight:[pad+inset(),122],maxZoom:17,animate:false});
    }
  }
  function recalc(reset=false) {
    plan.calculate();
    areaInfo();
    refreshMarkers();
    onArea(reset);
  }
  function setRadius(a,value,drag=false) {
    active=a;
    a.radius=Math.min(500,Math.max(.1,Math.round(value*10)/10));
    a.circle.setRadius(a.radius*1609.344);
    if(!drag)a.handle.setLatLng(edgeOf(a));
    recalc();
  }
  function ripple(area) {
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const center=map.latLngToContainerPoint(area);
    const wave=document.createElement('i');
    wave.className='uk-impact';
    const pane=map.getPane('overlayPane');
    const location=map.containerPointToLayerPoint(center);
    wave.style.left=location.x+'px';
    wave.style.top=location.y+'px';
    pane.append(wave);
    setTimeout(()=>wave.remove(),800);
    for(const {marker,node} of groups){
      const distance=center.distanceTo(map.latLngToContainerPoint(marker.getLatLng()));
      if(distance>104)continue;
      node.style.setProperty('--delay',Math.round(distance*4)+'ms');
      node.classList.add('uk-lit');
      setTimeout(()=>node.classList.remove('uk-lit'),1000);
    }
  }
  function add(point) {
    stopDrop();map.closePopup();
    const a={id:++nextId,lat:point.lat,lng:point.lng,radius:point.name || point.id ? 1 : (map.getZoom()>=15 ? .3 : map.getZoom()>=12 ? 1 : 5)};
    a.name=point.name||areaName(a);
    plan.areas.push(a);
    el('drop').querySelector('span').textContent='Add pin';
    a.circle=L.circle(a,{radius:a.radius*1609.344,color:'#536c15',fillColor:'#b0e635',interactive:false}).addTo(areaLayers);
    const opts={pane:'pins',draggable:true,autoPan:true};
    a.center=pin(a,{...opts,title:'Move area '+a.id,icon:icon('uk-pin',`<span>${a.id}</span>`,36,43,[18,43])}).addTo(areaLayers);
    a.handle=pin(edgeOf(a),{...opts,title:'Drag to resize area '+a.id,icon:icon('uk-handle','<span>↔</span>',38)}).addTo(areaLayers);
    active=a;
    const select=()=>{active=a;areaInfo();map.closePopup()};
    a.center.on('click dragstart',select).on('drag',()=>{
      const p=a.center.getLatLng();
      a.lat=p.lat;a.lng=p.lng;
      a.circle.setLatLng(p);a.handle.setLatLng(edgeOf(a));
      recalc();
    }).on('dragend',()=>{a.name=areaName(a);areaInfo();ripple(a)});
    a.handle.on('click dragstart',select).on('drag',()=>setRadius(a,miles(a,a.handle.getLatLng()),true))
      .on('dragend',()=>{a.handle.setLatLng(edgeOf(a));choose(a,true)});
    recalc(true);choose(a,true);ripple(a);
    scrollToMap();
  }
  el('range').oninput=e=>setRadius(active,500*(Number(e.target.value)/1000)**2);
  el('range').onchange=()=>choose(active,true);
  el('distance').onchange=e=>{
    if(!active)return;
    setRadius(active,Number(e.target.value)||active.radius);
    e.target.value=active.radius;
    choose(active,true);
  };
  el('distance').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
  el('areas').onchange=e=>choose(plan.areas.find(a=>a.id===+e.target.value),true);
  el('remove').onclick=()=>{
    for(const part of ['circle','center','handle'])areaLayers.removeLayer(active[part]);
    plan.areas.splice(plan.areas.indexOf(active),1);
    el('areas').remove(el('areas').selectedIndex);
    active=plan.areas.at(-1);
    if(active)choose(active,true);
    else plan.exclusions.clear();
    stopDrop();
    recalc(true);
    if(!active&&!plan.selected.size)el('browse').click();
  };
  function clear() {
    areaLayers.clearLayers();
    map.closePopup();
    nextId=0;active=null;el('areas').replaceChildren();
    panel.hidden=true;stopDrop();
    el('drop').querySelector('span').textContent='Drop a pin';
  }
  function update() {
    refreshMarkers();
    areaInfo();
    if(popup) {
      const container=popup.getElement().querySelector('.uk-details');
      for(const button of container.querySelectorAll('[data-toggle]')) {
        const s=shown.find(s=>s.id===button.dataset.toggle);
        const yes=plan.selected.has(s);
        button.textContent=yes?'✓':'+';
        button.setAttribute('aria-pressed',yes);
        button.setAttribute('aria-label',(yes?'Remove ':'Add ')+s.format+' '+s.id);
      }
    }
  }
  function filter() {
    map.closePopup();index();refreshView();areaInfo();
  }
  const dialog=el('planner');
  dialog.addEventListener('cancel',event=>{
    if(dropping){event.preventDefault();stopDrop()}
  });
  dialog.addEventListener('close',()=>{map.closePopup();stopDrop()});
  function resume(s) {
    map.invalidateSize({animate:false});
    if(s)centre(s,15);
    refreshView();
    update();
  }
  new ResizeObserver(()=>{if(dialog.open)map.invalidateSize({animate:false})}).observe(root);
  return {notify,filter,show,find,clear,update,add,resume,dropping:()=>dropping};
}
