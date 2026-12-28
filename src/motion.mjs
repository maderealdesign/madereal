import { adverts } from '../scripts/motion.mjs';
import { esc } from './components.mjs';

const mark = '<img src="/assets/favicon.svg" width="31" height="31" alt="">madereal';
const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>';
const copy = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v13h2"/></svg>';
const down = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v18m-7-7 7 7 7-7"/></svg>';
const number = n => String(n).padStart(2,'0');
const preview = '<a class="pill" href="/free-preview/">Free preview '+arrow+'</a>';

function chapter(ad, scene, n, total) {
  const first=n===0;
  const url = `/assets/motion/${ad.id}/${scene.id}/`;
  const {story}=scene;
  const title = story ? `<div class="identity">
        <img src="${url}brand.webp" alt="${esc(story.brand)}" width="120" height="40">
        <div class="kicker"><span>${number(n+1)} / ${number(total)}</span> Website concept</div>
      </div>
      <h2>${esc(scene.headline[0])} <em>${esc(scene.headline[1])}</em></h2>` :
    `<div class="kicker"><span>${number(n+1)} / ${number(total)}</span> ${esc(scene.headline[0])}</div>
      <h2>${esc(scene.subject)}</h2>`;
  const explanation = story ? `<div class="story">
    ${story.cards.map(card=>`<div class="card" data-at="${card.frame}">
      <div class="role">${esc(card.label)}</div>
      <h3>${esc(card.title)}</h3>
      <p>${esc(card.body)}</p>
    </div>`).join('')}
    </div>${scene.theme==='sand'?`<small>${esc(scene.caption)}</small>`:''}` :
    `<p class="caption">${esc(scene.caption)}${scene.id==='thighrocks-35mm'?' <a href="#photo-credits">Photo credits</a>':''}</p>`;
  return `<section id="${ad.id}-${scene.id}" class="chapter ${scene.theme} ${story?'branded':'study'}" data-files="${url}" aria-label="${esc(story?.brand||scene.subject)}">
    <div class="screen">
      <div class="visual">
        <img class="poster" width="720" height="1280" src="${url}000.webp" alt="${esc(scene.alt)}" ${first?'fetchpriority="high"':'loading="lazy"'}>
        <canvas width="1" height="1" aria-hidden="true"></canvas>
      </div>
      <nav class="bar" aria-label="${esc(scene.subject)} links">
        <a class="brand" href="/" aria-label="MadeReal home">${mark}</a>
        <a class="jump" href="#stories">Stories ${down}</a>
        ${preview}
      </nav>
      <div class="title">${title}</div>
      <div class="controls">
        ${explanation}
        <div class="rail">
          <button type="button" class="advance"><span class="disc">${down}</span><span class="cue">Scroll to explore</span></button>
          <a class="copy" href="${url}prompt.txt" aria-label="Copy prompt for ${esc(scene.subject)}">${copy}<span>Copy prompt</span></a>
        </div>
        <div class="meter"><input type="range" min="0" max="80" value="0" aria-label="Scrub ${esc(scene.subject)}" data-beats="${esc(JSON.stringify(scene.beats))}"></div>
        <p class="result" role="status"></p>
      </div>
    </div>
  </section>`;
}

function advert(ad, index, all) {
  const previous=all.slice(0,index).reduce((count,a)=>count+a.scenes.length,0);
  const total=all.reduce((count,a)=>count+a.scenes.length,0);
  return `<article id="${ad.id}" aria-label="${esc(ad.name)}">
    ${ad.scenes.map((scene,n)=>chapter(ad,scene,previous+n,total)).join('')}
    <section class="afterword">
      <div><p class="eyebrow">MadeReal <span>/</span> ${esc(ad.name)}</p>
      <h2>${esc(ad.intro)}</h2></div>
      <div><p>${esc(ad.detail)}</p>
      <a class="pill" href="/free-preview/">Get my free homepage preview ${arrow}</a>
      <a class="more" href="#plans">See website prices ${down}</a></div>
      <svg class="ribbon" viewBox="0 0 420 160" aria-hidden="true">
        <defs>
          <linearGradient id="tone-${ad.id}" x1="0" y1="0" x2=".85" y2=".35">
            <stop stop-color="#ffffd7"/><stop offset=".24" stop-color="#ddff79"/>
            <stop offset=".45" stop-color="#9bbc2e"/><stop offset=".61" stop-color="#efffa2"/>
            <stop offset=".86" stop-color="#dfff71"/><stop offset="1" stop-color="#afcf3e"/>
          </linearGradient>
          <path id="wave-${ad.id}" d="M-5 217 69 83C104 21 187 22 168 101L158 132 238 50C287 0 356 12 349 82L330 232"/>
        </defs>
        <g stroke-width="78" stroke-linejoin="round">
          <use href="#wave-${ad.id}" y="16" stroke="#8faa1a"/>
          <use href="#wave-${ad.id}" y="4" stroke="#768f15"/>
          <use href="#wave-${ad.id}" y="-1" stroke="#f6ffb7"/>
          <use href="#wave-${ad.id}" y="1" stroke="url(#tone-${ad.id})"/>
        </g>
      </svg>
    </section>
  </article>`;
}

export function motionPage() {
  const list = adverts();
  const title = 'Motion · Interactive websites for local businesses | MadeReal';
  const desc = 'Scroll through MadeReal’s interactive website designs for local businesses. Explore the work, compare website prices and request a free homepage preview.';
  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <meta name="robots" content="${process.env.PREVIEW==='1'?'noindex, nofollow':'index, follow'}">
  <link rel="canonical" href="https://madereal.uk/motion/">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="https://madereal.uk/motion/">
  <meta property="og:image" content="https://madereal.uk/assets/motion/${list[0].id}/${list[0].scenes[0].id}/000.webp">
  <meta name="theme-color" content="#090909">
  <link rel="icon" href="/assets/favicon.svg">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/space-grotesk-latin-400-700.woff2">
  <link rel="stylesheet" href="/motion.css">
  <script defer src="/motion.js"></script>
</head>
<body id="top">
  <a class="skip" href="#plans">Skip to website prices</a>
  <main>
    <h1 class="sr">MadeReal Motion · Interactive website concepts</h1>
    ${list.map(advert).join('')}
    <section class="plans" id="plans">
      <p class="eyebrow">Business websites</p>
      <h2>Start with a <em>free preview.</em></h2>
      <p>Like your homepage? Choose how you’d like us to finish the site. Both options include service pages, eight local area pages and a contact form.</p>
      <div class="offers">
        <div><h3>£197 <small>once</small></h3><p>Get the finished website files. Hosting and later changes are separate.</p></div>
        <div><h3>£35 <small>a month</small></h3><p>We host and look after your site. Cancel anytime. The site goes offline when your plan ends.</p></div>
      </div>
      <p class="terms">Domains and email are separate. Ask us to price any custom motion alongside your website.</p>
      <div class="actions"><a class="pill" href="/free-preview/">Request a free preview ${arrow}</a><a href="/pricing/">Compare plans ${arrow}</a></div>
    </section>
    <nav id="stories" class="stories" aria-label="Browse motion stories">
      <h2>Explore the stories.</h2>
      <p class="context">These are design concepts. The £19 examples show local search work. <a href="/pricing/">See current website prices</a>.</p>
      <div class="find"><input type="search" placeholder="Search by business or scene" aria-label="Search by business or scene"><output aria-live="polite"></output><a href="#plans">Website prices ↑</a></div>
      ${list.map((ad,offset)=>`<div class="collection"><p class="eyebrow">${esc(ad.name)}</p>${ad.scenes.map((scene,i)=>`<a href="#${ad.id}-${scene.id}"><span>${number(i+1+list.slice(0,offset).reduce((sum,a)=>sum+a.scenes.length,0))}</span><b>${esc(scene.story?.brand||scene.subject)}<small>${esc(scene.story?scene.subject:scene.headline[0])}</small></b><img width="104" height="75" loading="lazy" alt="" src="/assets/motion/${ad.id}/${scene.id}/000.webp">${arrow}</a>`).join('')}</div>`).join('')}
    </nav>
    <aside id="photo-credits" aria-label="Thighrocks photo credits">
      <h2>Thighrocks · 35mm dumbbell</h2>
      <p><a href="https://commons.wikimedia.org/wiki/File:Colne_from_the_football_pitches_-_geograph.org.uk_-_1703935.jpg">Colne from the football pitches</a> by Bill Boaden. Cropped, warmed and shown in negative. The adapted panorama is available under <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>.</p>
      <p><a href="https://commons.wikimedia.org/wiki/File:Colne_Town_Hall_(5931116670).jpg">Colne Town Hall</a> by Tim Green. Cropped and tinted for the film reel. <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>.</p>
      <a href="#collection-thighrocks-35mm">Back to the dumbbell ↑</a>
    </aside>
  </main>
  <footer>
    <a class="brand" href="/" aria-label="MadeReal home">${mark}</a>
    <a href="/work/">Our work</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="#top">Back to top ↑</a>
  </footer>
  <dialog aria-labelledby="copy-title">
    <form method="dialog"><button class="pill">Close</button></form>
    <h2 id="copy-title">Copy prompt</h2>
    <p>Select and copy this starter, then paste it into your AI chat.</p>
    <textarea readonly aria-label="Scene prompt"></textarea>
    <a class="more">Open plain text ${arrow}</a>
  </dialog>
</body>
</html>`;
}
