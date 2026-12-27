// Convert reviewed location records to a small, static directory. No prices,
// contact details, audience metrics or seller-only fields enter the client.
import fs from 'node:fs';
import {join} from 'node:path';
const root = process.argv[2];
if (!root) throw Error('Pass the folder containing the reviewed JSON inputs');
const read = name => JSON.parse(fs.readFileSync(join(root, name+'.json'),'utf8'));
const route = read('screens'), meta = read('screens.meta');
const alight = new Map(read('alight').map(row=>[row.id,row]));
const extra = [...read('alight-40m'), ...read('outdoor-platform-ni')];
const home = ['2000204191','2000357541','1234852220','1234852536'];
const cols = {
  '1234852220': 'Sainsbury’s, Grove Mills, Norfolk Street, Colne, BB8 9HY',
  '1234852536': 'Asda, Swinden Retail Park, Corporation Street, Colne, BB8 8LU'
};
const seen = new Set(), owners = [], settings = [];
function slot(list, value) {
  if (!list.includes(value)) list.push(value);
  return list.indexOf(value);
}
function distance(a,b) {
  const rad = Math.PI/180;
  return 12742000*Math.asin(Math.sqrt(Math.sin((a.lat-b.lat)*rad/2)**2+
    Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lng-b.lng)*rad/2)**2));
}
function project(row) {
  const {id,format,provider,lat,lng,postcode,environment} = row;
  if (!/^(?:\d+|op-[a-z0-9-]+)$/.test(id) || seen.has(id) || !['D6','D48'].includes(format)
    || !provider || !row.address || !(Number.isFinite(lat) && Number.isFinite(lng)
    && lat>49.8 && lat<61 && lng>-8.7 && lng<2.2)) throw Error('Invalid or duplicate screen '+id);
  seen.add(id);
  const owner = alight.get(id);
  if (owner && (owner.format!==format || owner.provider!==provider)) throw Error('Conflicting record '+id);
  const difference = owner && distance(row,owner);
  const check = difference>20;
  const point = owner && !check ? owner : row;
  let address = cols[id] || (owner && (!check || home.includes(id)) ? owner.address : row.address);
  address = address.replace(/&amp;?/gi,'&').replace(/_D6_(LEFT|RIGHT)\b/g,', $1')
    .replace(/ST JAMES\?S/g,'ST JAMES’S').replace(/\s*,(?:\s*,)*\s*/g,', ').trim();
  address = address.replace(/\b([a-z]+ (?:Road|Lane|Drive|Avenue|Street|Rd|St|Ln|Way|Boulevard|Crescent|Place|Square|Grove|Court)) \1\b/gi,'$1');
  if (postcode && !/\b[A-Z]{1,2}\d[A-Z0-9]?\s?\d[A-Z]{2}\b/i.test(address)
    && !new RegExp('\\b'+postcode+'\\b','i').test(address)) address += ', '+postcode;
  const result = [id,Number(format.substring(1)),slot(owners,provider),address,point.lat,point.lng,slot(settings,environment||'')];
  if (owner || row.source) {
    const link = owner?.source || row.source;
    if (!/^https:\/\/(alightmedia\.com|www\.outdoorplatform\.co\.uk)\/locations\//.test(link)) throw Error('Bad source URL');
    result.push(link);
    if (check) result.push(Math.round(difference));
  }
  return result;
}
if (route.length!==meta.frames) throw Error('Source count changed');
const items = [...route,...extra].map(project);
items.sort((a,b)=> (home.indexOf(b[0])>=0)-(home.indexOf(a[0])>=0) ||
  (home.includes(a[0]) ? home.indexOf(a[0])-home.indexOf(b[0]) : a[3].localeCompare(b[3],'en-GB')));
for(const id of home) if(!seen.has(id)) throw Error('Check Colne coverage');
const result = {release:meta.release,quarter:meta.quarter,owners,settings,items};
fs.writeFileSync('public/assets/home/billboard/screens.json',JSON.stringify(result)+'\n');
console.log(items.length,owners.length,items.filter(x=>x[1]===48).length,'D48',items.filter(x=>x[1]===6).length,'D6',items.filter(x=>x[8]).length,'position checks');
