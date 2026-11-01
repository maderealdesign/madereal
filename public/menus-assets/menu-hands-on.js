(() => {
 'use strict';
 // These examples stay in the page. They never read or write a real venue.
 document.querySelectorAll('[data-mh-filter-demo]').forEach(demo=>{
  if(demo.dataset.mhReady)return;
  demo.dataset.mhReady='true';
  const buttons=[...demo.querySelectorAll('[data-mh-filter]')];
  const dishes=[...demo.querySelectorAll('[data-mh-dish]')];
  const status=demo.querySelector('[data-mh-filter-status]');
  buttons.forEach(button=>button.addEventListener('click',()=>{
   const filter=button.dataset.mhFilter;
   buttons.forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
   let count=0;
   dishes.forEach(dish=>{
    const matches=filter==='all'||dish.dataset.mhTags.split(' ').includes(filter);
    dish.hidden=!matches;
    if(matches)count++;
   });
   status.textContent=`${count} ${filter==='all'?'example':button.textContent.toLowerCase()} ${count===1?'dish':'dishes'}`;
  }));
 });

 document.querySelectorAll('[data-mh-order-demo]').forEach(demo=>{
  if(demo.dataset.mhReady)return;
  demo.dataset.mhReady='true';
  const list=demo.querySelector('[data-mh-order-list]');
  const preview=demo.querySelector('[data-mh-guest-order]');
  const publish=demo.querySelector('[data-mh-order-publish]');
  const reset=demo.querySelector('[data-mh-order-reset]');
  const status=demo.querySelector('[data-mh-order-status]');
  const initial=[...list.children];
  const previews=new Map([...preview.children].map(row=>[row.dataset.mhPreviewCategory,row]));
  const keys=()=>[...list.children].map(row=>row.dataset.mhCategory);
  let published=keys();
  let drag=null;
  const update=()=>{
   [...list.children].forEach((row,index)=>{
    row.querySelector('[data-mh-move="up"]').disabled=index===0;
    row.querySelector('[data-mh-move="down"]').disabled=index===list.children.length-1;
   });
   publish.disabled=keys().join('|')===published.join('|');
  };
  const announce=row=>{
   const position=[...list.children].indexOf(row)+1;
   status.textContent=`${row.querySelector('strong').textContent} moved to position ${position} of ${list.children.length}. Publish when it’s right.`;
   update();
  };
  list.addEventListener('click',event=>{
   const button=event.target.closest('[data-mh-move]');
   if(!button||button.disabled)return;
   const row=button.closest('[data-mh-category]');
   if(button.dataset.mhMove==='up')list.insertBefore(row,row.previousElementSibling);
   else list.insertBefore(row.nextElementSibling,row);
   announce(row);
   // Keep a usable focus target if this move reaches the list boundary.
   if(button.disabled)row.querySelector(`[data-mh-move="${button.dataset.mhMove==='up'?'down':'up'}"]`).focus({preventScroll:true});
   else button.focus({preventScroll:true});
  });
  const finish=event=>{
   if(!drag||event.pointerId!==drag.id)return;
   const current=drag;drag=null;
   current.row.classList.remove('mh-dragging');
   if(event.type==='pointercancel')current.order.forEach(item=>list.append(item));
   if(current.handle.hasPointerCapture(event.pointerId))current.handle.releasePointerCapture(event.pointerId);
   if(current.changed&&event.type!=='pointercancel')announce(current.row);
   else update();
  };
  // A moved DOM node can lose pointer capture. Document listeners keep dragging
  // continuous across reorders rather than ending after its first movement.
  document.addEventListener('pointermove',event=>{
   if(!drag||event.pointerId!==drag.id)return;
   event.preventDefault();
   const {row,handle}=drag;
   const before=[...list.children].find(other=>other!==row&&event.clientY<other.getBoundingClientRect().top+other.getBoundingClientRect().height/2)||null;
   if(before===row.nextElementSibling)return;
   list.insertBefore(row,before);
   handle.setPointerCapture(event.pointerId);
   drag.changed=true;update();
  },{passive:false});
  document.addEventListener('pointerup',finish);
  document.addEventListener('pointercancel',finish);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&drag)finish({pointerId:drag.id,type:'pointercancel'})});
  window.addEventListener('blur',()=>{if(drag)finish({pointerId:drag.id,type:'pointercancel'})});
  initial.forEach(row=>{
   const handle=row.querySelector('[data-mh-drag]');
   handle.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0||drag)return;
    event.preventDefault();
    drag={row,handle,id:event.pointerId,order:[...list.children],changed:false};
    row.classList.add('mh-dragging');
    handle.setPointerCapture(event.pointerId);
   });
  });
  publish.addEventListener('click',()=>{
   published=keys();
   published.forEach(key=>preview.append(previews.get(key)));
   update();
   status.textContent='Order published. The example customer menu is up to date.';
  });
  reset.addEventListener('click',()=>{
   initial.forEach(row=>list.append(row));
   published=keys();published.forEach(key=>preview.append(previews.get(key)));
   update();status.textContent='Example reset. Try moving Specials to the top.';
  });
  update();
 });

 document.querySelectorAll('[data-mh-availability-demo]').forEach(demo=>{
  if(demo.dataset.mhReady)return;
  demo.dataset.mhReady='true';
  const available=demo.querySelector('[data-mh-availability]');
  const publish=demo.querySelector('[data-mh-availability-publish]');
  const cake=demo.querySelector('[data-mh-cake]');
  const status=demo.querySelector('[data-mh-availability-status]');
  let published=true;
  available.addEventListener('change',()=>{
   publish.disabled=available.checked===published;
   status.textContent=publish.disabled?'No unpublished change.':available.checked?'Ready to bring the cake back. Press Publish change.':'Cake marked sold out. Press Publish change.';
  });
  publish.addEventListener('click',()=>{
   published=available.checked;cake.hidden=!published;publish.disabled=true;
   status.textContent=published?'Published. The cake is back on the example menu.':'Published. The cake is hidden from the example menu.';
  });
 });
})();
