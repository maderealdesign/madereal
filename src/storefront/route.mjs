import fs from 'node:fs';
import {esc} from '../components.mjs';

export function routeProjects(){
  const projects = JSON.parse(fs.readFileSync(new URL('../../content/route.json',import.meta.url),'utf8'));
  if (projects.length!==6) throw Error('Route needs six featured websites');
  return projects.map(({title,category,kind,href,mobile,desktop})=>{
    const url=new URL(href);
    if (url.protocol!=='https:' || url.username || url.password || ![title,category,kind].every(v=>typeof v==='string' && v.trim())) throw Error('Invalid Route entry');
    for (const image of [mobile,desktop]) {
      if (!/^\/assets\/(?:[\w-]+\/)*[\w-]+\.(?:webp|jpe?g|png)$/.test(image)
        || !fs.existsSync(new URL('../../public'+image,import.meta.url))) throw Error('Missing project capture for '+title);
    }
    return `          <a class="project" href="${esc(url.href)}" target="_blank" rel="noopener">
            <img src="${esc(desktop)}" data-phone="${esc(mobile)}"${mobile===desktop?' class="phone-only"':''} alt="" width="1440" height="810" loading="lazy" decoding="async">
            <div class="project-copy">
              <h3>${esc(title)}<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></h3>
              <p>${esc(kind)} <span>${esc(category)}</span></p>
            </div>
          </a>`;
  }).join('\n');
}
