import fs from 'node:fs';
import {arrow,brand,esc,icon,site} from './components.mjs';
import {menuFunnel,menuWhatsApp} from './menu-funnel.mjs';
import {plainQuestions} from './menu-plain.mjs';
import {renderMenuOffer,menuTrialTerms} from './menu-offer.mjs';
import {menuHandsOn} from './menu-hands-on.mjs';
import {menuSupport} from './menu-support.mjs';

const additions=JSON.parse(fs.readFileSync(new URL('../content/portfolio-additions.json',import.meta.url),'utf8'));
const menus=additions.filter(p=>p.category.includes('online menu'));
menus.push({name:'Trawden Arms',asset:'menus-assets/assets/showcase/trawden',url:'https://trawden-arms.madereal.uk/',menuPreview:true});
const asset=p=>p.asset.startsWith('menus-assets/')?`/${p.asset}`:`/assets/${p.asset}`;
const phone=(src,cls='',alt='',eager=false)=>`<div class="me-phone ${cls}"><img src="${src}" width="390" height="844" alt="${esc(alt)}" loading="${eager?'eager':'lazy'}" decoding="async"${eager?' fetchpriority="high"':''}><span class="me-phone-island" aria-hidden="true"></span></div>`;
const qr='/menus-assets/assets/plain-v3/little-italy-qr.svg';
const questions=[['Is it completely free?','Yes, for the first month. '+menuTrialTerms],['What happens when the free month ends?','When you log in after your trial ends, the editor asks you to subscribe to continue. It is £19/month per venue. Nothing is charged unless you choose to subscribe, and customers can still view your public menu.'],plainQuestions[0],plainQuestions[2],plainQuestions[3],plainQuestions[4],['What is included?','Your individually designed menu website, initial menu setup, staff access, QR artwork and A4/PDF tools. You can add photos, organise different menus, hide sold-out dishes and see menu opens. These editing tools are free for the first month, then £19/month per venue if you subscribe. Physical printing and products are separate.'],plainQuestions[1],plainQuestions[5]];

export const menuHeader=`<header class="me-header"><div class="me-header-inner">${brand()}<nav aria-label="Menu service navigation"><a class="me-header-whatsapp" href="${menuWhatsApp}" target="_blank" rel="noopener noreferrer">${icon('chat')}<span>WhatsApp us</span></a><a class="me-login" href="https://manage.madereal.uk/">Log in ${arrow}</a><a class="me-pill me-header-upload" href="#send-menu">Upload your menu ${arrow}</a></nav></div></header>`;
export const menuFooter=`<footer class="me-footer"><div class="me-wrap">${brand()}<p>Independent web design.<br>Colne, Lancashire.</p><nav aria-label="Footer"><a href="/menus/browse/">Browse menus</a><a href="/work/">Our work</a><a href="/privacy/">Privacy</a><a href="https://manage.madereal.uk/">Staff login ${arrow}</a><a href="${menuWhatsApp}" target="_blank" rel="noopener noreferrer">WhatsApp ${arrow}</a></nav><small>© ${new Date().getFullYear()} MadeReal · ${esc(site.phone)}</small></div></footer>`;

export const menuEditorial=`<div class="menu-editorial">
 <section class="me-hero" data-me-stage>
  <div class="me-hero-copy"><p class="me-eyebrow">Online menus for cafés, pubs &amp; restaurants</p><h1>Your menu.<br>Made into<br><span>a website.</span></h1><p class="me-hero-lead">Found on Google. Designed for you. Updated by you.</p>${renderMenuOffer('menu-offer-hero')}<a class="me-pill me-pill-dark" href="#send-menu">Start my free month ${arrow}</a><p class="me-hero-price">Setup included · Your month starts when we create your menu.</p></div>
  <div class="me-hero-device me-hero-device-left" data-me-parallax="45" aria-hidden="true">${phone('/assets/portfolio-alma-inn-mobile.webp','', '',true)}</div>
  <div class="me-hero-device me-hero-device-right" data-me-parallax="-55" aria-hidden="true">${phone('/assets/hospitality/littleitaly-mobile.webp','', '',true)}</div>
 </section>

 <section id="how-it-works" class="me-discovery me-stage me-curve" data-menu-feature="discovery" data-me-stage>
  <div class="me-wrap me-split"><div class="me-copy"><p class="me-eyebrow">01 / Help customers find your menu</p><h2>Found<br>on Google.</h2><p>A menu website with dishes and prices Google can read and index. Help customers choose before they visit.</p></div><div class="me-search-object" data-me-parallax="30"><div class="me-query">Little Italy menu ${icon('search')}</div><a class="me-search-result" href="https://littleitaly.madereal.uk/" target="_blank" rel="noopener noreferrer"><span class="me-result-site"><img src="/menus-assets/assets/hero-menus/little-italy-logo.webp" width="45" height="45" loading="lazy" alt=""><span>Little Italy<small>littleitaly.madereal.uk</small></span></span><strong>Little Italy · Food &amp; drinks menu</strong><p>Browse starters, Italian favourites and drinks.<br>Our current dishes and prices, in one place.</p><span class="me-result-open">Open the real menu ${arrow}</span></a><p class="me-visual-note">Illustrative search result. Search positions vary.</p></div></div>
 </section>

 <section id="real-menus" class="me-branding me-stage me-curve" data-menu-feature="branding" data-me-stage>
  <div class="me-wrap"><div class="me-section-head"><div><p class="me-eyebrow">02 / Designed around your business</p><h2>Your brand.<br>Your menu.</h2></div><p>Your logo, colours and fonts.<br>Made for phones and computers.</p></div>
   <div class="me-gallery" data-menu-gallery><ul class="me-projects" data-menu-track aria-label="${menus.length} real MadeReal menu projects" tabindex="0">${menus.map((p,i)=>`<li data-menu-project><a href="${p.url}" target="_blank" rel="noopener noreferrer"><div class="me-project-art me-project-tone-${i%4}"><div class="me-laptop"><div class="me-laptop-screen"><img src="${asset(p)}-desktop.webp" width="1440" height="900" alt="${esc(p.name)} menu on a computer" loading="lazy" decoding="async"></div><span aria-hidden="true"></span></div>${phone(p.menuPreview?'/menus-assets/assets/menus/trawden-mobile.webp':`${asset(p)}-mobile.webp`,'me-project-phone',`${p.name} menu on a phone`)}</div><div class="me-project-caption"><h3>${esc(p.name)}${p.menuPreview?' <small>Preview</small>':''}</h3>${arrow}</div></a></li>`).join('')}</ul><div class="me-gallery-bottom"><p>Real menus. Swipe through. Tap to explore.</p><div class="me-gallery-controls"><button type="button" data-menu-prev aria-label="Previous menu examples" hidden>${arrow}</button><span>${menus.length} menus</span><button type="button" data-menu-next aria-label="Next menu examples" hidden>${arrow}</button></div></div></div>
  </div>
 </section>

 <section id="playground" class="me-edit me-stage me-curve" data-menu-feature="editing" data-me-stage>
  <div class="me-wrap me-split"><div class="me-copy"><p class="me-eyebrow">03 / Make changes yourself</p><h2>New price?<br>Change it.</h2><p>Edit prices, dishes and specials from your phone. Press Publish. Your online menu updates.</p><button class="me-motion" type="button" data-menu-pause aria-pressed="false" hidden>Pause motion</button></div>
   <div class="me-demo" data-menu-demo data-me-parallax="18"><div class="me-editor"><span class="me-ui-label">Your editor</span><strong>Soup of the day</strong><label class="me-price-control"><span aria-hidden="true">£</span><span class="sr-only">Sample soup price in pounds</span><input data-demo-price aria-label="Sample soup price in pounds" type="number" min="0" max="9999" step="0.01" value="8.50"></label><button class="me-pill me-publish" type="button" data-demo-publish>Publish ${arrow}</button></div><span class="me-demo-arrow" aria-hidden="true">${arrow}</span><div class="me-customer"><div class="me-customer-top"><span>YOUR CAFÉ</span><strong>Today’s<br>menu.</strong></div><div class="me-customer-dish"><span>Soup of the day<small>Freshly made. Warm bread.</small></span><strong>£<span data-demo-live>8.50</span></strong><i aria-hidden="true"></i></div><div class="me-customer-dish"><span>Cheese toastie<small>With our house chutney.</small></span><strong>£7.00</strong></div><small class="me-customer-label">Customer menu</small></div><p class="me-demo-status" data-demo-status>Change the price, then press Publish.</p><span class="me-demo-cursor" data-demo-cursor aria-hidden="true"><svg viewBox="0 0 30 36"><path d="M3 2v27l7-7 6 12 5-2-6-12h11Z" fill="#101710" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg><i></i></span><span class="me-visual-note me-demo-note">Interactive example. No real menu is changed.</span></div>
  </div>
 </section>

 ${menuHandsOn}

 <section id="printing" class="me-print me-stage" data-menu-feature="printing" data-me-stage>
  <div class="me-wrap"><div class="me-print-heading"><p class="me-eyebrow">07 / Use it online, at the table and in print</p><h2>One menu.<br>Everywhere.</h2><p>A website. A lasting QR code. Fresh printed menus.<br>Update once. No repeat menu design fees.</p></div><figure><div class="me-table-art" data-me-parallax="15"><picture><source media="(max-width:700px)" srcset="/menus-assets/assets/plain-v3/table-small.webp"><img src="/menus-assets/assets/plain-v3/table.webp" width="1200" height="900" loading="lazy" decoding="async" alt="Little Italy menu on a phone, printed A4 menu, QR table stand and beer mat in a restaurant."></picture><a class="me-table-qr" href="https://littleitaly.madereal.uk/" target="_blank" rel="noopener noreferrer" aria-label="Scan or open the Little Italy menu"><img src="${qr}" alt="QR code opening the Little Italy menu" width="100" height="100"></a><span class="me-mat-qr" aria-hidden="true"><img src="${qr}" alt="" width="100" height="100"></span></div><figcaption>Little Italy product mockup. QR artwork included; physical products and printing are separate.</figcaption></figure></div>
 </section>

 ${menuSupport}

 <section id="pricing" class="me-price-section me-stage me-curve" data-me-stage><div class="me-wrap">${renderMenuOffer('menu-offer-large')}<div class="me-price-copy"><h2>We set it up.<br>You’re in control.</h2><p>Your branded menu website, staff access,<br>QR artwork and A4/PDF tools. Setup included.</p><p>${menuTrialTerms}</p><a class="me-pill me-pill-dark" href="#send-menu">Start my free month ${arrow}</a></div></div></section>

 <section id="send-menu" class="me-upload me-stage" data-me-stage><div class="me-wrap me-split"><div class="me-copy"><p class="me-eyebrow">Let’s get your menu online</p><h2>Send a photo.<br>We’ll take it<br>from here.</h2><p>Upload your menu. Leave your email.<br>We’ll send your menu and welcome package.</p>${renderMenuOffer('menu-offer-compact')}</div>${menuFunnel}</div></section>

 <section class="me-faq me-wrap" id="questions"><h2>Good questions.</h2><div>${questions.map(([q,a])=>`<details><summary>${esc(q)}<span aria-hidden="true">+</span></summary><p>${esc(a)}</p></details>`).join('')}</div></section>
 <nav class="me-audiences me-wrap" aria-label="Menu service guides"><a href="/menus/browse/">Browse local menus ${arrow}</a><a href="/menus/cafes/">Menus for cafés ${arrow}</a><a href="/menus/pubs/">Menus for pubs &amp; restaurants ${arrow}</a><a href="/menus/sandwich-shops/">Menus for sandwich shops ${arrow}</a></nav>
</div>`;
