const mile = 1609.344;
const rad = Math.PI/180;
const earth = 6371000;
export function miles(a,b) {
  const dy = Math.sin((b.lat-a.lat)*rad/2);
  const dx = Math.sin((b.lng-a.lng)*rad/2);
  return 2*earth/mile*Math.asin(Math.sqrt(dy*dy+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*dx*dx));
}
export function edgeOf(area) {
  const arc = area.radius*mile/earth;
  const latitude = area.lat*rad;
  return [Math.asin(Math.sin(latitude)*Math.cos(arc))/rad,
    area.lng+Math.atan2(Math.sin(arc),Math.cos(arc)*Math.cos(latitude))/rad];
}
export function getScreens(directory) {
  const screens=directory.items.map(([id,fmt,owner,address,lat,lng,setting,source,check])=>({
    id,format:'D'+fmt,owner:directory.owners[owner],address,lat,lng,
    environment:directory.settings[setting],source,check
  }));
  const first=new Map();
  for(const s of screens) {
    const point=s.lat+','+s.lng;
    const other=first.get(point);
    if(!other)first.set(point,s);
    else if(other.owner!==s.owner || other.sharedOwner)s.sharedOwner=other.sharedOwner=true;
  }
  return screens;
}
export class Campaign {
  constructor(screens) {
    this.screens=screens;
    this.picks=new Set();
    this.exclusions=new Set();
    this.areas=[];
    this.formats=new Set(['D48','D6']);
    this.owner='';
    this.frequency=1;
    this.periods=1;
    this.filter();
  }
  filter() {
    this.matching=this.screens.filter(s=>this.formats.has(s.format) && (!this.owner || this.owner===s.owner));
    this.calculate();
  }
  calculate() {
    // Filters act on areas, while explicit choices survive moving and filtering.
    this.selected=new Set(this.picks);
    for(const area of this.areas) {
      area.hits=0;
      for(const screen of this.matching) {
        if (Math.abs(area.lat-screen.lat)>area.radius/68 || this.exclusions.has(screen)) continue;
        if (miles(area,screen)<=area.radius) {
          this.selected.add(screen);
          area.hits++;
        }
      }
    }
  }
  toggle(s) {
    if (this.selected.has(s)) {
      this.picks.delete(s);
      if(this.areas.some(area=>miles(area,s)<=area.radius)) this.exclusions.add(s);
    } else {
      this.exclusions.delete(s);
      this.picks.add(s);
    }
    this.calculate();
  }
  include(list) {
    for (const s of list) {this.exclusions.delete(s); this.picks.add(s)}
    this.calculate();
  }
  clear() {
    this.areas.length=0;
    this.exclusions.clear();
    this.picks.clear();
    this.calculate();
  }
  get rate() {return 300*this.frequency}
  get total() {return this.selected.size*this.rate*this.periods}
  get weeks() {return this.periods*2}
  get schedule() {return this.frequency===2?'Double frequency':'Standard'}
}
export function street(s) {
  const point=s.id==='2000204191'?'53.85890891,-2.16291929':`${s.lat},${s.lng}`;
  const heading=s.id==='2000204191'?'&heading=30.737&pitch=-2.77&fov=65':'';
  return 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+encodeURIComponent(point)+heading;
}
function cell(v) {
  const t=String(v??'');
  return '"'+(/^[\s]*[=+\-@]/.test(t)&&typeof v==='string'?"'":'')+t.replaceAll('"','""')+'"';
}
export function csv(c) {
  const lines=[['Screen ID','Format','Provider','Address / site','Environment','Latitude','Longitude','Street View','Position note','Frequency','Weeks','Estimated GBP per screen'].map(cell).join(',')];
  for(const s of c.selected) {
    lines.push([s.id,s.format,s.owner,s.address,s.environment,s.lat,s.lng,street(s),
      s.check?'Check location with owner (difference '+s.check+' m)':s.sharedOwner?'Several providers at this point. Confirm screen IDs.':'Indicative',c.schedule,c.weeks,c.rate*c.periods].map(cell).join(','));
  }
  return '\uFEFF'+lines.join('\r\n')+'\r\n';
}
