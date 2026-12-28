import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import price from './price.json';

// Recut Frost's five original gates in satin ceramic, lime enamel and steel.
export async function stations(T,scene,ice,random,small,level,breathe){
  const {PI,sin,cos,abs,max,min}=Math,TAU=PI*2;
  const V=T.Vector3,stops=[];
  const group=(par,x=0,y=0,z=0)=>{
    let o=new T.Group();par.add(o);o.position.set(x,y,z);return o;
  };
  function stop(){
    const o=group(scene,0,0,-27*stops.length);
    const state={o,parts:[],motion:[]};stops.push(state);return state;
  }
  function piece(s,x,y,z,anchor=.5){
    const o=group(s.o,x,y,z);
    const a=random()*TAU,b=random();
    const drift=new V((x*.48+cos(a)*.61)*1.7, .79+3.2*b, (random()-.674)*4.7);
    const turn=new V(random()-.54,random()-.55,random()-.48).multiplyScalar(3.5);
    s.parts.push({o,x,y,z,anchor,a,b,drift,turn});return o;
  }
  function shape(o,g,k=0,x=0,y=0,z=0){
    const m=new T.Mesh(g,ice);m.position.set(x,y,z);o.add(m);
    const a=new Float32Array(g.attributes.position.count);a.fill(k);
    g.setAttribute('kind',new T.BufferAttribute(a,1));return m;
  }
  function box(o,w,h,d,k=0,x=0,y=0,z=0,r=.052){
    return shape(o,new RoundedBoxGeometry(w,h,d,small?1:2,min(r,w*.44,h*.44,d*.44)),k,x,y,z);
  }
  function slab(o,path,d,k=0,x=0,y=0,z=0,b=.036){
    const s=Array.isArray(path)?new T.Shape(path.map(([x,y])=>new T.Vector2(x,y))):path;
    const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:small?2:3,curveSegments:s.resolution||13});
    g.translate(0,0,-d/2+b);g.deleteAttribute('uv');
    const q=mergeVertices(g);
    return shape(o,q,k,x,y,z);
  }
  function circle(o,r,d,k,x=0,y=0,z=0,bevel=.027){
    const s=new T.Shape();
    s.absarc(0,0,r-bevel,0,TAU,false);
    return slab(o,s,d,k,x,y,z,bevel);
  }
  function arc(o,r,w,a,b,d,k=0,x=0,y=0,z=0,bevel=.037){
    const s=new T.Shape();
    s.resolution=max(3,Math.ceil((b-a)*3));
    s.absarc(0,0,r+w/2-bevel,a,b,false);
    s.absarc(0,0,r-w/2+bevel,b,a,true);
    s.closePath();return slab(o,s,d,k,x,y,z,bevel);
  }
  function stone(s,x,y,w,h,d=.81,z=0,k=0,anchor=.5){
    const o=piece(s,x,y,z,anchor);
    box(o,w,h,d,k);
    box(o,w+.035,h+.048,d*.59,1,0,0,0,.019);return o;
  }
  function arch(s,x,y,r,w,a,b,j,d=.81,z=0,k=0){
    for(let i=0;i<j;i++){
      const start=a+(b-a)*i/j,end=a+(b-a)*(i+1)/j;
      const cx=cos((start+end)/2)*r,cy=sin((start+end)/2)*r;
      const o=piece(s,x+cx,y+cy,z,.77);
      arc(o,r,w,start+.053/r,end-.053/r,d,k,-cx,-cy);
      arc(o,r,w-.047,start+.007/r,end-.007/r,d*.58,1,-cx,-cy,0,.01);
    }
  }
  // The first gate is laid out like real masonry. Horizontal beds
  // and radial joints are all physically separate, including the nine.
  {
    await breathe();
    const s=stop();
    for(let i=0;i<3;i++)stone(s,-2.118+i*.545,.155,.526,.411,.884,0,0,.14);
    stone(s,-2.01,.607,.423,.453,.804);
    stone(s,-1.958,1.052,.953,.39,.82);
    stone(s,-2.01,1.502,.423,.468);
    arch(s,-1.551,1.748,.459,.426,0,PI,4);
    stone(s,-1.091,1.656,.438,.187);
    for(let i=0;i<4;i++)stone(s,-.041,.252+i*.536,.487,.507,.868,0,0,.24+.142*i);
    const top=piece(s,-.238,2.057,0,.79);
    slab(top,[[-.43,-.428],[-.107,.321],[.392,.321],[.392,.077],[-.003,.077],[-.098,-.428]],.831);
    box(top,.413,.069,.592,1,.179,.026);
    arch(s,1.43,1.66,.55,.447,0,TAU,7,.838);
    stone(s,1.975,1.103,.441,.64,.82,-.077);
    stone(s,1.975,.715,.441,.225,.82,-.077);
    arch(s,1.43,.714,.55,.433,PI+.092,TAU,4,.826,-.077);
  }
  {
    // A handset with a sprung coil. The dial and receiver form
    // the entrance to the next section of the flight.
    await breathe();
    const s=stop();
    const base=piece(s,0,.225,0,.19);
    box(base,3.66,.478,1.476,0);
    box(base,3.52,.058,1.332,1,0,.242);
    const casing=piece(s,0,1.16,-.02,.63);
    slab(casing,[[-1.668,-.627],[1.668,-.627],[1.149,.003],[.957,.65],[-.957,.65],[-1.149,.003]],1.137,3,0,0,0,.084);
    const dial=piece(s,0,1.13,.609,.82);
    circle(dial,.746,.199,2);
    circle(dial,.693,.153,1,0,0,.047);
    circle(dial,.63,.161,0,0,0,.077);
    for(let i=0;i<10;i++){
      const a=.06+i*.543;
      circle(dial,.083,.041,2,.489*cos(a),.489*sin(a),.164,.009);
    }
    circle(dial,.334,.103,2,0,0,.167);
    circle(dial,.265,.096,1,0,0,.206);
    circle(dial,.213,.134,0,0,0,.217);
    const handset=piece(s,0,2.144,.065,.94);
    const h=new T.Shape();
    h.moveTo(-1.867,-.053);h.quadraticCurveTo(-1.811,.661,0,.661);
    h.quadraticCurveTo(1.811,.661,1.867,-.053);h.lineTo(1.181,-.198);
    h.quadraticCurveTo(.974,.218,0,.203);h.quadraticCurveTo(-.974,.218,-1.181,-.198);
    h.closePath();
    slab(handset,h,.756,0,0,0,0,.081);
    for(const sign of [-1,1]){
      box(handset,.913,.631,.903,0,1.531*sign,-.045,0,.15).rotation.z=-sign*.216;
      box(handset,.944,.113,.917,1,1.494*sign,-.342,0).rotation.z=-sign*.216;
      box(handset,.887,.162,.868,2,1.469*sign,-.436,0).rotation.z=-sign*.216;
      const fork=piece(s,.804*sign,1.994,-.103,.54);
      box(fork,.238,.452,.463,3);
    }
    const coils=[];
    for(let i=0;i<=260;i++){
      const u=i/260;
      coils.push(new V(-1.665-.347*sin(u*PI)+.091*cos(29*PI*u),1.81-u*1.587,.184+.102*sin(29*PI*u)));
    }
    const cord=piece(s,0,0,0,0);
    shape(cord,new T.TubeGeometry(new T.CatmullRomCurve3(coils),201,.04,7),2);
    s.motion.push((t,a,f)=>{
      handset.position.y+=.089*sin(t*1.63)+a*.36;
      handset.rotation.z+=.034+.026*cos(t*26)*max(0,cos(3*t))+.126*a;
      dial.rotation.z-=1.175*a;
      cord.scale.y*=1.+a*.099+.034*sin(t*1.63);
    });
  }
  {
    // A letter rises from between two plates, with a deep-cut folded seal.
    await breathe();
    const s=stop();
    for(let sign of [-1,1]){
      const side=piece(s,1.14*sign,1.046,0,.48);
      slab(side,[[-.915*sign,1.071],[.923*sign,1.071],[.923*sign,-.987],[-.922*sign,-.987]],.672,3,0,0,-.46);
      slab(side,[[.905*sign,.927],[.904*sign,-.934],[-.506*sign,.011]],.386,0,0,0,.259);
    }
    const flap=piece(s,0,.478,.272,.38);
    slab(flap,[[-1.927,-.434],[0,.837],[1.927,-.434]],.414,0);
    const top=piece(s,0,1.592,.267,.78);
    slab(top,[[-1.976,.509],[0,-.675],[1.976,.509]],.492,0);
    const panel=piece(s,0,2.142,-.32,.93);
    box(panel,3.455,1.211,.156,3);
    for(let j=0;j<3;j++)box(panel,1.736+.341*j,.051,.077,2,-.61+.17*j,.363-j*.212,.073);
    for(let sign of [-1,1]){
      const seam=piece(s,sign*1.033,1.487,.403,.714);
      box(seam,2.42,.076,.133,1).rotation.z=.546*sign;
    }
    const seal=piece(s,0,.941,.536,.924);
    circle(seal,.398,.206,2);
    circle(seal,.346,.17,1,0,0,.065);
    circle(seal,.29,.209,3,0,0,.083);
    const pound=new T.Shape();
    price[0][1][0].forEach((pt,i)=>{
      const v=pt.map((val,j)=>(val-(j%2?350:308))*.000528);
      if(i===0)pound.moveTo(...v);
      else if(v.length===4)pound.quadraticCurveTo(...v);
      else pound.lineTo(...v);
    });
    slab(seal,pound,.026,2,0,0,.202,.005);
    s.motion.push((t,a,f)=>{
      panel.position.y+=a*.493+.046*sin(t*.81);
      top.rotation.x-=.063*a;
      seal.position.z+=.072*a;
      seal.rotation.y+=.146*sin(t*.56);
    });
  }
  {
    await breathe();
    const s=stop();
    arch(s,0,2.037,1.03,.655,-.776,PI+.776,9,.886);
    for(let sign of [-1,1]){
      const foot=piece(s,sign*.41,.719,0,.43);
      const tip=[[-.391,-.701],[.567,.39],[.114,.806],[-.398,.295]];
      slab(foot,tip.map(([x,y])=>[x*sign,y]),.88,0,0,0,0,.023);
      box(foot,1.401,.054,.693,1,.137*sign,-.098).rotation.z=.838*sign;
    }
    const core=piece(s,0,2.037,-.139,.78);
    arc(core,.68,.093,0,TAU,.293,1,0,0,0,.021);
    for(let i=0;i<21;i++){
      const t=i/20,z=t*6,x=sin(t*5)*.759;
      const bead=piece(s,x,level(x,z)+.009,z,.26);
      box(bead,.053,.063,.169,0,0,.016,0,.012).rotation.y=.6*cos(t*5);
    }
    s.motion.push((t,a,f)=>core.rotation.y+=.34*a);
  }
  {
    // Five report columns with a continuous chrome trace.
    await breathe();
    const s=stop(),path=[];
    const tops=[.66,1.43,1.147,2.044,2.86];
    const blocks=[],crown=[],beams=[];
    for(let i=0;i<tops.length;i++){
      const x=(i-2)*.89,h=tops[i];
      const o=piece(s,x,h/2,0,.59);
      box(o,.772,h,.891,0);
      box(o,.798,.087,.917,1,0,h/2-.032,0,.032);
      box(o,.748,.036,.909,1,0,-h/2+.042,0,.011);
      const ledge=piece(s,x,h*.41,-.457,.48);
      box(ledge,.233,h*.838,.353,0);
      const pt=new V(x,h+.348,.62);
      const node=piece(s,pt.x,pt.y,pt.z,.86);
      circle(node,.142,.144,2);circle(node,.104,.15,1,0,0,.028);
      path.push(pt);blocks.push(o);crown.push(node);
    }
    for(let j=0;j<4;j++){
      const a=path[j],b=path[j+1];
      const beam=piece(s,(a.x+b.x)/2,(a.y+b.y)/2,.616,.884);
      beams.push(beam);
      box(beam,a.distanceTo(b),.055,.054,1).rotation.z=Math.atan2(b.y-a.y,b.x-a.x);
    }
    s.motion.push((t,a,f)=>{
      const rise=blocks.map((o,j)=>{
        const dy=(.128*sin(t*2.-j)+.177)*a;
        o.scale.y*=1+dy/tops[j];o.position.y+=dy/2;
        crown[j].position.y+=dy;
        return dy;
      });
      beams.forEach((o,j)=>{
        const delta=rise[j+1]-rise[j];
        const edge=path[j+1].clone().sub(path[j]);
        o.position.y+=(rise[j+1]+rise[j])/2;
        o.rotation.z+=Math.atan2(edge.y+delta,edge.x)-Math.atan2(edge.y,edge.x);
        const start=edge.length();edge.y+=delta;o.scale.x*=edge.length()/start;
      });
    });
  }
  function batch(g){
    const parts=[];
    for(const m of [...g.children]){
      if(!m.isMesh){batch(m);continue}
      const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry;
      geo.deleteAttribute('uv');m.updateMatrix();geo.applyMatrix4(m.matrix);
      parts.push(geo);g.remove(m);
    }
    if(parts.length)g.add(new T.Mesh(mergeGeometries(parts),ice));
  }
  for(const s of stops){batch(s.o);await breathe()}
  return (p,t,a,x)=>{
    for(let i=0;i<5;i++){
      const s=stops[i],dp=p-i;
      s.o.visible=dp>-.84&&dp<.61;
      if(!s.o.visible)continue;
      s.o.position.y=.056;
      s.o.scale.setScalar(i===0?.864:1);
      for(const m of s.parts){
        const q=dp>0?T.MathUtils.smootherstep(dp,.169+.055*m.b,.512+.043*m.b):
          T.MathUtils.smootherstep(-dp,.154+.054*m.b,.717+.063*m.b);
        const near=1-Math.min(1,abs(m.x-x)*.322);
        // The dial, letter seal and chart stay mechanically attached while hovered.
        const loosen=i===0?.39:i===3?.35:0;
        const lift=loosen*m.anchor*(a*(.081+.14*near)*smoothY(m.y)+.016*(sin(t*.87+m.a)+1));
        const v=q+lift;
        const scatter=(1-T.MathUtils.smoothstep(q,.29,.91));
        m.o.visible=scatter>.003;
        m.o.scale.setScalar(scatter);
        m.o.position.set(m.x,m.y,m.z).addScaledVector(m.drift,v);
        m.o.rotation.set(m.turn.x*(q+.46*lift),m.turn.y*(q+.46*lift),m.turn.z*(q+.46*lift));
      }
      for(const f of s.motion)f(t,a,dp);
    }
  };
  function smoothY(y){return T.MathUtils.smoothstep(y,0,1.6);}
}
