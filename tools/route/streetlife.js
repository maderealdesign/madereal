// Made Real | cast miniature street furniture and vehicles. All dimensions in metres.
const W=0xf9f8f7, SH=0xe3e0da, GL=0xb3b3af, GL2=0x989a99, DARK=0x545758, TRIM=0x777975;
const TAU=2*Math.PI, {cos,sin}=Math;
function workshop(T){
  const group=new T.Group(),mats=new Map(),unit=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0);
  function add(g,c,x=0,y=0,z=0){
    if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:c===GL||c===GL2?.33:.78}));
    const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);group.add(m);return m;
  }
  function box(c,x,y,z,w,h,d){const m=add(unit,c,x,y,z);m.scale.set(w,h,d);return m}
  function rod(c,a,b,r,q=r,n=6){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.sub(A),m=add(new T.CylinderGeometry(q,r,D.length(),n),c);
    m.position.copy(A).addScaledVector(D,.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.normalize());return m;
  }
  function puff(c,x,y,z,w,h,d,g=ball){const m=add(g,c,x,y,z);m.scale.set(w,h,d);return m;}
  function panel(c,pts,z,d,b=0,n=1){
    const path=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
    const geo=new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:!!b,bevelSize:b,bevelThickness:b,bevelSegments:n});
    return add(geo,c,0,0,z-d/2);
  }
  return {group,add,box,rod,puff,panel};
}

// Add cuts to the die casting before tapering it. Splitting where the angle
// changes keeps the long side panels smooth across the wheel arches.
function crease(T,g,axis,cut){
  const pos=g.attributes.position;
  const points=[],A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
  for(let i=0;i<pos.count;i+=3){
    const triangle=[A.fromBufferAttribute(pos,i),B.fromBufferAttribute(pos,i+1),C.fromBufferAttribute(pos,i+2)];
    if(triangle.every(v=>v[axis]<=cut)||triangle.every(v=>v[axis]>=cut)){
      points.push(A.x,A.y,A.z,B.x,B.y,B.z,C.x,C.y,C.z);
      continue;
    }
    const lo=[],hi=[];
    for(let j=0;j<3;j++){
      const a=triangle[j],b=triangle[(j+1)%3];
      if(a[axis]<=cut)lo.push(a);
      if(a[axis]>=cut)hi.push(a);
      if((a[axis]-cut)*(b[axis]-cut)<0){
        const m=a.clone().lerp(b,(cut-a[axis])/(b[axis]-a[axis]));
        lo.push(m);hi.push(m);
      }
    }
    for(const polygon of [lo,hi]){
      for(let j=2;j<polygon.length;j++){
        for(const v of [polygon[0],polygon[j-1],polygon[j]])points.push(v.x,v.y,v.z);
      }
    }
  }
  const result=new T.BufferGeometry();
  result.setAttribute('position',new T.Float32BufferAttribute(points,3));
  result.setAttribute('uv',new T.BufferAttribute(new Float32Array(points.length/3*2),2));
  return result;
}

function motor(T,isVan,color,alt){
  const {group,box,panel,rod,add}=workshop(T),s=isVan,L=s?2.4:1.93,Z=s?.925:.811,R=s?.353:.316;
  const axle=[s?-1.53:-1.24,s?1.52:1.23], lip=R+.13;
  // Construct a single monocoque with notched doorsills and wheel arches.
  const profile=[[-L,.38]];
  for(const x of axle)for(let i=0;i<=12;i++)profile.push([x-lip*cos(i*Math.PI/12),.37+lip*sin(i*Math.PI/12)]);
  profile.push([L,.37],[L,s?1.94:1.03],...s?[[2.32,2.03],[-.89,2.03],[-1.09,1.94],[-1.71,1.28],[-2.26,1.1],[-L,.94]]:
    [[alt?1.78:1.43,alt?1.39:1.22],[alt?1.6:1.06,1.44],[.91,1.5],[-.41,1.5],[-.63,1.43],[-1.19,1.072],[-1.76,1.01],[-L,.91]]);
  const body=panel(color,profile,0,Z*2,.075,5);
  for(const [axis,cut] of [['x',-L+.367],['x',L-.367],['y',s?1.22:1.05]])body.geometry=crease(T,body.geometry,axis,cut);
  box(TRIM,0,.36,0,L*1.79,.145,Z*1.18);
  // Windscreen and rear window, raked to the body.
  function glass(a,b,width){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    box(GL,(a[0]+b[0])*.5,(a[1]+b[1])*.5,0,Math.hypot(dx,dy),.031,width).rotation.z=Math.atan2(dy,dx);
  }
  glass(...(s?[[-1.776,1.34],[-1.184,1.966]]:[[-1.21,1.158],[-.659,1.51]]),Z*1.91);
  if(!s)glass(...alt?[[2.003,1.087],[1.876,1.39]]:[[1.48,1.289],[1.88,1.137]],Z*1.87);
  const driver=s?[[-1.59,1.29],[-1,1.93],[-.27,1.93],[-.27,1.29]]:[[-1.07,1.11],[-.54,1.458],[-.055,1.458],[-.07,1.11]];
  const passenger=[[.025,1.11],[.044,1.457],[.925,1.457],[alt?1.46:1.02,alt?1.416:1.401],[alt?1.58:1.41,1.11]];
  for(const side of [-1,1]){
    const edge=(Z+.075)*side;
    const detail=(c,x,y,w,h,d=.011,out=0)=>box(c,x,y,edge+out*side,w,h,d);
    for(const win of s?[driver]:[driver,passenger])panel(GL,win,edge,.016,.014,1);
    for(const x of s?[-.173,-.035,1.52]:[0,.936]){
      if(s&&x<.5){
        const seam=color===W?GL:0xadb280;
        detail(seam,x,.829,.011,.782);
        detail(seam,x,1.58,.011,.72);
      }else if(s)detail(color===W?GL:0xadb280,x,1.038,.011,.335);
      else detail(GL,x,.78,.009,.555);
    }
    if(s){
      detail(color,-.926,1.227,1.374,.019,.035);
      panel(color,[[.055,1.3],[.055,1.917],[2.238,1.917],[2.238,1.3]],edge,.013,.025);
      detail(TRIM,1.52,1.14,1.44,.028,.025,.016);
      detail(DARK,.111,1.119,.061,.169,.035);
      detail(TRIM,-.36,1.16,.219,.053,.049);
      detail(color,.032,.304,1.998,.082,.08);
    }else detail(TRIM,.75,1,.145,.042,.019);
    detail(DARK,s?-.36:-.18,s?1.16:1,s?.172:.145,.039,.068);
    detail(s?TRIM:SH,0,.486,s?2.18:1.694,.081,.038);
    const mx=s?-1.45:-1,my=s?1.419:1.137;
    detail(TRIM,mx,my-.038,.103,.054,.142,.053);
    panel(color,[[mx-.054,my-.054],[mx-.036,my+.069],[mx+.035,my+.074],[mx+.044,my-.066]],edge+.162*side,.089,.035,2);
    detail(GL2,mx+.081,my,.013,.13,.139,.162);
    // Filleted wheels, rolled rims and moulded circumferential flares.
    for(const x of axle){
      const z=(Z-.05)*side;
      const wheel=(c,off,r,d,n=22)=>add(new T.CylinderGeometry(r,r,d,n),c,x,R,z+off*side).rotation.x=Math.PI/2;
      wheel(0xc1c1be,0,R*.944,.234);
      add(new T.TorusGeometry(R*.82,R*.18,6,24),0xd1d0cd,x,R,z+.073*side);
      wheel(GL2,.125,R*.644,.045);
      wheel(W,.14,R*.573,.044);
      wheel(GL,.166,R*.275,.026,12);
      wheel(W,.179,R*.194,.022,12);
      for(let i=0;i<7;i++){
        const a=TAU*i/7;
        box(GL2,x+R*.43*sin(a),R+R*.43*cos(a),z+.163*side,.043,.035,.009).rotation.z=-a;
      }
      add(new T.TorusGeometry(lip-.05,.023,5,18,Math.PI),color,x,.37,edge);
    }
  }
  const nose=-L-.079,tail=L+.076;
  box(s?TRIM:SH,nose,.476,0,.087,.201,1.95*Z);
  box(DARK,nose-.034,.417,0,.035,.048,Z*.853);
  box(s?TRIM:SH,tail,.454,0,.062,.165,Z*1.98);
  box(DARK,nose,s?.788:.723,0,.046,s?.278:.155,Z*.974);
  for(let j=0;j<3;j++)box(TRIM,nose-.031,.668+j*(s?.104:.052),0,.026,s?.025:.016,Z*.976);
  box(W,nose-.058,.541,0,.038,.115,.511);
  if(s){
    for(let i=-4;i<=4;i++)box(0x686967,nose-.024,.782,i*.095,.012,.273,.012);
    for(const side of [-1,1]){
      const crease=box(color,-1.993,1.275,side*.657,.549,.023,.031);
      crease.rotation.z=.314;
    }
  }
  box(TRIM,tail,.795,0,.018,.143,.558);
  box(W,tail+.016,.795,0,.022,.111,.509);
  for(const side of [-1,1]){
    const head=(col,w,h,d,out)=>{
      const light=box(col,nose-.005+out,s?.858:.806,Z*.727*side,w,h,d);
      light.rotation.set(-.106*side,.091*side,.07);
    };
    head(GL2,.135,.179,Z*.485,0);
    head(W,.137,.128,Z*.436,-.013);
    box(s?TRIM:SH,nose+.058,.475,side*(Z-.027),.17,.202,.17).rotation.y=side*.635;
    if(s){
      box(GL2,-1.772,1.397,.398*side,.025,.022,.651).rotation.x=.047;
      box(GL2,-1.782,1.37,.31*side,.022,.021,.34).rotation.x=.105;
    }
    box(GL2,tail,s?1.283:.964,Z*.91*side,.047,s?.817:.14,s?.108:.25);
    box(GL,tail+.02,s?1.12:1.0,Z*.91*side,.035,.077,s?.107:.23);
    box(GL2,nose-.039,.467,Z*.759*side,.046,.061,.138);
    box(W,nose-.061,.467,Z*.759*side,.018,.044,.113);
    if(s){
      const wrap=box(GL,nose+.133,.868,side*(Z-.027),.263,.149,.072);
      wrap.rotation.y=side*-.12;
    }
  }
  if(s){
    box(TRIM,tail,1.24,0,.011,1.524,.011);
    box(DARK,tail,1.1,.164,.065,.054,.185);
    for(const side of [-1,1]){
      box(color,tail,1.579,.423*side,.026,.702,.718);
      rod(TRIM,[-.847,2.168,side*.763],[2.163,2.168,side*.763],.032,.032,8);
    }
    // Nested aluminium extension ladder and two retaining straps.
    for(let stage=0;stage<2;stage++){
      const centre=.35+stage*.31, y=2.262+stage*.076;
      for(const z of [-.545,-.02])box(W,centre,y,z,3.445,.075,.05);
      for(let i=0;i<=10;i++)box(W,centre-1.549+.31*i,y,-.2825,.044,.038,.514);
    }
    for(const x of [-.719,1.989]){
      box(GL2,x,2.383,-.2825,.045,.019,.586);
      for(const z of [-.576,.011])box(GL2,x,2.303,z,.045,.168,.019);
    }
    for(const x of [-.762,.6,2.059]){
      box(TRIM,x,2.203,0,.074,.052,1.814);
      for(const side of [-1,1])box(DARK,x,2.145,side*.762,.185,.104,.104);
    }
  }
  // Tumblehome on the side glazing and tapered quarter panels.
  for(const m of group.children){
    m.updateMatrix();
    const g=m.geometry.clone().applyMatrix4(m.matrix),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const shoulder=Math.max(0,Math.min(1,(y-(s?1.22:1.05))/(s?.8:.45)));
      const taper=Math.max(0,(Math.abs(x)-L+.367)/.43);
      const narrowed=z*(1-shoulder*(s?.044:.115)-taper*(s?.043:.057));
      p.setXYZ(i,x,y,narrowed);
    }
    g.computeVertexNormals();
    m.geometry=g;m.position.set(0,0,0);m.quaternion.identity();m.scale.set(1,1,1);m.updateMatrix();
  }
  return group;
}
export function van(T,lime=true){return motor(T,true,lime?0xd8f675:W)}
export function car(T,variant=0){return motor(T,false,variant===2?0xe3e2df:W,variant%2!==0)}

function randomizer(seed){
  let value=13337+((seed*1234567)>>>0);
  return ()=>((value=(Math.imul(value,1664525)+1013904223)>>>0)/4294967296);
}

export function tree(T,seed=1){
  const {group,rod,add}=workshop(T), ran=randomizer(seed);
  const twig=0xe1dfdc, trunk=0xeceae7;
  // Each blade has an angular midrib and a sealed underside.
  const verts=[];
  function spray(x,y,z,r){
    for(let j=0;j<34;j++){
      const a=TAU*ran(), b=2*ran()-1,d=r*Math.cbrt(ran()), az=TAU*ran();
      const h=d*Math.sqrt(1-b*b);
      const cx=x+h*cos(a),cy=y+b*d*.95,cz=z+h*sin(a);
      const tilt=ran()*2.5-.9, l=.066+ran()*.083,w=l*(.484+ran()*.205);
      const ux=l*cos(az)*cos(tilt),uy=l*sin(tilt),uz=l*sin(az)*cos(tilt);
      const vx=w*sin(az),vz=-w*cos(az),k=.025;
      const A=[cx-ux,cy-uy,cz-uz],B=[cx+vx,cy-k,cz+vz],C=[cx+ux,cy+uy,cz+uz],D=[cx-vx,cy-k,cz-vz];
      verts.push(...A,...C,...B, ...C,...A,...D, ...B,...D,...A, ...D,...B,...C);
    }
  }
  let prev=[0,0,0];
  const rings=[];
  const yaw=ran()*TAU;
  for(let i=0;i<10;i++){
    const p=[i?.127*sin(i*.76+yaw):0,1.38+i*.389,i?.138*cos(i*.97+yaw):0];
    rod(trunk,prev,p,.123-i*.011,.117-i*.012,7);
    rings.push(p);prev=p;
  }
  // Rising birch leaders split into lateral sprays, with the crown tapering near its tip.
  for(let i=0;i<16;i++){
    const rank=i/15,[x0,y0,z0]=rings[Math.floor(rank*7.8)];
    const a=yaw+i*2.39996+ran()*.337;
    const reach=(1.28+.322*ran())*(1-.47*rank**3);
    const x=x0+cos(a)*reach,y=y0+1.07+ran()*.42,z=z0+sin(a)*reach;
    const joint=[x0+cos(a-.19)*reach*.48,y0+.64+ran()*.27,z0+sin(a-.19)*reach*.48];
    const fork=[x-.232*cos(a),y-.26,z-.232*sin(a)];
    rod(trunk,[x0,y0,z0],joint,.059-rank*.026,.037,5);
    rod(twig,joint,fork,.039,.018,5);
    for(let j=0;j<4;j++){
      const base=j<2?joint:fork,dir=a+[-1.14,1.14,-.7,.61][j],arm=j<2?.69:.35;
      const end=[base[0]+cos(dir)*arm,base[1]+.189+ran()*.339,base[2]+sin(dir)*arm];
      rod(twig,base,end,.021,.007,4);
      rod(twig,end,[end[0]+.225*cos(dir+1),end[1]+.283,end[2]+.225*sin(dir+1)],.012,.003,3);
      spray(...end,.335+ran()*.183);
    }
  }
  spray(...prev,.511);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();add(g,W);
  return group;
}

export function planter(T){
  const {group,box,rod,puff}=workshop(T),ran=randomizer(4);
  box(SH,0,.024,0,.622,.048,.622);
  box(W,0,.345,0,.678,.613,.678);
  box(GL,0,.655,0,.614,.01,.614);
  for(const i of [-1,1]){
    box(W,.325*i,.67,0,.052,.06,.702);box(W,0,.67,.325*i,.598,.06,.052);
  }
  rod(SH,[0,.64,0],[0,1.15,0],.043,.038);
  puff(W,0,1.168,0,.39,.39,.39,new T.IcosahedronGeometry(1,1));
  for(let j=0;j<86;j++){
    const a=2.39996*j,b=2*(j+.5)/86-1,d=.345+.024*ran(),h=d*Math.sqrt(1-b*b),r=.075+ran()*.04;
    puff(W,h*cos(a),1.168+d*b,h*sin(a),r,r*.975,r).rotation.set(b,a,b*a);
  }
  return group;
}

export function lamp(T){
  const {group,rod,add}=workshop(T);
  // Turned Victorian column with cast collars and a four-pane tapered lantern.
  const profile=[
    [.14,0],[.14,.063],[.115,.079],[.115,.135],[.098,.158],[.091,.624],[.106,.637],[.106,.683],
    [.091,.691],[.069,.756],[.073,.805],[.056,.811],[.045,3.131],[.068,3.151],[.068,3.18],
    [.052,3.192],[.045,3.346],[.073,3.39],[.062,3.434],[.085,3.48]
  ];
  add(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),12),SH);
  for(let i=0;i<8;i++){
    const a=i*TAU/8,x=.094*cos(a),z=.094*sin(a);
    rod(W,[x,.18,z],[x*.939,.62,z*.939],.008,.007,4);
  }
  rod(SH,[-.293,3.266,0],[.293,3.266,0],.022,.022,8);
  function cap(c,y,top,lo,hi){
    const m=rod(c,[0,y,0],[0,top,0],lo*Math.SQRT2,hi*Math.SQRT2,4);m.rotation.y=Math.PI/4;
  }
  cap(W,3.472,3.51,.117,.117);
  cap(0xe7e6e2,3.511,3.875,.089,.15);
  for(const x of [-1,1])for(const z of [-1,1])rod(W,[x*.09,3.5,z*.09],[x*.15,3.88,z*.15],.016,.016,5);
  cap(W,3.875,3.907,.188,.188);cap(SH,3.907,4.035,.178,.033);
  rod(W,[0,4.025,0],[0,4.074,0],.039,.026);
  add(new T.SphereGeometry(.042,8,5),W,0,4.09,0);
  return group;
}
