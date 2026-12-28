// All dimensions in metres. Joinery and stonework are modelled rather
// than printed, including the clock numerals, voussoirs and blinds.
function kit(T){
  const mats=new Map();
  const white=0xf9f8f7,glass=0xa6a6a4,recess=0x81817f,putty=0xe4e3e1,slate=0xeae9e7;
  const cube=new T.BoxGeometry(),pi=Math.PI;
  function add(p,g,c,x,y,z){
    if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.94}));
    const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);
    m.castShadow=m.receiveShadow=true;p.add(m);return m;
  }
  function box(p,c,x,y,z,w,h,d){
    const o=add(p,cube,c,x,y,z);o.scale.set(w,h,d);return o;
  }
  function group(p,x=0,y=0,z=0,rot=0){
    const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;p.add(g);return g;
  }
  function drum(p,c,x,y,z,r,h,n=12,top=r){
    return add(p,new T.CylinderGeometry(top,r,h,n),c,x,y,z);
  }
  function face(p,c,x,y,z,r,d,n=24){
    const g=drum(p,c,x,y,z,r,d,n);g.rotation.x=pi/2;return g;
  }
  function cut(p,c,x,y,z,verts,depth){
    const path=new T.Shape(verts.map(([u,v])=>new T.Vector2(u,v)));
    return add(p,new T.ExtrudeGeometry(path,{depth,bevelEnabled:false}),c,x,y,z);
  }
  function ring(p,c,x,y,z,r,w,d,from=0,to=pi,N=12){
    const pt=[];
    for(let j=0;j<=N;j++){
      const a=from+(to-from)*j/N;
      pt.push([r*Math.cos(a),r*Math.sin(a)]);
    }
    if(w<r)for(let j=N;j>=0;j--){
      const a=from+(to-from)*j/N;
      pt.push([(r-w)*Math.cos(a),(r-w)*Math.sin(a)]);
    }
    return cut(p,c,x,y,z,pt,d);
  }
  function arch(p,x,b,z,w,h,detail=0,paint=white){
    const g=group(p,x,b,z);
    const r=w*.5,y=h-r;
    box(g,recess,0,y/2,.017,w,y,.044);
    box(g,glass,0,y/2,.036,w-.105,y-.09,.034);
    ring(g,glass,0,y,.005,r,r,.042);
    ring(g,paint,0,y,.035,r+.125,.176,.132);
    for(const s of [-1,1]){
      box(g,paint,s*(r+.032),y/2,.093,.156,y,.157);
      box(g,paint,s*(r+.022),y,.112,.238,.131,.214);
    }
    box(g,paint,0,.013,.113,w+.46,.136,.266);
    box(g,paint,0,y,.088,w,.077,.092);
    if(detail===2){
      for(let i=0;i<8;i++)box(g,putty,0,(i+.48)*y/8,.067,w-.14,.068,.08).rotation.x=.316;
    }else{
      box(g,paint,0,y*.5,.067,.059,y,.082);
      box(g,paint,0,y*.494,.072,w,.071,.073);
      for(let i=1;i<4;i++){
        const a=i*pi/4;
        box(g,paint,.48*r*Math.cos(a),y+.48*r*Math.sin(a),.066,.949*r,.044,.047).rotation.z=a;
      }
    }
    if(detail){
      cut(g,paint,0,h-.077,.135,[[-.089,0],[.089,0],[.139,.276],[-.139,.276]],.112);
      for(const s of [-1,1])for(let j=1;j<4;j++){
        const a=pi/2+s*j*pi/8;
        box(g,paint,(r+.038)*Math.cos(a),y+(r+.038)*Math.sin(a),.147,.176,.028,.067).rotation.z=a;
      }
    }
    return g;
  }
  function sash(p,x,b,z,w,h,simple=false,paint=white){
    const f=group(p,x,b,z);
    box(f,recess,0,h/2,.017,w+.126,h+.107,.04);
    box(f,glass,0,h/2,.036,w-.043,h-.056,.037);
    for(const sign of [-1,1])box(f,paint,(w/2+.033)*sign,h/2,.068,.092,h+.181,.109);
    box(f,paint,0,h+.055,.072,w+.28,.144,.148);
    box(f,paint,0,.011,.101,w+.31,.136,.203);
    box(f,paint,0,.517*h,.077,w,.071,.077);
    box(f,paint,0,.5*h,.065,.042,h,.045);
    if(!simple){
      box(f,paint,0,h+.162,.106,w+.394,.065,.229);
      for(const s of [-1,1]){
        box(f,paint,s*.388*w,-.117,.087,.121,.142,.141);
        box(f,paint,0,h*(.513+s*.242),.065,w,.029,.047);
      }
    }
    return f;
  }
  function bay(p,x,y,z,w,h,paint=white){
    const g=group(p,x,y,z);
    const m=w*.535,dx=(w-m)/2,d=.44;
    box(g,paint,0,h/2,d*.46,m+.04,h+.217,d);
    sash(g,0,0,d,m,h,false,paint);
    for(const s of [-1,1]){
      const leaf=group(g,s*(w+m)*.25,0,d*.5,s*Math.atan2(d,dx));
      const w1=Math.hypot(dx,d);
      box(leaf,paint,0,h/2,-.07,w1,h+.203,.141);
      sash(leaf,0,0,0,w1-.137,h,true,paint);
    }
    for(const [b,q,l,c] of [[-.231,.161,.634,paint],[-.121,.083,.709,paint],[h+.148,.12,.723,paint],[h+.248,.083,.648,slate]]){
      box(g,c,0,b,l/2,m+.353,q,l);
      for(const sign of [-1,1]){
        const edge=group(g,sign*(w+m)*.25,b,d*.5,sign*Math.atan2(d,dx));
        box(edge,c,0,0,.018,Math.hypot(dx,d)+.288,q,(l-d)*1.5);
      }
    }
  }
  return {white,glass,recess,putty,slate,pi,add,box,group,drum,face,cut,ring,arch,sash,bay};
}

export function shop(T,variant=0,lime=false){
  const {white,glass,recess,putty,slate,pi,box,group,drum,face,cut,ring,arch,sash,bay}=kit(T);
  const root=new T.Group();
  const v=variant%4,c=lime?0xd8f675:white;
  const accent=lime?0xc0e359:putty;
  root.name=lime?'High Street • lime shop':'High Street '+v;
  const e=[7.11,7.36,6.91,7.19][v],rise=[1.319,1.101,1.666,1.416][v];
  const shopTop=3.62;
  // Continuous party walls, recessed shopfront, rusticated upper storey.
  box(root,c,0,e/2,-3.828,5.724,e,7.327);
  box(root,c,0,(shopTop+e)/2,-.117,5.888,e-shopTop,.234);
  for(let i=0;i<9;i++){
    const y=shopTop+.255+i*(e-shopTop-.372)/9;
    box(root,c,0,y,-.033,5.951,.027,.124);
  }
  for(const [y,w,h,d] of [[.159,5.94,.294,7.532],[3.523,5.952,.19,7.716],[3.655,5.989,.084,7.779],[e-.277,5.877,.121,7.593],[e-.083,5.966,.138,7.804],[e+.04,5.992,.107,7.951]]){
    box(root,c,0,y,-3.703,w,h,d);
  }
  for(let i=0;i<14;i++){
    const x=-2.721+.4187*i;
    box(root,c,x,e-.216,.108,.141,.205,.201);
    box(root,c,x,e-.303,.06,.082,.082,.158);
  }
  for(const sign of [-1,1]){
    for(let j=0;j<7;j++)box(root,c,sign*2.789,3.945+j*.419,-.044,j%2?.288:.387,.358,.241);
  }
  // Projecting bays and varied rhythms of tall sash windows.
  const top=4.217,h=e-top-.789;
  if(v===0){
    for(const sign of [-1,1])sash(root,sign*1.818,top,0,1.096,h,false);
    bay(root,0,top,-.012,1.906,h);
  }else if(v===1){
    for(const sign of [-1,1])bay(root,sign*1.365,top,0,2.116,h);
  }else if(v===2){
    for(let i=-1;i<=1;i++)arch(root,i*1.666,top-.121,0,1.126,h+.231,1);
  }else{
    for(let i=0;i<4;i++)sash(root,(i-1.5)*1.268,top+.021,0,.836,h);
  }
  const doorX=[0,-1.968,0,1.968][v];
  const displays=doorX?[[doorX<0?.704:-.704,3.617]]:[[-1.664,1.793],[1.664,1.793]];
  for(const [x,w] of displays){
    box(root,recess,x,1.47,-.099,w+.137,2.667,.086);
    box(root,glass,x,1.557,-.048,w,2.408,.031);
    box(root,c,x,.338,.028,w+.048,.458,.168);
    box(root,accent,x,.335,.106,w-.217,.266,.028);
    box(root,c,x,.335,.124,w-.294,.211,.029);
    box(root,c,x,.597,.067,w+.103,.085,.323);
    box(root,c,x,2.248,-.008,w,.099,.117);
    const n=w>2?4:v===2?3:2;
    for(let i=0;i<=n;i++){
      box(root,c,x+(i/n-.5)*w,1.636,-.011,i===0||i===n?.093:.048,2.144,.104);
    }
    for(let i=0;i<n;i++)box(root,c,x+((i+.5)/n-.5)*w,2.48,-.006,.036,.407,.069);
  }
  const door=group(root,doorX,0,-.105);
  box(door,recess,0,1.391,0,1.266,2.743,.083);
  box(door,c,0,1.384,.051,1.159,2.651,.067);
  box(door,glass,0,1.428,.092,.898,1.528,.033);
  box(door,glass,0,2.48,.09,.956,.329,.029);
  box(door,accent,0,.393,.083,.884,.359,.046);
  box(door,c,0,.394,.114,.741,.254,.028);
  box(door,c,0,2.249,.131,1.143,.086,.148);
  box(door,white,0,.0675,.241,1.397,.135,.648);
  box(door,white,0,1.918,.114,.885,.048,.087);
  box(door,recess,.486,1.21,.129,.038,.304,.076);
  face(door,putty,.486,1.112,.187,.051,.083,8);
  for(const x of [-2.724,2.724,doorX-.66,doorX+.66]){
    if(Math.abs(x)>2.5&&Math.abs(x)<2.7)continue;
    const w=Math.abs(x)>2.661?.355:.171;
    box(root,c,x,1.48,.033,w,2.846,.286);
    box(root,c,x,.337,.054,w+.111,.611,.339);
    box(root,c,x,.661,.083,w+.141,.093,.353);
    box(root,c,x,2.622,.083,w+.141,.136,.353);
    box(root,c,x,2.721,.063,w+.19,.071,.331);
  }
  box(root,c,0,3.125,.043,5.875,.742,.382);
  box(root,accent,0,3.129,.239,5.183,.536,.044);
  box(root,c,0,3.129,.255,5.086,.456,.046);
  box(root,c,0,3.466,.129,5.948,.106,.526);
  for(const sign of [-1,1]){
    const x=2.759*sign;
    box(root,c,x,3.101,.224,.396,.756,.258);
    face(root,accent,x,3.124,.369,.143,.079,12);
    face(root,c,x,3.124,.421,.101,.063,12);
  }
  function blind(center,width,count,reach){
    const fall=reach*.384,step=width/count;
    for(let i=0;i<count;i++){
      const x=center+((i+.5)/count-.5)*width;
      const fabric=i%2?white:lime?c:putty;
      box(root,fabric,x,2.796-fall*.5,.172+reach*.5,step+.001,.052,Math.hypot(reach,fall)).rotation.x=Math.atan2(fall,reach);
      const pts=[[-step/2,.037],[step/2,.037]];
      for(let j=0;j<=8;j++)pts.push([step*.5*Math.cos(j*pi/8),-.118-.131*Math.sin(j*pi/8)]);
      cut(root,fabric,x,2.786-fall,.16+reach,pts,.038);
    }
    for(const s of [-1,1]){
      box(root,c,center+s*(width*.5-.087),2.77-fall,reach*.5+.121,.044,.041,reach+.109);
    }
  }
  if(v===0)blind(0,5.316,15,1.124);
  if(v===1)blind(.696,3.862,11,.975);
  if(v===2)for(const s of [-1,1])blind(1.667*s,1.902,5,.81);
  if(v===3){
    box(root,c,0,2.764,.352,5.66,.128,.822);
    for(let i=-3;i<=3;i++)box(root,c,i*.896,2.552,.277,.075,.081,.641).rotation.x=-.683;
  }
  const rear=group(root,0,0,-7.488,pi);
  for(let i=-1;i<=1;i++){
    sash(rear,i*1.725,top,0,1.054,h,true);
    if(i)sash(rear,i*1.725,.821,0,1.063,1.857,true);
  }
  box(rear,putty,0,1.316,0,1.21,2.617,.113);
  box(rear,glass,0,1.821,.074,.9,.941,.041);
  box(rear,c,0,2.673,.096,1.513,.118,.316);
  for(const s of [-1,1]){
    const side=group(root,s*2.862,0,-3.766,s*pi/2);
    for(let i=-1;i<=1;i++){
      sash(side,i*2.174,top,-.006,.902,h-.123,true).scale.z=.608;
      sash(side,i*2.174,1.019,-.006,.907,1.645,true).scale.z=.608;
    }
    for(const u of [-3.524,3.524])box(side,c,u,e/2,.043,.087,e,.097);
  }
  // Gabled roof with ridge tiles, courses, chimney caps and four pots.
  const end=group(root,2.935,e,-3.723,-pi/2);
  cut(end,c,0,0,0,[[-3.722,0],[3.722,0],[0,rise]],5.87);
  const slope=Math.atan2(rise,3.861);
  for(const s of [-1,1]){
    box(root,slate,0,e+.083+rise*.5,-3.723+1.926*s,5.961,.126,Math.hypot(rise,3.865)).rotation.x=s*slope;
    for(let i=1;i<8;i++){
      const f=i/8;
      box(root,slate,0,e+.141+rise*(1-f),-3.723+3.853*s*f,5.957,.037,.08).rotation.x=s*slope;
    }
  }
  box(root,putty,0,e+rise+.135,-3.723,5.989,.132,.216);
  const ch=group(root,v%2?2.302:-2.292,e+rise-.051,-3.575);
  box(ch,c,0,0,0,.978,1.495,.632);
  box(ch,c,0,.48,0,1.04,.084,.697);
  box(ch,c,0,.718,0,1.125,.16,.739);
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.242;
    drum(ch,c,x,.986,0,.092,.389,8,.083);
    drum(ch,c,x,1.17,0,.109,.097,8);
    drum(ch,putty,x,1.222,0,.071,.014,8);
  }
  return root;
}

export function hall(T){
  const {white,glass,recess,putty,slate,pi,add,box,group,drum,face,cut,ring,arch,sash}=kit(T);
  const root=new T.Group(),ink=0x252625;
  root.name='Town Hall & Clock';
  const hall=group(root,-11.337,0,-4.456);
  box(hall,white,0,4.477,0,17.248,8.939,8.934);
  for(const [y,h,w] of [[.231,.45,.228],[.521,.107,.312],[4.166,.252,.125],[4.388,.121,.249],[8.423,.229,.139],[8.753,.162,.243],[8.941,.142,.381]]){
    box(hall,white,0,y,0,17.244+w,h,8.934+w);
  }
  for(const [x,z,a,n,step] of [[0,4.462,0,7,2.332],[0,-4.462,pi,7,2.332],[-8.62,0,-pi/2,3,2.406]]){
    const side=group(hall,x,0,z,a);
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*step;
      if(z>0&&u===0){
        arch(side,u,.435,.009,1.461,3.099,1);
        box(side,recess,0,1.668,.095,1.355,2.289,.068);
        for(const sign of [-1,1]){
          const x=sign*.328;
          box(side,white,x,1.677,.13,.611,2.259,.065);
          box(side,glass,x,2.012,.174,.45,1.307,.043);
          box(side,putty,x,.984,.173,.445,.535,.055);
          box(side,white,x,.984,.211,.367,.443,.043);
          box(side,white,x,2.26,.208,.45,.038,.041);
          box(side,recess,sign*.086,1.513,.227,.037,.344,.089);
        }
      }else arch(side,u,.749,.009,1.409,2.784,0);
      arch(side,u,4.933,.009,1.367,2.906,1);
      box(side,white,u,4.746,.063,1.432,.194,.103);
      box(side,putty,u,4.726,.104,1.13,.105,.059);
    }
    for(let j=0;j<=n;j++){
      const u=(j-n/2)*step;
      box(side,white,u,4.507,.047,.313,8.188,.194);
      for(const [h,b,w] of [[.48,.656,.537],[3.747,.134,.47],[4.659,.228,.495],[8.153,.266,.521],[8.35,.114,.663]]){
        box(side,white,u,h,.102,w,b,.276);
      }
      for(let k=0;k<7;k++)box(side,white,u,.927+k*.4,.111,.39,.348,.146);
    }
    for(let j=0;j<n*5;j++)box(side,white,(j-(n*5-1)*.5)*step/5,8.641,.069,.153,.199,.211);
  }
  const pitch=Math.atan2(1.852,4.6);
  for(const s of [-1,1]){
    box(hall,slate,0,9.865,2.291*s,17.49,.16,4.965).rotation.x=s*pitch;
    for(let j=1;j<9;j++)box(hall,slate,0,10.85-j*.203,.51*j*s,17.494,.074,.113).rotation.x=s*pitch;
  }
  box(hall,white,0,10.833,0,17.51,.17,.224);
  const gable=group(hall,8.674,8.933,0,-pi/2);
  cut(gable,white,0,0,0,[[-4.475,0],[4.475,0],[0,1.803]],17.348);
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const p=group(hall,side*(3.11+j*1.94),9.37,2.765);
    box(p,white,0,.491,0,1.092,1.459,.866);
    sash(p,0,.365,.419,.669,.709,true);
    cut(p,white,0,1.193,-.511,[[-.663,0],[.663,0],[0,.456]],1.044);
  }
  // The portico stands forward of the wing, with three arched openings.
  const front=group(hall,0,0,4.524);
  for(let j=0;j<3;j++)box(front,white,0,.092+j*.169,.709-j*.14,7.683-j*.293,.184,1.968-j*.279);
  for(const s of [-1,1])for(const offset of [.445,1.189]){
    const x=s*(2.057+offset);
    drum(front,white,x,4.478,.932,.199,7.821,12,.173);
    for(const [h,r,w] of [[.623,.287,.311],[.833,.24,.109],[8.022,.215,.118],[8.203,.299,.161]]){
      drum(front,white,x,h,.932,r,w);
    }
    box(front,white,x,8.331,.932,.578,.174,.61);
  }
  box(front,white,0,8.675,.513,7.532,.493,1.525);
  box(front,white,0,8.976,.531,7.87,.158,1.669);
  cut(front,white,0,9.042,-.17,[[-3.924,0],[3.924,0],[0,1.572]],1.632);
  cut(front,putty,0,9.229,1.427,[[-2.86,0],[2.86,0],[0,1.113]],.078);
  cut(front,white,0,9.286,1.455,[[-2.575,0],[2.575,0],[0,.982]],.083);
  for(const s of [-1,1])box(front,white,s*1.944,9.878,1.488,4.289,.141,.261).rotation.z=-s*.385;
  face(front,white,0,9.692,1.542,.402,.161);
  face(front,putty,0,9.692,1.642,.319,.081);
  face(front,white,0,9.692,1.695,.261,.066);
  // Rusticated tower and layered dressed stone cornices.
  const tower=group(root);
  box(tower,white,0,5.958,0,5.019,11.916,5.019);
  box(tower,white,0,13.777,0,4.681,4.428,4.681);
  for(const [y,r,h] of [[.245,5.438,.489],[.601,5.357,.225],[4.534,5.378,.223],[4.766,5.486,.144],[8.32,5.365,.226],[8.526,5.488,.126],[11.277,5.323,.232],[11.531,5.552,.226],[11.78,5.28,.231],[12.001,5.106,.132],[15.467,4.976,.173],[15.702,5.232,.242],[15.894,5.526,.151],[16.121,5.046,.239]]){
    box(tower,white,0,y,0,r,h,r);
  }
  function clock(p){
    // Layered stone bezel, enamel dial and raised Roman numeral strokes.
    face(p,white,0,0,.053,1.644,.199,48);
    face(p,putty,0,0,.175,1.536,.085,48);
    face(p,white,0,0,.223,1.44,.076,48);
    face(p,recess,0,0,.281,1.381,.053,48);
    face(p,white,0,0,.31,1.337,.055,48);
    const chars=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
    for(let j=0;j<60;j++){
      const mark=group(p,0,0,.347);mark.rotation.z=-pi*j/30;
      box(mark,ink,0,1.251,0,j%5?.013:.028,j%5?.044:.081,.018);
      if(j%5)continue;
      const str=chars[j/5];
      const space=c=>c==='I'?.078:.15;
      let x=-Array.from(str).reduce((s,c)=>s+space(c),0)/2;
      for(const letter of str){
        const mid=x+space(letter)*.5;
        if(letter==='I')box(mark,ink,mid,1.034,.003,.024,.24,.023);
        else for(const sign of [-1,1]){
          const dx=letter==='V'?.031*sign:0;
          box(mark,ink,mid+dx,1.034,.003,.024,.253,.023).rotation.z=sign*(letter==='V'?-.253:.442);
        }
        x+=space(letter);
      }
    }
    for(const [a,l,w] of [[-pi/3,.914,.057],[pi*11/36,.741,.087]]){
      const g=group(p,0,0,.386);g.rotation.z=a;
      cut(g,ink,0,0,.003,[[-w/2,-.176],[w/2,-.176],[w/2,l*.862],[0,l],[-w/2,l*.862]],.038);
    }
    face(p,ink,0,0,.433,.111,.074,16);
    face(p,white,0,0,.488,.042,.048,12);
  }
  for(let f=0;f<4;f++){
    const facePlane=group(tower,0,0,0,f*pi/2);
    const s=group(facePlane,0,0,2.505);
    arch(s,0,.245,0,2.526,3.804,1);
    box(s,putty,0,1.47,.048,2.277,2.504,.078);
    for(const sign of [-1,1]){
      box(s,white,sign*.569,1.442,.091,1.069,2.432,.081);
      box(s,glass,sign*.569,1.836,.15,.818,1.362,.041);
      box(s,putty,sign*.569,.715,.15,.813,.611,.049);
      box(s,white,sign*.569,.715,.182,.725,.513,.028);
      box(s,glass,sign*.132,1.227,.195,.054,.367,.091);
      for(let j=0;j<11;j++)box(s,white,sign*2.164,.885+j*.329,.018,j%2?.655:.751,.288,.193);
      box(s,white,sign*2.202,7.932,.039,.418,6.367,.233);
      box(s,white,sign*2.132,13.689,-.104,.341,3.533,.267);
      box(s,white,sign*2.132,15.271,-.063,.484,.19,.398);
      arch(s,sign*.798,5.158,.001,1.177,2.706,1);
    }
    sash(s,0,9.019,.013,1.489,1.744);
    for(let j=-5;j<=5;j++){
      box(s,white,j*.432,11.106,.069,.151,.224,.242);
      box(s,white,j*.418,15.574,.042,.149,.204,.212);
    }
    clock(group(facePlane,0,13.715,2.337));
  }
  // Open balustrade, louvred belfry and four corner pinnacles.
  box(tower,white,0,17.246,0,3.332,2.374,3.332);
  for(let j=0;j<4;j++){
    const side=group(tower,0,0,0,j*pi/2);
    for(const s of [-1,1])arch(side,.711*s,16.452,1.663,.871,1.651,2);
    box(side,white,0,16.863,2.313,4.654,.118,.203);
    for(let i=-6;i<=6;i++){
      const x=i*.327;
      drum(side,white,x,16.513,2.315,.069,.581,8,.052);
      drum(side,white,x,16.566,2.315,.099,.141,8,.061);
    }
    const post=group(side,2.301,16.151,2.301);
    box(post,white,0,.4,0,.429,.885,.429);
    box(post,white,0,.873,0,.521,.123,.521);
    drum(post,white,0,1.085,0,.215,.313);
    drum(post,white,0,1.746,0,.187,1.083,12,.006);
    add(post,new T.SphereGeometry(.101,9,6),white,0,2.272,0);
  }
  for(const [r,y,h] of [[2.097,18.337,.164],[2.267,18.497,.145],[2.014,18.645,.151]]){
    drum(tower,white,0,y,0,r,h,32);
  }
  const curve=[[2.083,18.698],[2.107,18.791],[1.952,18.841],[1.854,18.973],[1.765,19.24],[1.699,19.569],[1.611,19.917],[1.451,20.211],[1.184,20.519],[.809,20.769],[.514,20.892],[.322,20.938]];
  add(tower,new T.LatheGeometry(curve.map(p=>new T.Vector2(...p)),48),slate,0,0,0);
  const rib=new T.TubeGeometry(new T.CatmullRomCurve3(curve.map(([r,y])=>new T.Vector3(0,y,r))),15,.038,6);
  for(let i=0;i<16;i++)add(tower,rib,white,0,0,0).rotation.y=i*pi/8;
  drum(tower,white,0,21.001,0,.491,.163,24);
  drum(tower,white,0,21.262,0,.28,.394,16,.218);
  drum(tower,white,0,21.445,0,.314,.137,16);
  drum(tower,white,0,21.849,0,.274,.68,16,.071);
  add(tower,new T.SphereGeometry(.165,14,8),white,0,22.231,0);
  drum(tower,white,0,22.594,0,.048,.816,9,.014);
  return root;
}
