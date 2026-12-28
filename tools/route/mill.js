// Original mill district. Metres, +Y up. The local +Z face is the pavement.
function tools(T,name){
 const root=new T.Group();root.name=name;
 const palette=new Map(),forms=new Map();
 const white=0xf9f8f7,stone=0xeae9e7,edge=0xdbdad8,slate=0xd3d2d0,glass=0xa6a6a4,iron=0x777775,shadow=0x8a8a88;
 function shape(key,make){if(!forms.has(key))forms.set(key,make());return forms.get(key)}
 function add(parent,geometry,color,x,y,z){
   if(!palette.has(color))palette.set(color,new T.MeshStandardMaterial({color,roughness:.89,metalness:0}));
   const mesh=new T.Mesh(geometry,palette.get(color));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 function face(x,z,angle=0,y=0){
   const group=new T.Group();group.rotation.y=angle;group.position.set(x,y,z);root.add(group);return group;
 }
 function box(p,x,y,z,w,h,d,c=white,rx=0,rz=0){
   const a=add(p,shape('box',()=>new T.BoxGeometry()),c,x,y,z);
   a.scale.set(w,h,d);a.rotation.set(rx,0,rz);return a;
 }
 function drum(p,x,y,z,r,h,c=white,n=12,taper=1){
   const a=add(p,shape('d'+n+','+taper,()=>new T.CylinderGeometry(taper,1,1,n)),c,x,y,z);
   a.scale.set(r,h,r);return a;
 }
 // Flat-faced extrusions, centred along depth. Cache matching components for batching.
 function solid(p,x,y,z,profile,depth,c=white){
   const g=shape('p'+profile.flat().join(','),()=>{
     const path=new T.Shape(profile.map(([u,v])=>new T.Vector2(u,v)));
     return new T.ExtrudeGeometry(path,{depth:1,bevelEnabled:false,steps:1}).translate(0,0,-.5);
   });
   const a=add(p,g,c,x,y,z);a.scale.z=depth;return a;
 }
 return {root,face,box,drum,solid,white,stone,edge,slate,glass,iron,shadow};
}
const PI=Math.PI;
export function viaduct(T){
 const {root,box,solid,white,stone,edge,slate,shadow,iron}=tools(T,'Calder railway viaduct');
 const spring=6.65,r=5.25,rim=5.87;
 const point=(theta,radius)=>[Math.cos(theta)*radius,spring+Math.sin(theta)*radius];
 for(let bay=-2;bay<=2;bay++){
   const x=bay*12;
   const cut=[[-6,0],[-6,12.76],[6,12.76],[6,0],[r,0]];
   for(let i=0;i<=32;i++)cut.push(point(i*PI/32,r));
   cut.push([-r,0]);solid(root,x,0,0,cut,4.36,stone);
   // Each stone wraps all the way round the intrados, including the keystone.
   const count=29,step=PI/count;
   for(let i=0;i<count;i++){
     const a=i*step+.0018,b=(i+1)*step-.0018,key=i===14;
     const ri=r-(key?.125:.074),ro=rim+(key?.14:0);
     solid(root,x,0,0,[point(a,ri),point(b,ri),point(b,ro),point(a,ro)],key?4.76:4.56,
       key?white:[0xf0efed,0xf9f8f7,0xf4f3f1,0xf7f6f4][i%4]);
   }
   // Successive masonry courses stop cleanly at the extrados.
   for(let row=0;row<12;row++){
     const bottom=spring+.27+row*.48;
     const free=Math.sqrt(Math.max(0,rim**2-(bottom-spring)**2));
     const length=5.64-free;
     if(length<.16)continue;
     const n=Math.ceil(length/1.12);
     for(let j=0;j<n;j++){
       const a=free+length*j/n,b=free+length*(j+1)/n;
       for(const s of [-1,1])box(root,x+s*(a+b)/2,bottom+.23,0,b-a-.025,.454,4.397+(row%2)*.006,(row+j)%4?0xf2f1ef:0xeeedeb);
     }
   }
   for(const sign of [-1,1]){
     const px=x+sign*5.625;
     box(root,px,3.33,0,.72,6.66,4.5,stone);
     for(let j=0;j<13;j++)box(root,px,.247+j*.489,0,.715,.467,4.526,j%3?0xf2f1ef:0xf8f7f6);
     box(root,x+sign*5.52,6.57,0,.95,.26,4.88);
     box(root,x+sign*5.585,6.33,0,.82,.18,4.72,edge);
     box(root,x+sign*5.525,.34,0,.94,.68,4.97,edge);
     box(root,x+sign*5.56,.75,0,.87,.15,4.78);
     const z=sign*2.08;
     box(root,x,13.47,z,11.98,1.01,.37,stone);
     for(let i=0;i<10;i++){
       box(root,x-5.4+1.2*i,13.98,z,1.184,.155,.55);
       box(root,x-5.4+1.2*i,13.47,z+sign*.19,1.185,.799,.047,i%2?white:0xf4f3f2);
     }
   }
 }
 for(let k=-2;k<=2;k++)if(k<2){
   const x=k*12+6;
   box(root,x,9.73,0,.55,5.93,4.73);
   box(root,x,12.41,0,.76,.32,4.88);
   box(root,x,13.48,0,.76,1.19,4.72);
   box(root,x,14.12,0,.91,.19,4.98);
 }
 box(root,0,12.695,0,60,.135,4.75,slate);
 box(root,0,12.88,0,60,.24,4.94);
 box(root,0,13.015,0,60,.064,3.78,shadow);
 for(const z of [-.72,.72])box(root,0,13.15,z,60,.115,.104,iron);
 for(let i=-29.65;i<30;i+=.7)box(root,i,13.068,0,.21,.067,2.24,edge);
 return root;
}

export function mill(T){
 const {root,face,box,drum,solid,white,stone,edge,slate,glass,iron,shadow}=tools(T,'Pendle spinning mill');
 box(root,0,5.14,-5.5,17.45,10.28,10.39,stone);
 const hood=[],pane=[[-.67,0],[.67,0]];
 for(let i=0;i<=6;i++){
   const a=PI*i/6;
   pane.push([.67*Math.cos(a),1.76+.31*Math.sin(a)]);
   hood.push([.788*Math.cos(a),1.76+.49*Math.sin(a)]);
 }
 for(let i=6;i>=0;i--)hood.push([.667*Math.cos(PI*i/6),1.76+.309*Math.sin(PI*i/6)]);
 function elevation(group,n,pitch,front=false){
   const w=n*pitch;
   for(const [y,h,d,c] of [[.26,.52,.33,edge],[.54,.12,.42,white],[3.46,.16,.31,white],[6.68,.15,.32,white],[9.95,.19,.39,white],[10.29,.26,.48,white]])
     box(group,0,y,0,w+.07,h,d,c);
   for(let i=0;i<=n;i++){
     const x=(i-n/2)*pitch;
     box(group,x,5.18,.04,.3,9.93,.22,0xf4f3f1);
     box(group,x,9.68,.095,.46,.32,.29);
     box(group,x,.74,.078,.44,.36,.29);
     for(let y=1.22;y<9.4;y+=front?.62:1.48)
       box(group,x,y,.15,.285,.17,.034,stone);
   }
   for(let row=0;row<3;row++)for(let i=0;i<n;i++){
     const x=(i-(n-1)/2)*pitch,y=.91+row*3.22,gate=i===Math.floor(n/2)&&front;
     solid(group,x,y,.014,pane,.061,gate?shadow:glass);
     solid(group,x,y,.065,hood,.157);
     box(group,x,y+2.165,.131,.155,.239,.114);
     if(gate){
       box(group,x,y-.4,.09,1.36,.99,.087,shadow);
       for(let j=-2;j<=2;j++)box(group,x+j*.254,y+.419,.14,.037,2.6,.076,edge);
       for(const h of [-.75,.16,1.665])box(group,x,y+h,.145,1.36,.074,.083);
       box(group,x,y-.835,.087,1.89,.147,.37);
     }else{
       box(group,x,y-.048,.062,1.619,.158,.262);
       for(const s of front?[-1,1]:[0])box(group,x+s*.23,y+1.018,.059,.048,2.041,.073,white);
       for(const h of front?[.626,1.226,1.754]:[.88,1.754])box(group,x,y+h,.065,1.358,.053,.08,white);
     }
   }
 }
 elevation(face(0,-.31),9,1.91,true);
 elevation(face(0,-10.69,PI),9,1.91);
 for(const side of [-1,1])elevation(face(side*8.72,-5.5,side*PI/2),5,2.035);
 // North-light roof with four parallel banks of raised factory glazing.
 box(root,0,10.245,-5.5,17.56,.24,10.59,slate);
 for(let i=0;i<4;i++){
   const x=(i-1.5)*4.22;
   solid(root,x,10.36,-5.5,[[-2.1,0],[2.1,0],[1.13,1.76]],9.89,stone);
   box(root,x-.487,11.254,-5.5,3.7,.084,9.98,slate,0,.499);
   box(root,x+1.64,11.272,-5.5,2.025,.082,9.895,glass,0,-1.067);
   for(let j=-4;j<=4;j++)
     box(root,x+1.667,11.286,-5.5+j*1.128,2.04,.092,.085,white,0,-1.067);
   box(root,x+1.126,12.133,-5.5,.187,.143,10.075);
 }
 // Tapered brick chimney with a corbelled crown and open-looking flue.
 const x=-6.35,z=-8.46;
 box(root,x,11.49,z,3.2,2.51,3.2,stone);
 box(root,x,12.76,z,3.45,.31,3.45);
 drum(root,x,19.52,z,1.36,13.3,0xf2f1ee,24,.65);
 for(let i=0;i<11;i++){
   const y=13.52+i*1.135,rad=1.36-(y-12.87)*.0358;
   drum(root,x,y,z,rad+(i%3?.026:.069),i%3?.057:.128,i%3?edge:white,24);
 }
 for(const [y,r,h,c] of [[25.62,.982,.14,edge],[25.8,1.048,.185,white],[26.12,1.14,.46,stone],[26.44,1.21,.19,white],[26.56,.806,.065,iron]])
   drum(root,x,y,z,r,h,c,24);
 return root;
}

export function house(T,variant=0){
 const {root,face,box,drum,solid,white,stone,edge,slate,glass,iron,shadow}=tools(T,'Terrace '+(variant+1));
 const bay=!!(variant%2),front=bay?-.84:-.36,back=-6.78,mid=(front+back)/2,run=(front-back)/2;
 const eaves=5.65,rise=2.05,angle=Math.atan2(rise,run),slope=Math.hypot(rise,run);
 box(root,0,eaves/2,mid,4.965,eaves,run*2,white);
 // Ridge along X. The gable uses the actual roof pitch.
 solid(root,0,eaves,mid,[[-run,0],[run,0],[0,rise]],4.96,stone).rotation.y=PI/2;
 for(const s of [-1,1]){
   box(root,0,eaves+rise/2,mid+s*run/2,4.995,.132,slope+.21,slate,s*angle);
   for(let i=1;i<=12;i++){
     const u=i/12;
     box(root,0,eaves+rise*(1-u)+.069,mid+s*run*u,4.998,.056,.072,edge,s*angle);
   }
   box(root,0,eaves-.042,mid+s*(run+.093),4.999,.146,.153,edge);
   box(root,0,eaves-.147,mid+s*run,4.99,.115,.193,stone);
 }
 box(root,0,eaves+rise+.055,mid,4.999,.17,.235,stone);
 function sash(group,x,y,z,w=1.07,h=1.585,trim=true){
   box(group,x,y,z,w,h,.062,glass);
   for(const s of [-1,1])box(group,x+s*w/2,y,z+.047,.081,h+.083,.095,stone);
   box(group,x,y,z+.043,.035,h,.068);
   box(group,x,y,z+.071,w,.073,.1);
   if(trim){
     for(const s of [-1,1])box(group,x,y+s*h*.25,z+.041,w,.034,.056);
     box(group,x,y+h/2+.09,z+.034,w+.33,.177,.145,stone);
   }
   box(group,x,y-h/2-.045,z+.04,w+.232,.112,.195,edge);
 }
 function elevation(g,street){
   box(g,0,.18,0,4.99,.36,.135,edge);
   box(g,0,2.877,0,4.996,.112,.105,stone);
   for(const x of [-1.09,1.09])sash(g,x,4.132,.002,1.09,1.48,street);
   const d=street?-1.19:1.18;
   if(street&&bay){
     box(g,1.013,1.271,.28,2.18,2.497,.586,stone);
     sash(g,1.015,1.451,.587,1.88,1.565);
     for(const s of [-1,1])box(g,1.013+s*.555,1.451,.65,.083,1.584,.091);
     box(g,1.013,2.573,.33,2.362,.135,.718,edge);
     box(g,1.013,2.709,.24,2.349,.088,.729,slate,.308);
   }else sash(g,-d,1.55,.004,street?1.436:1.15,1.738,street);
   box(g,d,1.257,.02,1.012,2.414,.084,shadow);
   box(g,d,2.284,.07,.911,.328,.053,glass);
   for(const s of [-1,1]){
     box(g,d+s*.559,1.26,.04,.118,2.471,.148,stone);
     for(const h of [.591,1.609])box(g,d+s*.218,h,.078,.357,.757,.059,iron);
   }
   box(g,d,2.529,.059,1.43,.148,.207,edge);
   box(g,d,2.094,.071,1.066,.101,.111);
   box(g,d,1.076,.108,.362,.073,.054,white);
   box(g,d+.353,1.121,.123,.062,.113,.091,white);
   box(g,d,.056,.082,1.237,.112,.245,stone);
   drum(g,-2.31,2.71,.064,.049,5.42,shadow,8);
   for(const y of [.57,2.61,5.28])box(g,-2.31,y,.058,.168,.073,.143,edge);
 }
 elevation(face(0,front),true);elevation(face(0,back,PI),false);
 if(bay){
   const dx=.866,dz=mid+run*.664;
   box(root,dx,6.81,dz-.66,1.36,1.057,1.374);
   solid(root,dx,7.307,dz-.66,[[-.753,0],[.753,0],[0,.522]],1.473,stone);
   for(const s of [-1,1])box(root,dx+s*.388,7.597,dz-.664,.997,.102,1.541,slate,0,-s*.613);
   sash(root,dx,6.837,dz+.039,.894,.829,false);
 }
 const cx=bay?-1.809:1.812;
 box(root,cx,7.656,mid,.733,1.422,1.249,stone);
 for(const y of [8.016,8.294])box(root,cx,y,mid,.864,.123,1.385,edge);
 for(const s of [-1,1]){
   drum(root,cx,8.62,mid+s*.31,.184,.552,stone,12,.807);
   drum(root,cx,8.873,mid+s*.31,.19,.101,edge,12);
   drum(root,cx,8.929,mid+s*.31,.111,.019,shadow,12);
 }
 return root;
}

export function office(T){
 const {root,face,box,solid,white,stone,edge,glass,iron,shadow}=tools(T,'Exchange offices');
 // Glazed return at the corner. Build the slab in plan, facing up.
 const plan=[[-5.94,.1],[4.33,.1],[5.94,1.71],[5.94,8.96],[-5.94,8.96]];
 function slab(y,d,c){solid(root,0,y,0,plan,d,c).rotation.x=-PI/2}
 slab(.14,.28,edge);
 for(let j=1;j<=3;j++)slab(j*3.46,.42,white);
 const side=(g,w,n,entry=false)=>{
   const pitch=w/n;
   for(let level=0;level<3;level++){
     const y=level*3.46+1.754;
     for(let i=0;i<n;i++){
       const x=(i+.5)*pitch-w/2;
       const lobby=entry&&level===0&&(i===2||i===3);
       const z=lobby?-.46:-.136;
       box(g,x,y,z,pitch-.022,3.149,.129,lobby?shadow:[glass,0xb0b0af,glass,0xababaa][(i+level*3)%4]);
       box(g,x,y+1.287,z+.062,pitch-.014,.212,.086,0xcacac8);
       box(g,x,y+.963,z+.078,pitch-.022,.057,.095,stone);
       box(g,x,y-.144,z+.08,.047,2.368,.069,stone);
       if(lobby){
         box(g,x,y-.29,z+.075,pitch-.024,2.37,.062,iron);
         for(const s of [-1,1])box(g,x+s*.082,y-.365,z+.164,.04,.63,.119);
       }
     }
     box(g,0,y-1.443,-.097,w,.115,.284,stone);
   }
   for(let i=0;i<=n;i++){
     const x=i*pitch-w/2;
     box(g,x,5.29,-.089,.123,10.25,.331);
     if(entry&&(i===2||i===4))box(g,x,1.745,-.149,.302,3.385,.74);
   }
   box(g,0,10.763,-.085,w,.353,.234,stone);
   box(g,0,10.969,-.084,w+.043,.064,.267);
   if(entry){
     const x=pitch*3-w/2;
     box(g,x,2.96,.432,pitch*2+.477,.162,1.423);
     box(g,x,2.866,.469,pitch*2+.405,.046,1.213,edge);
     for(const s of [-1,1])box(g,x+s*.748,2.829,.838,.141,.036,.141,white);
     box(g,x,.17,.248,pitch*2+.566,.153,1.54,stone);
   }
 };
 side(face(-.805,-.1),10.27,8,true);
 side(face(5.135,-.905,PI/4),Math.SQRT2*1.61,2);
 side(face(5.94,-5.335,PI/2),7.25,6);
 side(face(0,-8.96,PI),11.88,9);
 side(face(-5.94,-4.53,-PI/2),8.86,7);
 box(root,-1.24,10.769,-5.658,5.082,.445,2.764,edge);
 for(let i=0;i<9;i++)box(root,-3.48+i*.56,11.012,-5.658,.27,.082,2.145,stone);
 return root;
}
