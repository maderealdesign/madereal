// Display only. Set textContent, and keep the full supplier address for details/exports.
const road = /\s(?:street|st(?!\s+.+\s+(?:road|rd|street|lane|way|place|avenue|square|hill)\b)|rd|road|avenue|ave|lane|ln|way|square|sq|place|hill|drive|parade|grove|terrace|boulevard|parkway|crescent|roundabout|crossroads|quay)\b(?!\s+(?:road|rd|street|lane|way|place|avenue|square|hill)\b)/i;
const position = /^(?:o\/?s|opp(?:osite)?|outside|adj(?:acent)?|junction|jcn|jct|nr|c\/o|s\/o|near|before|after|behind|by|ifo|fcg|between|facing|platform|entrance|exit|gate|concourse|hall|overbridge|subway|upper mall|lower mall|ground|floor|level|dir|right|left|top|bottom|booking|[nsew] of|\d+m)\b/i;
const compact = s => s.replace(/\s*\([^)]*(?:\)|$)/g,'').replace(/[).\s]+$/,'').trim();
const locality = s => s && s.length <= 28 && !position.test(s) && !/\d|\/|\b(?:entry|stairs|towards|store|gateline|staircase|platforms?|level|corner|jct|jcn|adj|nr|near|btwn|cnr|opp|after)\b/i.test(s);

function nice(text) {
  return text
    .replace(/\bSTN\b\.?/gi,'Station').replace(/\bS\/C\b/g,'Shopping Centre')
    .replace(/\bRD\b\.?/gi,'Road').replace(/\bSt\.?$/i,'Street')
    .replace(/\bSainsburys\b/gi,'Sainsbury’s')
    .replace(/\b[A-ZÀ-ÖØ-Þ]{2,}\b/g, w =>
      /^(?:MFG|BP|KFC|HSBC|UK|BT|NHS|BHS|TSB|ATM|NE|SE|NW|SW|JD|TK|LU|LUL)$/.test(w) ? w : w[0]+w.slice(1).toLowerCase())
    .replace(/([a-z])['’]S\b/g,'$1’s')
    .replace(/\s+(Of|The|Upon|And|On|At|In)\s+/g, m => m.toLowerCase());
}

export function screenLabel({ address='', environment='', format='', id='' }) {
  const parts = String(address||'').replace(/\s+/g,' ').split(',').map(x=>x.trim()).filter(Boolean);
  const postcode = parts.length>1 && /^[A-Z]{1,2}\d[\dA-Z]?(?:\s*\d[A-Z]{2})?$/i.test(parts.at(-1))
    ? parts.pop().toUpperCase().replace(/(\d)(\d[A-Z]{2})$/,'$1 $2') : '';
  const first = parts.shift() || '';
  let title = first
    .replace(/^\((?:DF|WB|CM|H&S|LR|EB|NB|SB)\s*\)\s*[-–]?\s*/i,'')
    .replace(/^(?:INLINK\s*UK|SHUB|VM|D48|D6)\b\s*[-–]?\s*/i,'')
    .replace(/^(?:Pavement|Land)\s+(?:at\s+)?/i,'')
    .replace(/^(?:lying )?(?:on |to )?(?:the )?(?:north|south|east|west)(?:ern| ?west| ?east)?\s+(?:side )?of\s+/i,'')
    .replace(/^\(?\s*(?:O\/?S|outside|adj(?:acent)?(?: to)?|corner of|jcn|jct|(?:the )?junction of)\b\.?\s*/i,'')
    .replace(/^No\.?\s*(?=\d)/i,'').replace(/^(\d+)\s+-\s+(?=\d)/,'$1-')
    .replace(/\s+(?:FCG|JCN|O\/?S|IFO|J\/?[CW]|opp(?:osite)?|adj(?:acent)?|corner of|junction of|C\/O|outside|D6|D48)\b.*$/i,'');
  if (title.length<=3 && /o\/?s\s/i.test(first)) title=first.split(/o\/?s\s/i).at(-1);
  if (environment !== 'Motorway services') title = compact(title);
  const places = parts.map(s=>compact(s.split(/\s+[-–]\s+/)[0])).filter(locality);
  const [left, right] = title.split(/\s+[–-]\s+/);
  if (right) {
    const second = /^D6\s/i.test(first) || (road.test(right) && !road.test(left));
    title = second ? right : left;
    if (second && locality(left)) places.push(left);
  }
  if (/^Manchester Piccadilly (?:STN|Station)\b/i.test(title)) {
    title = title.replace(/^Manchester /i,'');
    places.push('Manchester');
  }
  if (/^(?:Sainsbury['’]?s|Asda|Tesco|Waitrose|Morrisons|[AB]\d+|\d+|Retail Park)$/i.test(title)
      || /^(?:Footpath|south of|north of)\b/i.test(title) || title.length<=3 || position.test(title)) {
    const candidate = parts.find(s=>road.test(s) && !position.test(s));
    if (candidate) title = compact(candidate);
  }
  // Unpunctuated addresses often repeat the shop's town name or include directions.
  const store = title.match(/^(Asda|Sainsburys) (.{3,21}?) .+ \2$/i);
  if (store) title = store[1]+' '+store[2];
  const street = title.match(road);
  if (street && !/station|stn|shopping centre|retail park|supermarket/i.test(title)
      && !/^(?:Asda|Sainsburys|Tesco|Waitrose|Morrisons)\b/i.test(title)) {
    const cut=street.index+street[0].length;
    const tail=title.slice(cut).trim();
    if (tail && (title.length>30 || !parts.length || position.test(tail)) && !/^[(&.\/-]/.test(tail)) {
      title=title.slice(0,cut);
      if (locality(tail) && !road.test(tail)) places.unshift(tail);
    }
  }
  const display = nice((title||first).trim()).replace(/^[a-z]/, c=>c.toUpperCase());
  const place = places.filter(s=>nice(s).toLowerCase()!==display.toLowerCase()).at(-1) || '';
  return {
    title: display.length>36 ? display.slice(0,35).replace(/\s+\S*$/,'')+'…' : display || format || 'Screen',
    context: [nice(place),postcode].filter(Boolean).join(', ') || environment || String(id)
  };
}
