import {shop,hall} from './buildings.js';
import {mill,viaduct,house,office} from './mill.js';
import {van,car,tree,planter,lamp} from './streetlife.js';

// Bake a model once. Repeated façades, glazing and street furniture share GPU buffers.
export function bake(T,root){
 root.updateMatrixWorld(true);
 let count=0,total=0;
 root.traverse(m=>{if(m.isMesh){let g=m.geometry;count+=g.attributes.position.count;total+=g.index?g.index.count:g.attributes.position.count}});
 const pos=new Float32Array(count*3),nor=new Float32Array(count*3),col=new Uint8Array(count*3),idx=count>65535?new Uint32Array(total):new Uint16Array(total);
 const vec=new T.Vector3(),nmat=new T.Matrix3(),tint=new T.Color();
 let base=0,j=0;
 root.traverse(m=>{
  if(!m.isMesh)return;
  const g=m.geometry;
  if(!g.attributes.normal)g.computeVertexNormals();
  const {position,normal,color}=g.attributes;
  nmat.getNormalMatrix(m.matrixWorld);
  tint.copy(m.material.color).convertLinearToSRGB();
  for(let i=0;i<position.count;i++){
   let k=3*(base+i);
   vec.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld).toArray(pos,k);
   vec.fromBufferAttribute(normal,i).applyNormalMatrix(nmat).toArray(nor,k);
   col[k]=Math.round(tint.r*255);col[k+1]=Math.round(tint.g*255);col[k+2]=Math.round(tint.b*255);
  }
  if(g.index)for(let n of g.index.array)idx[j++]=n+base;
  else for(let n=0;n<position.count;n++)idx[j++]=n+base;
  base+=position.count;
 });
 const g=new T.BufferGeometry();
 for(const [name,buffer] of [['position',pos],['normal',nor],['tint',col]])g.setAttribute(name,new T.BufferAttribute(buffer,3,name==='tint'));
 g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();return g;
}
export async function towns(T,scene,material,random,small,breathe){
 const scale=2.12,step=27*scale,pi=Math.PI,side=pi/2;
 const collection=new T.Group();collection.scale.setScalar(1/scale);scene.add(collection);
 const models=new Map(),places=new Map(),batches=[];
 const M=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),v=new T.Vector3(),sw=new T.Vector3();
 const model=(key,obj)=>models.set(key,bake(T,obj));
 function add(key,x,y,z,yaw=0,s=1,sy=s,sz=s){
   const zone=Math.floor((z+step*.5)/step),id=zone+':'+key;
   if(!places.has(id))places.set(id,{key,zone,items:[]});
   places.get(id).items.push(new T.Matrix4().compose(v.set(x,y,z),q.setFromAxisAngle(up,yaw),sw.set(s,sy,sz)));
 }
 const solid=(g,c)=>new T.Mesh(g,new T.MeshBasicMaterial({color:c}));
 model('stone',solid(new T.BoxGeometry(1,1,1),0xf7f6f5));
 model('paving',solid(new T.BoxGeometry(1,1,1),0xf8f7f6));
 model('road',solid(new T.BoxGeometry(1,1,1),0xe9e9e8));
 model('lime',solid(new T.BoxGeometry(1,1,1),0xd8f675));
 const bollard=new T.Group();
 const stem=solid(new T.CylinderGeometry(.087,.138,.704,10),0xeae9e7);stem.position.y=.352;bollard.add(stem);
 const cap=solid(new T.SphereGeometry(.111,10,7),0xf0efec);cap.position.y=.767;bollard.add(cap);
 const band=solid(new T.CylinderGeometry(.116,.111,.054,10),0xb9b9b5);band.position.y=.67;bollard.add(band);
 model('post',bollard);
 for(let i=0;i<4;i++){model('shop'+i,shop(T,i,false));await breathe()}
 model('shoplime',shop(T,0,true));await breathe();
 model('hall',hall(T));await breathe();
 model('house',house(T,0));await breathe();
 model('other',house(T,1));await breathe();
 model('mill',mill(T));await breathe();
 model('bridge',viaduct(T));await breathe();
 model('office',office(T));
 for(let i=0;i<3;i++){model('tree'+i,tree(T,i*563+2));await breathe()}
 model('bush',planter(T));model('streetlight',lamp(T));await breathe();
 model('auto',car(T));model('car',car(T,1));await breathe();
 model('van',van(T,true));
 const treeAt=(x,z,sz=1)=>{add('tree'+Math.floor(random()*3),x,.27,z,random()*6.28,sz);
   add('stone',x,.157,z,0,2.38,.31,2.38);add('stone',x,.34,z,0,2.08,.08,2.08)};
 function shopRow(sign,start,n,highlight=-1,x=11.65){
   for(let j=0;j<n;j++){
     const z=start-6*j;
     add(j===highlight?'shoplime':'shop'+((j+2+(sign>0?2:0))%4),sign*x,.12,z,-sign*side);
     if(j%2===0||j===highlight){
       add('bush',sign*(x-.64),.12,z-2.48,0,.92);add('bush',sign*(x-.64),.12,z+2.48,0,.92);
     }
   }
 }
 function row(sign,start,n,x=13){
   for(let i=0;i<n;i++)add(i%3===1?'other':'house',sign*x,.11,start-i*5,-sign*side);
 }
 // A series of connected market streets. All coordinates here are in metres.
 for(let k=0;k<5;k++){
  const z=-step*k;
  add('road',0,-.213,z,0,160,.42,step+.01);
  add('paving',0,-.085,z,0,12.2,.18,step+.002);
  for(const sign of [-1,1]){
   add('paving',sign*20.61,-.055,z,0,20.8,.32,step+.01);
   for(let j=-11;j<12;j++){
    const zz=z+j*step/23;
    add('stone',sign*10.15,.074,zz,0,.248,.15,step/23-.025);
    if(j%2===0&&!(k===0&&j===2&&sign>0))add('post',sign*6.05,.015,zz);
   }
   for(let j=-2;j<=2;j++){
     const zz=z+step*j/5;
     if(k===0&&zz>-17||k===1&&zz<-68)continue;
     if(j%2===0)treeAt(sign*8.88,zz+(sign===1?1:-1),.88+.32*random());
     else add('streetlight',sign*9.48,.115,zz,sign*side);
   }
   for(let j=0;j<5;j++){
    const xx=sign*(24+random()*9),zz=z+22-j*11;
    add(j%2||k===0?'office':'mill',xx,0,zz,-sign*side,.77,.75+random()*.85,.72);
   }
  }
 }
 // The opening matches the long shopfronts and civic clock in the supplied street study.
 shopRow(-1,16,9,3,11.3);
 add('hall',12.6,.11,-10.7,-side+.078);
 add('office',15.94,.11,3.6,-side,1,.91,1);
 treeAt(11.63,7.66,.96);treeAt(5.94,-10,1.04);treeAt(9.21,-22,.89);
 treeAt(-9.34,-12.3,.82);treeAt(-9.03,10.37,.91);
 add('car',8.07,.02,-14,-side+.08);add('auto',7.9,.02,-6.78,side+.05);
 add('streetlight',-9.32,.11,-22.4);
 // A former textile town leads to the central arch of the railway.
 row(1,-42,6,12.7);
 add('mill',-12,.11,-48,side);add('office',-13,.11,-64,side);
 add('auto',-7.57,.01,-41,-side);add('car',8.12,.01,-47,side);
 add('bridge',0,.06,-75.7,0);
 row(-1,-82,5,11.7);add('mill',13.7,.11,-94,-side);
 add('mill',-14,.11,-117,side);add('office',13.5,.11,-115,-side);
 treeAt(6.1,-113,1.4);treeAt(-6.46,-119,1.07);
 add('car',-7.9,.03,-101,side);add('auto',7.5,.02,-121,-side);
 // A turn past the corner shop into the last open square.
 shopRow(1,-127,9,7,11.35);row(-1,-131,8,12.95);
 add('hall',-14.75,.115,-174,side+.08);
 add('office',-14.45,.11,-187,side);treeAt(-6.8,-167,1.2);
 add('auto',7.56,.023,-163,side);add('car',-8.53,.023,-154,-side);
 add('bridge',0,-.05,-195,0,1.23);
 add('office',14.25,.11,-211,-side);add('mill',-13.85,.11,-217,side);
 shopRow(1,-221,7,3);row(-1,-231,7,12.6);
 add('hall',5,.114,-249,.36);
 add('car',-8,.02,-233,-side);
 for(const {key,zone,items} of places.values()){
   const obj=new T.InstancedMesh(models.get(key),material,items.length);
   items.forEach((m,i)=>obj.setMatrixAt(i,m));
   obj.computeBoundingSphere();obj.userData.kind=key;collection.add(obj);
   batches.push({obj,key,zone,detail:/tree|bush|streetlight|post/.test(key)});
 }
 const vans=[0,2,3].map(()=>{const m=new T.Mesh(models.get('van'),material);collection.add(m);return m});
 return (p,t,hover)=>{
  for(const {obj,key,zone,detail} of batches){
    const d=-zone-p;
    obj.visible=d>-.88&&d<(detail&&small?1.04:1.84);
  }
  vans[0].position.set(8.43-.28*hover-.32*Math.min(p*4,1),.001,3.01);
  vans[0].rotation.y=.29;
  vans[1].position.set(7.74,.023,-109.4+Math.sin(t*.27)*.14-3.7*Math.max(0,p-2));vans[1].rotation.y=1.16;
  vans[2].position.set(-7.87,.023,-160-4.5*Math.min(1,Math.max(-1,(p-3)*3)));vans[2].rotation.y=side+.042;
 };
}
