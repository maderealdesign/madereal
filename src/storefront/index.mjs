import {routeProjects} from './route.mjs';
import fs from 'node:fs';
import {layout, site} from '../components.mjs';
import {colneOffer} from './colne-offer.mjs';
import {seoContent, plans} from './plans.mjs';

const partial = name => fs.readFileSync(new URL(name, import.meta.url), 'utf8');
const head = `
  <link rel="icon" href="/assets/home/favicon.svg" type="image/svg+xml">
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/dm-sans-latin-400-700.woff2" crossorigin>
  <link rel="stylesheet" href="/assets/home/style.css?v=projects-7">
  <script defer src="/assets/home/navigation.js"></script>`;
const header = `<header>
  <a class="mark" href="#top" aria-label="MadeReal home"><img width="44" height="44" alt="" src="/assets/home/favicon.svg">madereal</a>
  <a class="button demo" href="#preview">Free preview</a>
  <details class="menu">
    <summary aria-label="Menu"><span>Menu</span><i></i></summary>
    <nav aria-label="Main">
      <a href="#website">£197 websites <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>
      <a href="#work">Our work <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>
      <a href="/local-seo/">Local SEO plans <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>
      <a href="/menus/">Online menus <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>
      <a href="/ai/">Made Real AI <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>
      <a href="#about">About Dom <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>
      <a href="#preview">Free preview <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>
      <a href="https://wa.me/message/6KIH4X5JNMV7F1">WhatsApp Dom <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M3 4h18v13H10l-5 4v-4H3ZM7 9h10M7 12h6"/></svg></a>
    </nav>
  </details>
</header>`;
const footer = `<div class="footer-scene">
<div id="preview"></div>
<footer>
  <div class="footer-grid">
    <div>
      <a class="mark" href="#top"><img width="44" height="44" src="/assets/home/favicon.svg" alt="">madereal</a>
      <p>Websites for local businesses.</p>
      <div class="social"><a aria-label="WhatsApp Dom" href="https://wa.me/message/6KIH4X5JNMV7F1"><svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M3 4h18v13H10l-5 4v-4H3ZM7 9h10M7 12h6"/></svg></a><a aria-label="Email Dom" href="mailto:maderealdesign@gmail.com"><svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M2 5h20v14H2zM2 5l10 8L22 5"/></svg></a><a aria-label="MadeReal on Google Maps" href="https://www.google.com/maps/search/MadeReal+Design+Colne+Lancashire/"><svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z"/></svg></a></div>
    </div>
    <div><p class="label">Explore</p>
      <a href="#website">£197 websites</a>
      <a href="/local-seo/">Local SEO from £19</a>
      <a href="/menus/">MadeReal Menus</a>
      <a href="/ai/">Made Real AI</a>
      <a href="/work/">Our work</a>
    </div>
    <div><p class="label">Contact</p>
      <p>9 Market Street, Colne<br>Lancashire, BB8 0HY</p>
      <a href="https://wa.me/message/6KIH4X5JNMV7F1">Message me on WhatsApp</a>
      <a href="mailto:maderealdesign@gmail.com">maderealdesign@gmail.com</a>
    </div>
  </div>
  <div class="footer-request">
    <p>Get your free homepage preview.</p>
    <a class="button green" href="#preview">Start my preview <span aria-hidden="true">→</span></a>
    <noscript><p><a href="https://wa.me/message/6KIH4X5JNMV7F1">Message Dom on WhatsApp to get started</a></p></noscript>
  </div>
  <div class="legal"><span>© 2026 MadeReal</span><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="#top">Back to top ↑</a></div>
</footer>
</div>`;
const service = name => ({'@type':'Service', name, provider:{'@id':site.url+'/#organization'}});

export function homePage() {
  const homeFooter = footer
    .replace('Get your free homepage preview.', 'See what your website could look like.')
    .replace('Start my preview', 'Get my free preview')
    .replace('Local SEO from £19</a>', 'Local SEO from £19 a month</a>');
  return layout({
    path: '/',
    title: '£197 websites for local businesses | MadeReal, Colne',
    description: 'Get a free homepage preview. Pay £197 once for your website if you go ahead. No subscription required. Optional local SEO from £19 a month.',
    socialImage: '/assets/og-197-one-off-v1.jpg',
    socialImageAlt: 'MadeReal: a business website for £197 with a free homepage preview.',
    customHead: `<link rel="preload" href="/assets/home/colne.webp" as="image" fetchpriority="high">` + head + `
      <link rel="stylesheet" href="/assets/home/request.css">
      <script defer src="/assets/home/request.js"></script>
      <link rel="stylesheet" href="/assets/home/fan.css?v=1">
      <script defer src="/assets/home/motion.js?v=offer1"></script>
      <script defer src="/assets/home/fan.js?v=1"></script>
      <link rel="stylesheet" href="/assets/home/near/near.css?v=route1">
      <script type="module" src="/assets/home/near/load.js?v=route1"></script>
      <link rel="stylesheet" href="/assets/home/offer.css?v=1">
      <link rel="stylesheet" href="/assets/home/gallery/gallery.css?v=drive2">
      <script type="module" src="/assets/home/gallery/gallery.js?v=drive2"></script>`,
    schema: [{...service('Local business website'), offers: {
      '@type': 'Offer', price: site.oneOffPrice, priceCurrency: site.currency, url: site.url+'/'
    }}],
    body: header + partial('home.html').replace('<!-- route-projects -->',routeProjects()) + homeFooter + partial('preview-request.html')
  });
}

export function localSeoPage() {
  const path = '/local-seo/';
  const homeLinks = html => html.replaceAll('href="#top"', 'href="/"').replaceAll('href="#', 'href="/#');
  return layout({
    path,
    title: 'Local SEO plans from £19 a month | MadeReal',
    description: 'Help local customers find you and get in touch. Compare monthly website, Google Business Profile and Maps checks, improvements and reports from £19.',
    breadcrumbs: [{name:'Local SEO',url:path}],
    customHead: head + `
      <link rel="stylesheet" href="/assets/home/plans.css">
      <meta property="og:image" content="${site.url}/assets/home/colne.webp">
      <meta name="twitter:card" content="summary_large_image">`,
    schema: [{...service('Local SEO'), offers: plans.map(({name, price, id}) => ({
      '@type':'Offer', name, url:site.url+path+'#'+id,
      priceSpecification:{'@type':'UnitPriceSpecification', price, priceCurrency:site.currency, unitText:'month'}
    }))}],
    body: homeLinks(header).replace('href="/#preview">Free preview', 'href="#plans">See plans')
      + seoContent()
      + homeLinks(footer).replace('<div id="preview"></div>','').replace('href="/">Back to top', 'href="#top">Back to top')
  });
}

export function aiPage() {
  const path = '/ai/';
  const homeLinks = html => html.replaceAll('href="#top"', 'href="/"').replaceAll('href="#', 'href="/#');
  return layout({
    path,
    title: 'Made Real AI | WhatsApp business assistant, coming soon',
    description: 'A new WhatsApp-based AI assistant for UK small businesses. Explore planned email, Google review, website, invoice and social media tools, and register interest with Dom.',
    breadcrumbs: [{name:'Made Real AI',url:path}],
    customHead: head + '<link rel="stylesheet" href="/assets/home/ai.css?v=1"><link rel="stylesheet" href="/assets/home/ai-motion.css?v=8"><link rel="stylesheet" href="/assets/home/ai-studio.css?v=1"><script defer src="/assets/home/ai-motion.js?v=9"></script>',
    body: homeLinks(header).replace('href="/#preview">Free preview', `href="${site.whatsappLink}">WhatsApp Dom`)
      + partial('ai.html')
      + homeLinks(footer).replace('<div id="preview"></div>','').replace('href="/">Back to top','href="#top">Back to top')
  });
}

export function billboardPage() {
  const path = '/billboards/';
  const homeLinks = html => html.replaceAll('href="#top"', 'href="/"').replaceAll('href="#', 'href="/#');
  return layout({
    path,
    title: 'Digital Billboard Advertising in Colne from £300 | MadeReal',
    description: 'Advertise on Skipton Road in Colne from £300 for two weeks. See the A56 billboard in Street View, choose your frequency or plan a wider UK campaign.',
    breadcrumbs: [{name:'Billboard advertising',url:path}],
    customHead: head + '<link rel="stylesheet" href="/assets/home/billboard/billboard.css?v=4"><link rel="stylesheet" href="/assets/home/billboard/planner.css?v=3"><link rel="stylesheet" href="/assets/home/billboard/finder.css?v=3"><script defer src="/assets/home/billboard/billboard.js?v=4"></script><script type="module" src="/assets/home/billboard/planner.js?v=3"></script>',
    body: homeLinks(header).replace('href="/#preview">Free preview', 'href="https://wa.me/message/6KIH4X5JNMV7F1">WhatsApp Dom')
      + partial('billboards.html')
        .replace('<!-- Colne offer -->', colneOffer(site.whatsappLink))
        .replace('<!-- UK planner -->', partial('planner.html'))
      + homeLinks(footer).replace('<div id="preview"></div>','').replace('href="/">Back to top','href="#top">Back to top')
        .replace('Websites for local businesses.','Design and advertising for local businesses.')
        .replace('Get your free homepage preview.','Ask about billboard availability.')
        .replace('href="/#preview">Start my preview','href="https://wa.me/message/6KIH4X5JNMV7F1">WhatsApp Dom')
  });
}
