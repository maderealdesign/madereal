import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {Campaign, csv, edgeOf, getScreens, miles, street} from '../public/assets/home/billboard/campaign.js';

const directory = JSON.parse(readFileSync(new URL('../public/assets/home/billboard/screens.json', import.meta.url)));
const screens = getScreens(directory);
const [gordon, craddock, sainsburys, asda] = screens;
const area = (screen, radius) => ({lat:screen.lat, lng:screen.lng, radius});
const ids = rows => Array.from(rows, s=>s.id).sort();

test('the reviewed Route 61 directory and supplements have distinct frame IDs and usable locations', () => {
  // Review these snapshot totals alongside any inventory refresh.
  assert.equal(screens.length, 15909);
  assert.equal(new Set(ids(screens)).size, screens.length);
  assert.equal(new Set(screens.map(s=>s.owner)).size, 20);
  assert.equal(screens.filter(s=>s.format==='D6').length, 13814);
  assert.equal(screens.filter(s=>s.format==='D48').length, 2095);
  assert.equal(screens.filter(s=>s.check).length, 89);
  const shared=screens.filter(s=>s.sharedOwner);
  assert.equal(shared.length,16);
  assert.equal(new Set(shared.map(s=>s.lat+','+s.lng)).size,7);
  for(const s of shared) assert.ok(shared.some(t=>s.owner!==t.owner && s.lat===t.lat && s.lng===t.lng));
  for (const s of screens) {
    assert.match(s.id, /^(?:\d+|op-[a-z0-9-]+)$/);
    assert.ok(s.owner?.trim() && s.address?.trim(), s.id);
    assert.doesNotMatch(s.address, /&amp|_D6_|,\s*,|[<>]|\b(?:null|undefined)\b/i);
    assert.doesNotMatch(s.address, /\b[A-Z]{1,2}\d[A-Z0-9]?\s?\d[A-Z]{2}, [A-Z]{1,2}\d[A-Z0-9]?$/i);
    assert.ok(Number.isFinite(s.lat) && s.lat>49.8 && s.lat<61, s.id);
    assert.ok(Number.isFinite(s.lng) && s.lng>-8.7 && s.lng<2.2, s.id);
    if (s.check) assert.ok(s.source && s.check>=20, s.id);
    if (s.source) {
      const url = new URL(s.source);
      assert.ok(['https://alightmedia.com','https://www.outdoorplatform.co.uk'].includes(url.origin));
      assert.ok(!url.username && !url.password && url.pathname.startsWith('/locations/'));
      if (s.owner==='Alight Media') assert.equal(url.searchParams.get('frameId'),s.id);
    }
  }
});

test('the four featured Colne frames retain their identities, position notes and Street View camera', () => {
  assert.deepEqual(screens.slice(0,4).map(s=>[s.id,s.format,s.owner,s.address]), [
    ['2000204191','D48','Alight Media','2 Gordon Street, Colne, BB8 0NE'],
    ['2000357541','D48','Alight Media','A56 Craddock Road, Colne, BB8 0HS'],
    ['1234852220','D6','Bauer Media Outdoor','Sainsbury’s, Grove Mills, Norfolk Street, Colne, BB8 9HY'],
    ['1234852536','D6','Bauer Media Outdoor','Asda, Swinden Retail Park, Corporation Street, Colne, BB8 8LU']
  ]);
  assert.deepEqual([craddock.lat,craddock.lng,craddock.check], [53.85687,-2.16521,50]);
  assert.equal(gordon.check, undefined);
  const params = new URL(street(gordon)).searchParams;
  assert.equal(params.get('viewpoint'),'53.85890891,-2.16291929');
  assert.equal(params.get('heading'),'30.737');
});

test('mile calculations and draggable east edge agree at different UK latitudes and scales', () => {
  assert.equal(miles(gordon,gordon),0);
  assert.ok(Math.abs(miles(gordon,asda)-1.51058)<0.0001);
  assert.ok(Math.abs(miles(gordon,asda)-miles(asda,gordon))<1e-9);
  for (const lat of [50,54.6,60]) {
    const center={lat,lng:-3};
    assert.ok(Math.abs(miles(center,{lat:lat+1,lng:-3})-69.093)<0.001);
    for (const radius of [0.1,1,20,200]) {
      const [lat,lng]=edgeOf(area(center,radius));
      assert.ok(lng>center.lng);
      assert.ok(Math.abs(miles(center,{lat,lng})-radius)<1e-7);
    }
  }
});

test('overlapping areas count each frame once and respect exclusions while resizing or moving', () => {
  const c = new Campaign(screens);
  const a=area(gordon,0.2), b=area(craddock,0.3);
  c.areas.push(a,b);
  c.include([gordon,gordon]);
  assert.deepEqual([a.hits,b.hits],[3,3]);
  assert.deepEqual(ids(c.selected),ids([gordon,craddock,sainsburys]));
  assert.equal(c.total,900);
  c.toggle(craddock);
  a.radius=2;
  c.calculate();
  assert.deepEqual(ids(c.selected),ids([gordon,sainsburys,asda]));
  assert.deepEqual([a.hits,b.hits],[3,2]);
  Object.assign(a,area(asda,0.1));
  c.calculate();
  assert.deepEqual(ids(c.selected),ids([gordon,sainsburys,asda]));
  c.include([craddock]);
  assert.equal(c.exclusions.size,0);
  c.areas.length=0;
  c.calculate();
  assert.deepEqual(ids(c.selected),ids([gordon,craddock]));
  c.clear();
  assert.equal(c.total,0);
  assert.equal(c.picks.size+c.exclusions.size+c.areas.length,0);
});

test('format and provider filters affect areas, independent choices survive and exclusions can be undone', () => {
  const c=new Campaign(screens);
  c.areas.push(area(gordon,2));
  c.formats.delete('D6');
  c.filter();
  assert.deepEqual(ids(c.selected),ids([gordon,craddock]));
  c.toggle(gordon);
  c.toggle(gordon);
  c.owner='Bauer Media Outdoor';
  c.filter();
  assert.deepEqual(ids(c.selected),[gordon.id]);
  assert.equal(c.areas[0].hits,0);
  c.formats.add('D6');
  c.filter();
  assert.deepEqual(ids(c.selected),ids([gordon,sainsburys,asda]));
  c.toggle(asda);
  c.filter();
  assert.equal(c.areas[0].hits,1);
  c.clear();
  c.areas.push(area(asda,0.1));
  c.calculate();
  assert.deepEqual(ids(c.selected),[asda.id]);
});

test('five independent locations and co-located faces can be chosen and removed separately', () => {
  const c=new Campaign(screens);
  const chosen=[gordon];
  for (const s of screens) {
    if (chosen.every(other=>miles(other,s)>60)) chosen.push(s);
    if (chosen.length===5) break;
  }
  for (const s of chosen) c.toggle(s);
  assert.equal(c.selected.size,5);
  assert.equal(c.total,1500);
  const seen=new Map();
  for (const s of screens) {
    const key=[s.lat,s.lng].join(',');
    if (seen.has(key)) {
      const first=seen.get(key);
      c.clear();
      c.include([s,first,first]);
      assert.equal(c.selected.size,2);
      c.toggle(s);
      assert.deepEqual(ids(c.selected),[first.id]);
      return;
    }
    seen.set(key,s);
  }
  assert.fail('Expected multiple frame IDs sharing a point');
});

// Read the quoted export independently so embedded quotes, commas and newlines are exercised.
function parseCsv(text) {
  assert.equal(text[0],'\uFEFF');
  const field=/"((?:[^"]|"")*)"(,|\r\n)/gy;
  const rows=[];
  let row=[];
  field.lastIndex=1;
  while (field.lastIndex<text.length) {
    const m=field.exec(text);
    assert.ok(m,'Malformed CSV');
    row.push(m[1].replaceAll('""','"'));
    if (m[2]==='\r\n') { rows.push(row); row=[]; }
  }
  assert.equal(row.length,0);
  return rows;
}

test('spreadsheet formula prefixes are escaped while numeric coordinates stay numeric', () => {
  const sample={...gordon,id:'+123',owner:' =1+1',address:'@shop, "A"\r\nB',environment:'\t-2'};
  const c=new Campaign([sample]);
  c.include([sample]);
  const rows=parseCsv(csv(c));
  assert.equal(rows.length,2);
  assert.deepEqual(rows[1].slice(0,7),["'+123",'D48',"' =1+1","'@shop, \"A\"\r\nB","'\t-2",String(sample.lat),String(sample.lng)]);
});

for (const count of [600,screens.length]) {
  test(`${count} screens retain every row, each price and a safe Street View link`, () => {
    const c=new Campaign(screens);
    const chosen=screens.slice(0,count);
    c.include(chosen);
    c.include(chosen.slice(0,10));
    assert.equal(c.selected.size,count);
    assert.equal(c.total,count*300);
    assert.equal(c.weeks,2);
    c.frequency=2;
    c.periods=3;
    assert.equal(c.total,count*1800);
    assert.equal(c.weeks,6);
    const [header,...rows]=parseCsv(csv(c));
    assert.equal(header.length,12);
    assert.equal(rows.length,count);
    const pending=new Map(chosen.map(s=>[s.id,s]));
    for (const row of rows) {
      const s=pending.get(row[0]);
      assert.ok(s,'Duplicate or unexpected ID '+row[0]);
      pending.delete(s.id);
      assert.equal(row.length,header.length);
      assert.deepEqual(row.slice(1,7),[s.format,s.owner,s.address,s.environment,String(s.lat),String(s.lng)]);
      const url=new URL(row[7]);
      assert.equal(url.origin,'https://www.google.com');
      assert.ok(!url.username && !url.password);
      assert.equal(url.pathname,'/maps/@');
      assert.equal(url.searchParams.get('api'),'1');
      assert.equal(url.searchParams.get('map_action'),'pano');
      assert.equal(url.searchParams.get('viewpoint'),s===gordon?'53.85890891,-2.16291929':[s.lat,s.lng].join(','));
      assert.equal(row[8],s.check?'Check location with owner (difference '+s.check+' m)':s.sharedOwner?'Several providers at this point. Confirm screen IDs.':'Indicative');
      assert.deepEqual(row.slice(9),['Double frequency','6','1800']);
    }
    assert.equal(pending.size,0);
    assert.equal(rows.reduce((sum,row)=>sum+Number(row[11]),0),c.total);
  });
}
