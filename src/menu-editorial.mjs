import fs from 'node:fs';
import {menuPrintArt} from './menu-print-art.mjs';
import {previewHeader,arrow,brand,esc,icon,site} from './components.mjs';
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

const questions=[['Is it completely free?','Yes, for the first month. '+menuTrialTerms],['What happens when the free month ends?','When you log in after your trial ends, the editor asks you to subscribe to continue. It is £19/month per venue. Nothing is charged unless you choose to subscribe, and customers can still view your public menu.'],plainQuestions[0],plainQuestions[2],plainQuestions[3],plainQuestions[4],['What is included?','Your individually designed menu website, initial menu setup, staff access, QR artwork and A4/PDF tools. You can add photos, organise different menus, hide sold-out dishes and see menu opens. These editing tools are free for the first month, then £19/month per venue if you subscribe. Physical printing and products are separate.'],plainQuestions[1],plainQuestions[5]];

export const menuHeader=previewHeader({ctaLabel:'Upload menu',action:'#send-menu',items:[
 ['Staff login','https://manage.madereal.uk/'],['See real menus','#real-menus'],['Try the editor','#playground'],
 ['Pricing','#pricing'],['Questions','#questions'],['WhatsApp Dom',menuWhatsApp],['Browse local menus','/menus/browse/'],
 ['£197 websites','/#website'],['Our work','/work/'],['Made Real AI','/ai/'],['Free preview','/free-preview/'],['Contact','/contact/']
]});
export const menuFooter=`<footer class="me-footer"><div class="me-wrap">${brand()}<p>Independent web design.<br>Colne, Lancashire.</p><nav aria-label="Footer"><a href="/menus/browse/">Browse menus</a><a href="/work/">Our work</a><a href="/privacy/">Privacy</a><a href="https://manage.madereal.uk/">Staff login ${arrow}</a><a href="${menuWhatsApp}" target="_blank" rel="noopener noreferrer">WhatsApp ${arrow}</a></nav><small>© ${new Date().getFullYear()} MadeReal · ${esc(site.phone)}</small></div></footer>`;

// Reuse the studio hand shot as a device frame. The menu itself is an
// unmodified portfolio capture, clipped to the glass, not the AI conversation.
const menuInHand=`<svg class="ms-hand" viewBox="0 0 1024 851" role="img" aria-label="The Alma Inn’s food menu on a phone">
 <defs><clipPath id="menu-glass"><path d="M262 164 Q249 96 317 88 L622 48 Q683 40 698 104 L905 851 H414 Z"/></clipPath></defs>
 <image href="/assets/home/ai-examples/studio-hero.webp" width="1024" height="851"/>
 <g clip-path="url(#menu-glass)">
  <path fill="#003761" d="M235 35h680v816H235z"/>
  <g transform="matrix(1.234 -.157 .27 1.18 252 151)">
    <image class="ms-screen" href="/assets/portfolio-alma-inn-mobile.webp" width="390" height="844"/>
  </g>
  <rect x="406" y="89" width="142" height="40" rx="20" transform="rotate(-7 406 89)"/>
 </g>
</svg>`;
const intake=process.env.PREVIEW==='1'
 ? menuFunnel.replace('data-menu-photo-form>', 'data-menu-photo-form data-preview-only><p class="mf-note">Preview only. No menu will be sent.</p>')
 : menuFunnel;

export const menuEditorial=`<div class="menu-editorial ai-page">
 <section class="studio studio-hero" data-me-stage>
  <div class="studio-copy">
   <div class="studio-label"><span class="dot"></span>MADE REAL MENUS</div>
   <h1>Your menu.<br><em>Now online.</em></h1>
   <p>For cafés, pubs and restaurants.</p>
   <a class="studio-cta" href="#send-menu">Start my free month ${arrow}</a>
   <a class="ms-see" href="#real-menus">See real menus</a>
   ${renderMenuOffer('menu-offer-hero')}
  </div>
  ${menuInHand}
 </section>
 <div class="ms-intro me-wrap"><h2>One menu.<br><span>You’re in control.</span></h2>
  <div><p>Send us a photo. We’ll build your menu website. Then your team can make changes from any phone.</p>
   <button class="me-motion" type="button" data-menu-pause aria-pressed="false" hidden>Pause motion</button></div>
 </div>

 <section id="how-it-works" class="me-discovery me-stage" data-menu-feature="discovery" data-me-stage>
  <div class="me-wrap me-split"><div class="me-copy"><h2>“Can people find us on Google?”</h2><p>Google can read your dishes and prices.</p></div><div class="me-search-object" data-me-parallax="22"><div class="me-query">Little Italy menu ${icon('search')}</div><a class="me-search-result" href="https://littleitaly.madereal.uk/" target="_blank" rel="noopener noreferrer"><span class="me-result-site"><img src="/menus-assets/assets/hero-menus/little-italy-logo.webp" width="45" height="45" loading="lazy" alt=""><span>Little Italy<small>littleitaly.madereal.uk</small></span></span><strong>Little Italy · Food &amp; drinks menu</strong><p>Browse starters, Italian favourites and drinks.<br>Our current dishes and prices, in one place.</p><span class="me-result-open">Open the real menu ${arrow}</span></a><p class="me-visual-note">Illustrative search result. Search positions vary.</p></div></div>
 </section>

 <section id="real-menus" class="me-branding me-stage" data-menu-feature="branding" data-me-stage>
  <div class="me-wrap me-split"><div class="me-copy"><h2>“Will it feel<br>like us?”</h2><p>Your logo, colours and type, on every screen.</p></div>
   <div class="me-gallery" data-menu-gallery><ul class="me-projects" data-menu-track aria-label="${menus.length} real MadeReal menu projects" tabindex="0">${menus.map((p,i)=>`<li data-menu-project><a href="${p.url}" target="_blank" rel="noopener noreferrer"><div class="me-project-art me-project-tone-${i%4}"><div class="me-laptop"><div class="me-laptop-screen"><img src="${asset(p)}-desktop.webp" width="1440" height="900" alt="${esc(p.name)} menu on a computer" loading="lazy" decoding="async"></div><span aria-hidden="true"></span></div>${phone(p.menuPreview?'/menus-assets/assets/menus/trawden-mobile.webp':`${asset(p)}-mobile.webp`,'me-project-phone',`${p.name} menu on a phone`)}</div><div class="me-project-caption"><h3>${esc(p.name)}${p.menuPreview?' <small>Preview</small>':''}</h3>${arrow}</div></a></li>`).join('')}</ul><div class="me-gallery-bottom"><p>Real menus. Swipe through. Tap to explore.</p><div class="me-gallery-controls"><button type="button" data-menu-prev aria-label="Previous menu examples" hidden>${arrow}</button><span>${menus.length} menus</span><button type="button" data-menu-next aria-label="Next menu examples" hidden>${arrow}</button></div></div></div>
  </div>
 </section>

 <section id="playground" class="me-edit me-stage" data-menu-feature="editing" data-me-stage>
  <div class="me-wrap me-split"><div class="me-copy"><h2>“Can I change a price myself?”</h2><p>Edit the price, then press Publish.</p></div>
   <div class="me-demo" data-menu-demo data-me-parallax="18"><div class="me-editor"><span class="me-ui-label">Your editor</span><strong>Soup of the day</strong><label class="me-price-control"><span aria-hidden="true">£</span><span class="sr-only">Sample soup price in pounds</span><input data-demo-price aria-label="Sample soup price in pounds" type="number" min="0" max="9999" step="0.01" value="8.50"></label><button class="me-pill me-publish" type="button" data-demo-publish>Publish ${arrow}</button></div><span class="me-demo-arrow" aria-hidden="true">${arrow}</span><div class="me-customer"><div class="me-customer-top"><span>YOUR CAFÉ</span><strong>Today’s<br>menu.</strong></div><div class="me-customer-dish"><span>Soup of the day<small>Freshly made. Warm bread.</small></span><strong>£<span data-demo-live>8.50</span></strong><i aria-hidden="true"></i></div><div class="me-customer-dish"><span>Cheese toastie<small>With our house chutney.</small></span><strong>£7.00</strong></div><small class="me-customer-label">Customer menu</small></div><p class="me-demo-status" data-demo-status>Change the price, then press Publish.</p><span class="me-demo-cursor" data-demo-cursor aria-hidden="true"><svg viewBox="0 0 30 36"><path d="M3 2v27l7-7 6 12 5-2-6-12h11Z" fill="#101710" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg><i></i></span><span class="me-visual-note me-demo-note">Interactive example. No real menu is changed.</span></div>
  </div>
 </section>

 ${menuHandsOn}

 <section id="printing" class="ms-print me-stage" data-menu-feature="printing" data-me-stage>
  <div class="me-wrap me-split">
   <div class="me-copy"><h2>“What about the tables?”</h2><p>Keep the same QR code when prices change.</p>
    <small>QR artwork and A4 PDFs included. Physical products and printing cost extra.</small>
    <a class="ms-more" href="/menus-assets/assets/plain-v3/table.webp" target="_blank" rel="noopener">See the table mockup ${arrow}</a>
   </div>
   ${menuPrintArt}
  </div>
 </section>
 ${menuSupport}
 <section class="ms-steps" data-me-stage><div class="me-wrap"><h2>Three simple steps.</h2>
  <ol><li><h3>Send a photo.</h3><p>A clear photo or PDF of your menu is enough.</p></li>
  <li><h3>We set it up.</h3><p>We’ll email your link, staff login and QR artwork.</p></li>
  <li><h3>Share your menu.</h3><p>Put the QR code on tables or share the link online.</p></li></ol>
 </div></section>
 <section id="pricing" class="ms-pricing me-wrap me-split" data-me-stage>
  <div><h2>Try it for<br>a month.</h2><p>${menuTrialTerms}</p><a class="studio-cta" href="#send-menu">Start my free month ${arrow}</a></div>
  <div class="ms-rate"><span class="me-eyebrow">Per venue · Setup included</span>${renderMenuOffer('menu-offer-large')}<a class="me-pill me-pill-dark" href="https://manage.madereal.uk/">Staff login ${arrow}</a></div>
 </section>
 <section id="send-menu" class="me-upload me-stage" data-me-stage><div class="me-wrap me-split"><div class="me-copy"><h2>Send us<br>your menu.</h2><p>Attach a photo or PDF and tell us where to send your new menu link.</p></div>${intake}</div></section>

 <section class="me-faq me-wrap" id="questions"><h2>Good questions.</h2><div>${questions.map(([q,a])=>`<details name="menu-questions"><summary>${esc(q)}<span aria-hidden="true">+</span></summary><p>${esc(a)}</p></details>`).join('')}</div></section>
 <nav class="me-audiences me-wrap" aria-label="Menu service guides"><a href="/menus/browse/">Browse local menus ${arrow}</a><a href="/menus/cafes/">Menus for cafés ${arrow}</a><a href="/menus/pubs/">Menus for pubs &amp; restaurants ${arrow}</a><a href="/menus/sandwich-shops/">Menus for sandwich shops ${arrow}</a></nav>
</div>`;
