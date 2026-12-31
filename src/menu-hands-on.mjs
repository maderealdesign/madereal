import {esc} from './components.mjs';

const arrow=direction=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"${direction==='down'?' transform="rotate(180 12 12)"':''}/></svg>`;
const grip='<svg viewBox="0 0 16 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="7" r="1.4"/><circle cx="11" cy="7" r="1.4"/><circle cx="5" cy="12" r="1.4"/><circle cx="11" cy="12" r="1.4"/><circle cx="5" cy="17" r="1.4"/><circle cx="11" cy="17" r="1.4"/></svg>';
const dishes=[
 {name:'Tomato & basil soup',price:'6.50',tags:['vegetarian','vegan','gluten-free'],labels:'V · VE · GF'},
 {name:'Halloumi flatbread',price:'8.50',tags:['vegetarian'],labels:'V'},
 {name:'Roast chicken salad',price:'10.50',tags:['gluten-free'],labels:'GF'},
 {name:'The house burger',price:'12.50',tags:[],labels:''}
];
const categories=[
 {key:'starters',name:'Starters',dish:'Tomato & basil soup',price:'6.50'},
 {key:'mains',name:'Mains',dish:'The house burger',price:'12.50'},
 {key:'specials',name:'Specials',dish:'Roasted vegetable bowl',price:'9.50'}
];

export const menuHandsOn=`
<section id="mh-dietary" class="me-stage mh-section mh-dietary" data-me-stage data-menu-feature="dietary">
 <div class="me-wrap me-split">
  <div class="me-copy mh-copy"><h2>“What’s<br>vegan?”</h2><p>Guests can filter by the tags you add.</p></div>
  <div class="mh-filter-demo" data-mh-filter-demo>
   <div class="mh-menu-sheet"><p class="mh-label">Your customer menu · Example</p><h3>Something<br>for you.</h3>
    <div class="mh-filters" role="group" aria-label="Filter example dishes">${[['all','All'],['vegetarian','Vegetarian'],['vegan','Vegan'],['gluten-free','Gluten-free']].map(([key,label])=>`<button type="button" data-mh-filter="${key}" aria-pressed="${key==='all'}" aria-controls="mh-example-dishes">${label}</button>`).join('')}</div>
    <ul id="mh-example-dishes" class="mh-dishes">${dishes.map(d=>`<li data-mh-dish data-mh-tags="${d.tags.join(' ')}"><span><strong>${esc(d.name)}</strong>${d.labels?`<small aria-label="Example dietary tags">${d.labels}</small>`:''}</span><span class="mh-price">£${d.price}</span></li>`).join('')}</ul>
    <p class="mh-status" data-mh-filter-status role="status" aria-live="polite" aria-atomic="true">4 example dishes</p>
   </div>
   <p class="mh-footnote">Fictional dishes. Please speak to the team about allergies before ordering.</p>
  </div>
 </div>
</section>

<section id="mh-categories" class="me-stage mh-section mh-categories" data-me-stage data-menu-feature="categories">
 <div class="me-wrap me-split">
  <div class="me-copy mh-copy"><h2>“Can specials come first?”</h2><p>Move Specials to the top, then publish.</p></div>
  <div class="mh-order-demo" data-mh-order-demo>
   <div class="mh-order-workspace">
    <div class="mh-order-editor"><p class="mh-label">Your editor</p><ol class="mh-category-list" data-mh-order-list aria-label="Example category order">${categories.map(c=>`<li class="mh-category" data-mh-category="${c.key}"><span class="mh-grip" data-mh-drag aria-hidden="true">${grip}</span><strong>${c.name}</strong><span class="mh-move-controls"><button type="button" data-mh-move="up" aria-label="Move ${c.name} up">${arrow('up')}</button><button type="button" data-mh-move="down" aria-label="Move ${c.name} down">${arrow('down')}</button></span></li>`).join('')}</ol><p id="mh-order-help" class="mh-help">Drag the dots or use the arrows.</p><div class="mh-demo-actions"><button type="button" class="mh-publish" data-mh-order-publish disabled>Publish order</button><button type="button" class="mh-reset" data-mh-order-reset>Reset</button></div></div>
    <div class="mh-guest"><p class="mh-label">Customer menu</p><h3>Today’s<br>good food.</h3><div data-mh-guest-order>${categories.map(c=>`<section class="mh-preview-category" data-mh-preview-category="${c.key}"><h4>${c.name}</h4><p><span>${c.dish}</span><strong>£${c.price}</strong></p></section>`).join('')}</div></div>
   </div>
   <p class="mh-status" data-mh-order-status role="status" aria-live="polite" aria-atomic="true">An example only. Your real menu stays unchanged.</p>
  </div>
 </div>
</section>

<section id="mh-availability" class="me-stage mh-section mh-availability" data-me-stage data-menu-feature="availability">
 <div class="me-wrap me-split">
  <div class="me-copy mh-copy"><h2>“What if we sell out?”</h2><p>Hide a dish and bring it back later.</p></div>
  <div class="mh-availability-demo" data-mh-availability-demo>
   <div class="mh-availability-editor"><p class="mh-label">Your editor · Example</p><h3>Lemon drizzle cake <span>£4.50</span></h3><label class="mh-switch-row" for="mh-cake-available"><span>Available today</span><span class="mh-switch"><input id="mh-cake-available" data-mh-availability type="checkbox" role="switch" checked aria-label="Show Lemon drizzle cake on the example menu"><span aria-hidden="true"></span></span></label><button type="button" class="mh-publish" data-mh-availability-publish disabled>Publish change</button></div>
   <div class="mh-availability-guest"><p class="mh-label">Customer menu</p><h3>A little<br>something sweet.</h3><ul class="mh-dishes"><li><span><strong>Chocolate brownie</strong></span><span class="mh-price">£4.00</span></li><li data-mh-cake><span><strong>Lemon drizzle cake</strong></span><span class="mh-price">£4.50</span></li></ul></div>
   <p class="mh-status" data-mh-availability-status role="status" aria-live="polite" aria-atomic="true">Try the switch, then publish. This is a fictional menu.</p>
  </div>
 </div>
</section>`;
