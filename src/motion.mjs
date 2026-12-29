import fs from 'node:fs';
import {esc} from './components.mjs';

// The portfolio is a small, reviewed allowlist, independent of the private library.
function showcase(){
  const entries=JSON.parse(fs.readFileSync('content/motion-showcase.json','utf8'));
  const ids=new Set(), slugs=new Set();
  if(!entries.length) throw Error('Empty motion showcase');
  for(const s of entries){
    if(s.portfolioApproved!==true||s.qualityReviewed!==true||!s.source||!s.title||!s.description||
       !/^[a-z0-9-]+$/.test(s.slug)||!/^[a-z0-9-]+$/.test(s.id)||!/^#[a-f0-9]{3,6}$/i.test(s.background)||
       ids.has(s.id)||slugs.has(s.slug)||![s.travel,s.wide].every(n=>Number.isInteger(n)&&n>0&&n<900))
      throw Error('Invalid or uncleared motion entry '+s.slug);
    ids.add(s.id);slugs.add(s.slug);
    const folder='public/assets/motion-native/'+s.slug+'/';
    for(const filename of ['index.html','opening-mobile.webp','opening-desktop.webp','end-mobile.webp','end-desktop.webp'])
      if(!fs.statSync(folder+filename).size)throw Error('Missing motion asset '+folder+filename);
    const doc=fs.readFileSync(folder+'index.html','utf8');
    if(/(?:href|src)="(?:https?:|\/\/|file:|data:)/i.test(doc))throw Error('Unexpected external asset');
    for(const [,path] of doc.matchAll(/(?:src|href|srcset)="([^"]+)"/g)){
      if(!fs.statSync(folder+path).size)throw Error('Missing section resource '+path);
    }
  }
  return entries;
}
function section(s,i){
  const root='/assets/motion-native/'+s.slug+'/';
  const poster=`<picture>
        <source media="(max-aspect-ratio: 9/10)" srcset="${root}opening-mobile.webp" width="1170" height="2532">
        <img class="still" src="${root}opening-desktop.webp" alt="" ${i?'loading="lazy" decoding="async"':'fetchpriority="high"'} width="2160" height="1350">
      </picture>`;
  const credit = i ? `<header class="credit">
      <h2 id="title-${s.slug}">${esc(s.credit || s.title)}</h2>
      <p>${esc(s.line || s.description)}</p>
    </header>` : `<header class="masthead">
      <h1><a href="/"><img width="36" height="36" src="/assets/favicon.svg" alt="">MadeReal</a> Motion</h1>
      <h2 id="title-${s.slug}">${esc(s.credit || s.title)} <span>${esc(s.line || '')}</span></h2>
      <span class="cue" aria-hidden="true">Scroll to explore <svg viewBox="0 0 24 24"><path d="M12 2v19m-8-8 8 8 8-8"/></svg></span>
    </header>`;
  return `${credit}
  <section id="${s.id}" data-scene="${s.slug}" aria-labelledby="title-${s.slug}" style="--travel:${s.travel}svh;--wide:${s.wide}svh;--paper:${s.background}">
    <div class="stage" aria-hidden="true">
      ${i?`<template>${poster}</template><noscript>${poster}</noscript>`:poster}
    </div>
    <p class="sr">${esc(s.description)}</p>
  </section>`;
}
export function motionPage(){
  const list=showcase();
  const title='Motion · Interactive websites for local businesses | MadeReal';
  const desc='Scroll through MadeReal’s website designs for local businesses, from plastering and resin driveways to commercial cleaning and local search.';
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
  <meta property="og:image" content="https://madereal.uk/assets/motion-native/${list[0].slug}/opening-desktop.webp">
  <meta name="theme-color" content="#050709">
  <link rel="icon" href="/assets/favicon.svg">
  <link rel="stylesheet" href="/motion.css">
  <script defer src="/motion.js"></script>
</head>
<body id="top">
<main>
  ${list.map(section).join('\n  ')}
</main>
<footer>
  <p>Website concepts by <a href="/">MadeReal</a>. The £19 examples show local SEO.</p>
  <a href="/pricing/">Current prices</a>
  <a href="/free-preview/">Free preview ↗</a>
  <a href="#top">Back to top ↑</a>
</footer>
<script>
// If the deferred controller was blocked or unavailable, restore the static page.
addEventListener('DOMContentLoaded',()=>{
  if(!document.documentElement.classList.contains('enhanced'))
    for(const t of document.querySelectorAll('.stage template'))t.replaceWith(t.content);
});
</script>
</body>
</html>`;
}
