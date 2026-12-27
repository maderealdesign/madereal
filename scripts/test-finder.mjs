import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {getScreens, miles} from '../public/assets/home/billboard/campaign.js';
import {coordinates, locate, nearest, position, postcode, ranked} from '../public/assets/home/billboard/finder-geo.js';
import {screenLabel} from '../public/assets/home/billboard/screen-label.js';

const read = name => JSON.parse(readFileSync(new URL('../public/assets/home/billboard/'+name+'.json', import.meta.url)));
const screens = getScreens(read('screens'));
const places = read('places');
const byId = new Map(screens.map(s=>[s.id,s]));

function checkNearest(point, id, miles) {
  const result = nearest(screens,point);
  assert.equal(result.screen?.id,id);
  assert.ok(Math.abs(result.distance-miles)<0.000001, id+' distance in miles: '+result.distance);
}

// Fixed Postcodes.io centres with independent full-directory distance calculations.
// Expected distances are in miles, rounded to six decimals before display formatting.
test('postcode pins use the closest frame even when candidates round to the same distance', () => {
  for (const [lat,lng,id,distance] of [
    [53.856798,-2.167686,'2000357541',0.101023], // BB8 0HY
    [53.483487,-2.231182,'1234934675',0.041617], // M1 1AE
    [51.50101,-0.141563,'1234935361',0.224847],  // SW1A 1AA
    [55.950328,-3.193018,'1235198187',0.158093], // EH1 1YZ
    [51.475764,-3.179217,'1234847917',0.092932]  // CF10 1EP
  ]) checkNearest({lat,lng},id,distance);
  // The second Great Ancoats Street face is just 66 cm further away.
  const pair = ['1234934676','1234934675'].map(id=>byId.get(id));
  assert.equal(nearest(pair,{lat:53.483487,lng:-2.231182}).screen.id,'1234934675');
});

test('town centres include Northern Ireland, both Bangors and distant island results', () => {
  for (const [town,region,id,distance] of [
    ['Colne','Lancashire','2000357541',0.135674],
    ['Manchester','England','1234933035',0.030609],
    ['Belfast','Northern Ireland','op-botanic-avenue-screen',0.699692],
    ['Bangor','Ards and North Down, Northern Ireland','op-abbeycentre',10.051055],
    ['Bangor','Gwynedd','2000371151',0.151884],
    ['Lerwick','Shetland Islands','1235192086',173.669904]
  ]) {
    const place=places.find(([name,,,label])=>name===town && label===region);
    assert.ok(place,town+', '+region);
    checkNearest({lat:place[1],lng:place[2]},id,distance);
  }
  checkNearest({lat:50.811,lng:-0.143},'1234862905',0.694426);
});

test('exact ties resolve by screen ID regardless of input order, even across providers', () => {
  for (const [lat,lng,count,id] of [
    [51.58799,-0.62767,6,'2000204809'],
    [53.48017,-2.27083,2,'1234861815']
  ]) {
    const tied=screens.filter(s=>s.lat===lat && s.lng===lng);
    assert.equal(tied.length,count);
    checkNearest({lat,lng},id,0);
    for (const list of [tied,tied.toReversed()]) {
      const result=nearest(list,{lat,lng});
      assert.equal(result.screen.id,id);
      assert.equal(result.distance,0);
    }
  }
  assert.deepEqual(nearest([],{lat:53,lng:-2}),{screen:null,distance:Infinity});
});

test('ranking keeps all 15,909 original screen references in increasing distance and ID order', () => {
  const origin=Object.freeze({lat:53.856798,lng:-2.167686});
  const source=Object.freeze(screens.map(s=>Object.freeze({...s})));
  const rows=ranked(source,origin);
  assert.equal(rows.length,15909);
  assert.deepEqual(rows[0],nearest(source,origin));
  const pending=new Set(source);
  for (const [i,{screen,distance}] of rows.entries()) {
    assert.ok(pending.delete(screen),'Unexpected screen or repeated reference '+screen.id);
    assert.equal(distance,miles(origin,screen));
    if (!i) continue;
    const prev=rows[i-1];
    assert.ok(prev.distance<distance || (prev.distance===distance && prev.screen.id<screen.id),screen.id);
  }
  assert.equal(pending.size,0);
});

test('moving the pin changes the nearest results without changing a previous ranking', () => {
  const point={lat:53.856798,lng:-2.167686};
  const colne=ranked(screens,point);
  const previous=colne.map(r=>[r.screen.id,r.distance]);
  assert.deepEqual(previous.slice(0,4).map(([id])=>id),['2000357541','1234852220','2000204191','1234852536']);
  for (const [lat,lng,id] of [[54.59682,-5.92541,'op-botanic-avenue-screen'],[60.15339,-1.14427,'1235192086']]) {
    Object.assign(point,{lat,lng});
    const rows=ranked(screens,point);
    assert.deepEqual(rows[0],nearest(screens,point));
    assert.equal(rows[0].screen.id,id);
    assert.equal(rows.length,screens.length);
  }
  assert.deepEqual(colne.map(r=>[r.screen.id,r.distance]),previous);
});

test('ranking resolves exact ties by ID and never ranks rounded distances', () => {
  const pin={lat:51.58799,lng:-0.62767};
  const tied=screens.filter(s=>s.lat===pin.lat && s.lng===pin.lng).toReversed();
  const rows=ranked(tied,pin);
  assert.equal(rows.length,6);
  assert.ok(rows.every(r=>r.distance===0));
  assert.deepEqual(rows.map(r=>r.screen.id),tied.map(s=>s.id).sort());
  assert.deepEqual(rows[0],nearest(tied,pin));
  // A pin by the higher ID puts it closer by less than a metre.
  const pair=['1234934675','1234934676'].map(id=>byId.get(id));
  const close=ranked(pair,pair[1]);
  assert.equal(close[0].screen,pair[1]);
  assert.ok(close[1].distance>0 && close[1].distance<0.001);
  assert.deepEqual(ranked([],pin),[]);
});

test('equal distances east and north have the same map scale on the central meridian', () => {
  for (const lat of [51,55,59]) {
    const center={lat,lng:-3.25};
    const north={lat:lat+0.01,lng:center.lng};
    const east={lat,lng:center.lng+0.01/Math.cos(lat*Math.PI/180)};
    assert.ok(Math.abs(miles(center,east)-miles(center,north))<1e-7);
    const p=position(center);
    assert.equal(p.x,0.5);
    assert.ok(Math.abs((position(east).x-p.x)-(p.y-position(north).y))<1e-12);
  }
});

test('all screens fit the map and pointer projection reverses accurately', () => {
  for (const s of screens) {
    const p=position(s);
    assert.ok(p.x>=0 && p.x<=1 && p.y>=0 && p.y<=1,s.id);
    const point=coordinates(p);
    assert.ok(Math.abs(point.lat-s.lat)<1e-10 && Math.abs(point.lng-s.lng)<1e-10,s.id);
  }
  for (const [x,y] of [[0,0],[1,1],[0.5,0.5],[0.075,0.965],[0.925,0.04]]) {
    const p=position(coordinates({x,y}));
    assert.ok(Math.abs(p.x-x)<1e-10 && Math.abs(p.y-y)<1e-10);
  }
  assert.ok(position({lat:55,lng:-3}).y<position({lat:54,lng:-3}).y);
  assert.ok(position({lat:55,lng:-3}).x>position({lat:55,lng:-4}).x);
});

test('postcode submission normalises input and keeps invalid or BT lookups off the network', async t => {
  const request=t.mock.method(globalThis,'fetch',async ()=>Response.json({
    result:{postcode:'BB8 0HY',latitude:53.856798,longitude:-2.167686}
  }));
  assert.equal(postcode(' m1  1Ae '),'M11AE');
  assert.equal(postcode('sw1a1aa'),'SW1A1AA');
  for (const input of ['','M1','BB8 0H','Colne','BB8/0HY','<script>']) {
    assert.equal(postcode(input),'');
    await assert.rejects(locate(input),/town/i);
  }
  await assert.rejects(locate(postcode('bt1 5gs')),/town/i);
  assert.equal(request.mock.callCount(),0);
  const signal=new AbortController().signal;
  const pin=await locate(postcode(' bb8 0hy '),signal);
  assert.deepEqual(pin,{name:'BB8 0HY',lat:53.856798,lng:-2.167686,postcode:true});
  assert.equal(request.mock.callCount(),1);
  const [url,options]=request.mock.calls[0].arguments;
  assert.equal(url,'https://api.postcodes.io/postcodes/BB80HY');
  assert.equal(options.signal,signal);
  checkNearest(pin,'2000357541',0.101023);
});

test('lookup errors and missing or out-of-range coordinates never become a pin', async t => {
  let response;
  t.mock.method(globalThis,'fetch',async ()=>response);
  for (const [status,pattern] of [[404,/not found/i],[503,/unavailable/i]]) {
    response=new Response(null,{status});
    await assert.rejects(locate('M11AE'),pattern);
  }
  for (const result of [null,{}, {latitude:null,longitude:0}, {latitude:0,longitude:0},
    {latitude:54,longitude:5}, {latitude:62,longitude:-3}]) {
    response=Response.json({result});
    await assert.rejects(locate('M11AE'),/postcode or town/i);
  }
});

test('short labels identify the street or venue and preserve the full supplier address', () => {
  for (const [id,title,context] of [
    ['2000204191','2 Gordon Street','Colne, BB8 0NE'],
    ['2000357541','A56 Craddock Road','Colne, BB8 0HS'],
    ['1234852220','Norfolk Street','Colne, BB8 9HY'],
    ['1234852536','Corporation Street','Colne, BB8 8LU'],
    ['1234934675','Great Ancoats Street','M4'],
    ['1235198187','Princes Street','Edinburgh, EH2'],
    ['op-botanic-avenue-screen','Botanic Avenue','Belfast'],
    ['1235192086','Tesco Fraserburgh','South Harbour Road, AB43']
  ]) assert.deepEqual(screenLabel(byId.get(id)),{title,context});
  for (const screen of screens) {
    const {address}=screen;
    const {title,context}=screenLabel(screen);
    assert.ok(title.trim() && title.length<=36 && context.trim(),screen.id);
    assert.doesNotMatch(title,/^(?:D48|D6|Screen|undefined|null)$/i);
    assert.equal(screen.address,address);
  }
});
