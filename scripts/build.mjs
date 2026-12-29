import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pages,posts} from '../src/pages.mjs';
import {menuAudiencePages} from '../src/menu-audiences.mjs';
Object.assign(pages,menuAudiencePages);
if(process.env.CONTEXT==='production'&&(process.env.PREVIEW==='1'||process.env.HOSTING_TARGET==='sites'))throw new Error('Production cannot use private-preview indexing or form settings');
const output=path.resolve('dist');
if(path.basename(output)!=='dist'||fs.existsSync(output)&&fs.lstatSync(output).isSymbolicLink())throw new Error('Unsafe output directory');
fs.rmSync(output,{recursive:true,force:true});fs.mkdirSync(output,{recursive:true});
// The retired Motion player and atlases remain in source history, outside the showcase build.
const retiredMotion = new Set(['motion','motion-lite'].map(folder=>path.join('public','assets',folder)));
fs.cpSync('public',output,{recursive:true,filter:source=>!retiredMotion.has(source)&&!['base.css','seamless-initial.jpg'].includes(path.basename(source))});
// Load the map locally, only when the planner is near the viewport.
const mapLib = path.join(output, 'assets/home/billboard/lib');
fs.mkdirSync(mapLib, {recursive:true});
for (const asset of ['leaflet.js', 'leaflet.css', 'images']) {
  fs.cpSync('node_modules/leaflet/dist/'+asset, path.join(mapLib, asset), {recursive:true});
}
fs.copyFileSync('node_modules/supercluster/dist/supercluster.min.js', path.join(mapLib,'supercluster.js'));
fs.writeFileSync(path.join(mapLib, 'licences.txt'), ['leaflet','supercluster','kdbush'].map(name =>
  name + '\n' + fs.readFileSync('node_modules/'+name+'/LICENSE','utf8')).join('\n'));
const css=fs.readFileSync('public/styles.css','utf8'),js=fs.readFileSync('public/app.js','utf8'),motion=fs.readFileSync('public/light-field.js','utf8');
const hash=createHash('sha256').update(css+js+motion).digest('hex').slice(0,12);
fs.writeFileSync(path.join(output,`styles.${hash}.css`),css);fs.writeFileSync(path.join(output,`app.${hash}.js`),js);fs.writeFileSync(path.join(output,`light-field.${hash}.js`),motion);
const indexable=[];
const hiddenRoutes=new Set(['/197/']);
// Only MadeReal's own enquiry forms and the public menu directory take part.
const webMCPRoutes = new Set(['/', '/free-preview/', '/197/', '/menus/', '/menus/start/', '/menus/browse/']);
const webMCPVersion = createHash('sha256').update(fs.readFileSync('public/webmcp.js')).digest('hex').slice(0,12);
// Public first-party Chrome registration for https://madereal.uk only. Expires 25 May 2027.
const trial = process.env.CONTEXT === 'production' ? 'Aohf5Hppc4wDEFbqQ3Zl6qcgYndoZpnX/5gXF6nLoSeyzlW+4eR+22vY1EBfy0Bv2zqKIg0nphsYt74976sSswoAAABLeyJvcmlnaW4iOiJodHRwczovL21hZGVyZWFsLnVrOjQ0MyIsImZlYXR1cmUiOiJXZWJNQ1AiLCJleHBpcnkiOjE4MTEyMDMyMDB9' : '';
for(const [route,original]of Object.entries(pages)){
let html=original.replace('href="/styles.css"',`href="/styles.${hash}.css"`).replace('src="/app.js"',`src="/app.${hash}.js"`).replace('src="/light-field.js"',`src="/light-field.${hash}.js"`);
if(route==='/')html=html.replace('</head>','<meta name="rotate-verification" content="70d535524d22c7d4dc66f845724c4be011f2a4e032d7a8d55c4ccda815b85fb5"></head>');
if (webMCPRoutes.has(route) && process.env.HOSTING_TARGET !== 'sites') {
  const token = trial ? `<meta http-equiv="origin-trial" content="${trial}">` : '';
  html = html.replace('</head>', `${token}<script src="/webmcp.js?v=${webMCPVersion}" defer></script></head>`);
}
// The private design copy is static; enquiries belong to the live Netlify form.
if(process.env.HOSTING_TARGET==='sites')html=html.replace(/<form\b[^>]*data-lead-form[\s\S]*?<\/form>/,`<section class="preview-form"><p class="eyebrow">PRIVATE DESIGN PREVIEW</p><h2>Your business could be next.</h2><p>This is a private copy of the MadeReal website. Use our live enquiry form to send your details securely.</p><a class="button" href="https://madereal.uk/free-preview/">Open the live preview form <span aria-hidden="true">↗</span></a><p class="fine">No card or deposit. Your homepage preview is free.</p></section>`);
if(process.env.HOSTING_TARGET==='sites')html=html.replace(/<form\b[^>]*data-menu-intake[\s\S]*?<\/form>/,`<section class="preview-form"><p class="eyebrow">PRIVATE DESIGN PREVIEW</p><h2>Start your online menu.</h2><p>Send your business details through the live MadeReal website.</p><a class="button" href="https://madereal.uk/menus/start/">Open the live menu form <span aria-hidden="true">↗</span></a></section>`);
const file=path.join(output,route==='/'?'index.html':route.replace(/^\//,'')+'index.html');fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html);
if(route==='/404/')fs.writeFileSync(path.join(output,'404.html'),html);
if(!['/404/','/checkout/','/payment-return/','/preview-received/','/menus/request-received/'].includes(route)&&!hiddenRoutes.has(route))indexable.push(route);
}
const xmlEscape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
fs.writeFileSync(path.join(output,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+indexable.map(route=>`<url><loc>https://madereal.uk${xmlEscape(route)}</loc></url>`).join('')+'</urlset>\n');
fs.writeFileSync(path.join(output,'robots.txt'),process.env.PREVIEW==='1'?'User-agent: *\nDisallow: /\n':'User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nSitemap: https://madereal.uk/sitemap.xml\n');
const map=JSON.parse(fs.readFileSync('content/redirects.json','utf8'));
for(const route of indexable.filter(x=>x!=='/'))map[route+'index.html']=route;
const rules=Object.entries(map).filter(([from,to])=>from.replace(/\/$/,'')!==to.split('#')[0].replace(/\/$/,'')).map(([from,to])=>`${from} ${to} 301!`);
for(const old of ['/printing','/printing.html','/print-and-signage','/graphic-design','/graphic-design.html','/logo-design.html','/blog/flyer-design-local-business','/blog/flyer-design-local-business.html'])rules.push(`${old} /404.html 410!`);
fs.writeFileSync(path.join(output,'_redirects'),rules.join('\n')+'\n');
fs.writeFileSync(path.join(output,'_headers'),`/styles.${hash}.css\n  Cache-Control: public, max-age=31536000, immutable\n/app.${hash}.js\n  Cache-Control: public, max-age=31536000, immutable\n/light-field.${hash}.js\n  Cache-Control: public, max-age=31536000, immutable\n/sitemap.xml\n  Content-Type: application/xml; charset=utf-8\n  Cache-Control: public, max-age=0, must-revalidate\n/robots.txt\n  Content-Type: text/plain; charset=utf-8\n  Cache-Control: public, max-age=0, must-revalidate\n/197/\n  X-Robots-Tag: noindex, nofollow\n`+(process.env.PREVIEW==='1'?'/*\n  X-Robots-Tag: noindex, nofollow\n':''));
fs.writeFileSync(path.join(output,'feed.xml'),'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>MadeReal Journal</title><link>https://madereal.uk/blog/</link><description>Practical website and local visibility advice.</description>'+posts.map(p=>`<item><title>${xmlEscape(p.title)}</title><link>https://madereal.uk/blog/${p.slug}/</link><guid>https://madereal.uk/blog/${p.slug}/</guid><description>${xmlEscape(p.excerpt)}</description></item>`).join('')+'</channel></rss>');
console.log(`Built ${Object.keys(pages).length} pages, ${posts.length} articles, ${indexable.length} sitemap URLs and ${rules.length} migration rules.`);
