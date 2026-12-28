import { adverts } from '../scripts/motion.mjs';
import { checkAtlases } from '../scripts/motion-atlas.mjs';
import { esc } from './components.mjs';

const light = new Set(['windows','route','lens','high-street','play','fold','phone-handoff']);
const oldOffer = new Set(['high-street','signal','play','frost','press','fold','blueprint','benefits','hotel-lights']);
const fullBleed = new Set(['four-strokes','wipe-the-glass','hotel-street','after-dark']);
function chapter({scene:s,id,src,original},i) {
  const {story}=s;
  const brand=story?.brand||s.headline[0];
  const logo=story?`<img class="logo" width="120" height="40" src="${original}brand.webp" alt="${esc(brand)}" loading="lazy">`:'';
  const heading=`<h2>${esc(s.headline[0])} ${esc(s.headline[1])}</h2>`;
  const cards=story?.cards.map((c,j)=>{
    const layers=id==='trade-stories-layers', lift=id==='trade-stories-lift';
    const split=c.title.lastIndexOf(' ');
    const title=lift?esc(c.title.slice(0,split))+' <em>'+esc(c.title.slice(split+1))+'</em>':esc(c.title);
    return `<div class="card" data-at="${c.frame}"${j?'':' data-current'}>
      ${layers?`<div class="courses" aria-label="Layer ${j+1} of ${story.cards.length}">${story.cards.map((_,k)=>`<span ${j===k?'class="on"':''}>0${k+1}</span>`).join('')}</div>`:`<div class="label">${esc(c.label)}</div>`}
      <h3>${title}</h3><p>${esc(c.body)}</p>
    </div>`;
  }).join('');
  let copy='';
  if(id==='trade-stories-plaster'){
    copy=`<div class="hero"><h2>K.S<br>Plastering</h2><p>Tiling &amp; joinery by Kevin Smith</p></div>
      <small>3D illustration</small>`;
  }else if(id==='trade-stories-layers'){
    copy=`<div class="heading">${logo}<div class="label">The VubaMac system</div>${heading}</div>
      <div class="steps">${cards}<small>${esc(s.caption)}</small></div>`;
  }else if(id==='trade-stories-lift'){
    copy=`<h2 class="sr">${esc(brand)}</h2><div class="steps">${cards}</div>`;
  }else if(story){
    copy=`<div class="heading">${logo}${heading}</div><div class="steps">${cards}</div>`;
  }else{
    const labels={
      'four-strokes':['K.S Plastering','A smooth finish.'],
      'wipe-the-glass':['Murphy’s Commercial Cleaning','Window cleaning.'],
      'under-the-surface':['RBC Surfacing Ltd','Resin driveways.'],
      'invoice-printer':['MadeReal AI · Concept','Turn a message into an invoice.'],
      'hinged-laptop':['MadeReal AI · Concept','Keep your bookings up to date.']
    };
    const mark=labels[s.id];
    const note=oldOffer.has(s.id)?'MadeReal · Local SEO concept':s.id==='under-the-surface'?'Example build-up. Subject to site survey.':'';
    copy=`<h2 class="sr">${esc(brand)} · ${esc(s.subject)}</h2><p class="sr">${esc(s.caption)}</p>`+
      (mark?`<div class="subhead"><div class="label">${esc(mark[0])}</div><h3>${esc(mark[1])}</h3></div>`:'')+
      (note?`<small class="note">${esc(note)}</small>`:'');
  }
  const classes=[story?'branded':'study',s.theme,fullBleed.has(s.id)?'bleed':'',light.has(s.id)?'light':''];
  return `<section id="${id}" class="chapter ${classes.join(' ').trim()}" data-files="${src}" aria-label="${esc(story?.brand||s.subject)}">
    <div class="screen">
      <div class="visual">
        <img width="576" height="1024" class="poster" src="${src}cover.webp" alt="${esc(s.alt)}" ${i?'loading="lazy"':'fetchpriority="high"'} decoding="async">
        <canvas width="1" height="1" aria-hidden="true"></canvas>
      </div>
      ${copy}
      ${i?'':'<span class="hint" aria-hidden="true">↓ &nbsp;Scroll</span>'}
      <button type="button" class="still" hidden>Next still ↓</button>
    </div>
  </section>`;
}

export function motionPage(){
  const list=adverts();
  checkAtlases(list);
  const items=list.flatMap(a=>a.scenes.map(scene=>({
    scene,id:a.id+'-'+scene.id,src:`/assets/motion-lite/${a.id}/${scene.id}/`,original:`/assets/motion/${a.id}/${scene.id}/`
  })));
  const first=items[0];
  const title='Motion · Interactive websites for local businesses | MadeReal';
  const desc='Scroll through MadeReal’s mobile website designs for local businesses, from plastering and resin driveways to commercial cleaning.';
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
  <link rel="preload" as="image" href="${first.src}cover.webp" fetchpriority="high">
  <link rel="stylesheet" href="/motion.css">
  <script defer src="/motion.js"></script>
</head>
<body id="top">
  <h1 class="sr">MadeReal Motion · Interactive website concepts</h1>
  <button type="button" class="menu" hidden aria-haspopup="dialog" aria-controls="stories" aria-label="Browse scenes and copy prompt"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button>
  <main>${items.map(chapter).join('')}</main>
  <footer><a href="/">MadeReal</a><a href="/free-preview/">Free preview ↗</a><a href="#top">Back to top ↑</a>
    <details id="photo-credits" aria-label="Thighrocks photo credits">
      <summary>Thighrocks photo credits</summary>
      <p><a href="https://commons.wikimedia.org/wiki/File:Colne_from_the_football_pitches_-_geograph.org.uk_-_1703935.jpg">Colne from the football pitches</a> by Bill Boaden. Cropped, warmed and shown in negative. The adapted panorama is available under <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>.</p>
      <p><a href="https://commons.wikimedia.org/wiki/File:Colne_Town_Hall_(5931116670).jpg">Colne Town Hall</a> by Tim Green. Cropped and tinted for the film reel. <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>.</p>
      <a href="#collection-thighrocks-35mm">Back to the dumbbell ↑</a>
    </details>
  </footer>
  <dialog id="stories" aria-labelledby="menu-title">
    <form method="dialog"><button type="submit" aria-label="Close" autofocus>×</button></form>
    <h2 id="menu-title">MadeReal Motion</h2>
    <p class="selected"></p>
    <div class="actions"><a class="copy" href="${first.original}prompt.txt">Copy prompt</a><a href="/free-preview/">Free preview ↗</a></div>
    <p role="status"></p>
    <textarea aria-label="Copy this prompt" readonly hidden></textarea>
    <label class="sr" for="filter">Search scenes</label>
    <input type="search" id="filter" placeholder="Search ${items.length} scenes">
    <nav class="collection" aria-label="All scenes">
      ${items.map(({id,scene:s,original},i)=>`<a href="#${id}" data-prompt="${original}prompt.txt"><span>${String(i+1).padStart(2,'0')}</span><b>${esc(s.story?.brand||s.subject)}</b><small>${esc(s.story?s.subject:s.headline[0])}</small></a>`).join('')}
    </nav>
    <p class="empty" hidden>No scenes found.</p>
    <p class="fine">Portfolio concepts. The £19 graphics are historic local search examples. <a href="/pricing/">Current prices</a></p>
    <a href="#photo-credits" class="credit">Photo credits</a>
  </dialog>
</body>
</html>`;
}
