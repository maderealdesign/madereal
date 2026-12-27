import {miles} from './campaign.js';

// Square relief artwork uses a latitude-adjusted horizontal scale.
// Keep search, keyboard navigation and pointer placement in the same space.
const scale = lat=>Math.cos(lat*Math.PI/180)/12.3;
export function position({lat,lng}) {
  return {x:.5+(lng+3.25)*scale(lat),y:(61.45-lat)/12.3};
}
export function coordinates({x,y}) {
  const lat=61.45-y*12.3;
  return {lat,lng:(x-.5)/scale(lat)-3.25};
}
export function nearest(screens,point) {
  let screen=null,distance=Infinity;
  for(const candidate of screens) {
    // One degree of latitude alone is over 69 miles.
    if(Math.abs(candidate.lat-point.lat)*68>distance)continue;
    const next=miles(point,candidate);
    if(next<distance || (next===distance && candidate.id<screen.id)) {
      screen=candidate;
      distance=next;
    }
  }
  return {screen,distance};
}
export function ranked(screens,point) {
  // Measure once per screen. Only sort the new rows so campaign selections
  // keep their original screen references and directory order.
  const rows=Array.from(screens,screen=>({screen,distance:miles(point,screen)}));
  return rows.sort((a,b)=>a.distance-b.distance ||
    (a.screen.id<b.screen.id ? -1 : a.screen.id>b.screen.id ? 1 : 0));
}
export function postcode(value) {
  const code=value.replace(/\s/g,'').toUpperCase();
  return /^[A-Z]{1,2}\d[A-Z0-9]?\d[A-Z]{2}$/.test(code)?code:'';
}
export async function locate(code,signal) {
  code=postcode(code);
  if(!code||code.startsWith('BT'))throw Error('Use a town name for this location.');
  const res=await fetch('https://api.postcodes.io/postcodes/'+encodeURIComponent(code),{signal});
  if(res.status===404)throw Error('Postcode not found. Check it or try a town.');
  if(!res.ok)throw Error('Postcode lookup unavailable. Try a town or move the pin.');
  const {result}=await res.json();
  const {latitude:lat,longitude:lng,postcode:name}=result||{};
  if(!Number.isFinite(lat)||!Number.isFinite(lng)||lat<49.15||lat>61.45||lng < -9||lng>2.2)throw Error('Try a UK postcode or town.');
  return {lat,lng,name,postcode:true};
}
