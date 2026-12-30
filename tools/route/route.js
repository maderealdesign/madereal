import * as T from 'three';
import { van } from './streetlife.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const {sin,cos,min,max,PI,floor,abs,hypot}=Math;
const S=18, H=.185;
const track=u=>(3.7+.51*sin(u*1.72))*sin(PI*u+.22)+.69*sin(3*PI*u-.52)+.72*sin(2.2*u);
const ramp=(a,b,x)=>{const q=min(1,max(0,(x-a)/(b-a)));return q*q*(3-2*q)};
const mix=(a,b,t)=>a+(b-a)*t;

// An invented valley. The flat bottom gets wider where the villages meet.
function height(x,z){
  const u=-z/S;
  const d=abs(x-track(u));
  const base=2.91+.66*cos(2*PI*u)+.25*sin(z*.85+x*.6);
  const m=max(0,d-base);
  const ridge=1.72+.55*sin(.76*x+.43*z)+.53*sin(.32*x-.62*z)+.39*cos(.93*x-.14*z)+.22*sin(1.78*x+.9*z);
  return (1-Math.exp(-m*.204))*(1.4+ridge)+m*.046;
}
const ground=(x,z)=>floor(height(x,z)/H)*H;

// Cut each terrain triangle into sheets at every crossing of an elevation.
// The top, edge and foot shades are different even at the same height.
function land(start,end,step){
  const points=[],inks=[];
  function vertex(p,y,l){
    points.push(p[0],y,p[1]);inks.push(l,l,l);
  }
  function slice(a,b,c){
    const triangle=[a,b,c],first=floor(min(a[2],b[2],c[2])),last=floor(max(a[2],b[2],c[2]));
    for(let layer=first;layer<=last;layer++){
      const path=[],walls=[];
      for(let i=0;i<3;i++){
        const v=triangle[i],w=triangle[(i+1)%3];
        if(v[2]>=layer && v[2]<layer+1)path.push(v);
        const asc=w[2]>v[2];
        for(let j=0;j<2;j++){
          const k=layer+(asc?j:1-j);
          if((v[2]<k)===(w[2]<k))continue;
          const t=(k-v[2])/(w[2]-v[2]),p=[mix(v[0],w[0],t),mix(v[1],w[1],t),k];
          path.push(p);
          if(k===layer)walls.push(p);
        }
      }
      const y=layer*H;
      for(let i=2;i<path.length;i++){
        for(const v of [path[0],path[i-1],path[i]])vertex(v,y,1-.113*(v[2]-layer)**3);
      }
      if(walls.length===2){
        const [e,f]=walls;
        vertex(e,y,.96);vertex(f,y,.96);vertex(f,y-H,.61);
        vertex(e,y,.96);vertex(f,y-H,.61);vertex(e,y-H,.61);
      }
    }
  }
  let prev;
  for(let j=0;j<=Math.round((end-start)/step);j++){
    const z=start+j*step, row=[];
    for(let i=0;i<=Math.round(44/step);i++){
      const x=i*step-22,v=[x,z,height(x,z)/H]; row.push(v);
      if(i&&j){slice(prev[i-1],row[i-1],v);slice(prev[i-1],v,prev[i])}
    }
    prev=row;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(inks,3));
  g.computeVertexNormals();return g;
}

function windingRoad(){
  const points=[],ink=[],index=[],arc=[];
  const bands=[[-.322,.007,0x939477],[-.295,.046,0xbbcb50],[-.266,.078,0xdcfa6e],[-.19,.082,0xe3ff79],[.19,.082,0xe3ff79],[.266,.078,0xdcfa6e],[.295,.046,0xbbcb50],[.322,.007,0x939477]];
  for(let i=0;i<=960;i++){
    const u=-1+i/120,x=track(u),z=-S*u,dx=track(u+.001)-track(u-.001),dz=-S*.002,l=hypot(dx,dz);
    for(let j=0;j<bands.length;j++){
      const [off,h,c]=bands[j],n=points.length/3;
      points.push(x-dz*off/l,h,z+dx*off/l);arc.push(u);
      ink.push(...new T.Color(c).toArray());
      if(i&&j)index.push(n-9,n-8,n,n,n-1,n-9);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(ink,3));
  g.setAttribute('station',new T.Float32BufferAttribute(arc,1));g.setIndex(index);g.computeVertexNormals();
  return g;
}

function roundedScreen(w,h,r,depth=0){
  const shape=new T.Shape();
  shape.moveTo(-w*.5+r,-h*.5);shape.lineTo(w*.5-r,-h*.5);
  shape.absarc(w*.5-r,-h*.5+r,r,-PI*.5,0);
  shape.lineTo(w*.5,h*.5-r);shape.absarc(w*.5-r,h*.5-r,r,0,PI*.5);
  shape.lineTo(-w*.5+r,h*.5);shape.absarc(-w*.5+r,h*.5-r,r,PI*.5,PI);
  shape.lineTo(-w*.5,-h*.5+r);shape.absarc(-w*.5+r,-h*.5+r,r,PI,PI*1.5);
  if(depth){
    const chassis=new T.ExtrudeGeometry(shape,{depth:depth-.052,bevelSize:.026,bevelThickness:.026,bevelSegments:3,curveSegments:7});
    chassis.center();return chassis;
  }
  const g=new T.ShapeGeometry(shape,8),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w+.5,uv.getY(i)/h+.5);
  return g;
}

export function create({renderer,items,mobile}){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.075,62);
  scene.background=new T.Color(0xf9f8f4);scene.fog=new T.FogExp2(0xf9f8f4,.047);
  const sun=new T.DirectionalLight(0xfff6e9,2.05);
  sun.castShadow=true;sun.shadow.mapSize.setScalar(mobile?1024:2048);
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:62});
  sun.shadow.bias=-.00011;sun.shadow.normalBias=.012;sun.shadow.radius=2;
  scene.add(sun,sun.target,new T.HemisphereLight(0xf0f4ff,0xe0dcd0,1.68));
  function mesh(parent,g,m,x=0,y=0,z=0){
    const obj=new T.Mesh(g,m);obj.position.set(x,y,z);parent.add(obj);
    obj.receiveShadow=true;return obj;
  }
  const sheets=new T.MeshLambertMaterial({color:0xfbfaf5,vertexColors:true,side:T.DoubleSide});
  sheets.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight *= .985+.03*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
      #include <opaque_fragment>`);
  };
  const ribbon=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),station={value:0};
  ribbon.onBeforeCompile=s=>{
    s.uniforms.current=station;
    s.vertexShader='attribute float station; varying float progress;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nprogress=station;');
    s.fragmentShader='uniform float current; varying float progress;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight*=mix(vec3(.776,.91,.45),vec3(1.04,1.07,1.),smoothstep(.04,.24,current-progress+.30));
      outgoingLight+=vec3(.10,.14,.17)*exp(-pow(abs(progress-current)*26.,2.));
      #include <opaque_fragment>`);
  };
  mesh(scene,windingRoad(),ribbon);
  // The villages are assembled and instanced in short runs, so the camera
  // never has to draw the whole valley just to visit a single stop.
  const chalk=new T.MeshLambertMaterial({color:0xfffefa});
  const timber=new T.MeshLambertMaterial({color:0xbfbdb5});
  const pale=new T.MeshLambertMaterial({color:0xedeae4});
  const resources=new Set();
  // Soft occlusion where each little piece of paper touches its base.
  const spots=new Uint8Array(64*64*4);
  for(let j=0;j<4096;j++){
    const r=hypot(j%64-31.5,floor(j/64)-31.5)/31.5;
    spots.set([255,255,255,Math.round(236*max(0,1-r*r)**3)],4*j);
  }
  const contact=new T.DataTexture(spots,64,64,T.RGBAFormat);contact.magFilter=T.LinearFilter;contact.minFilter=T.LinearFilter;
  contact.needsUpdate=true;resources.add(contact);
  const occluded=new T.MeshBasicMaterial({color:0x5b574f,transparent:true,opacity:.36,map:contact,depthWrite:false});
  const foot=new T.PlaneGeometry(1,1);foot.rotateX(-PI*.5);
  const cube=new T.BoxGeometry(),crown=new T.IcosahedronGeometry(1,0),stem=new T.CylinderGeometry(.58,1,1,5);
  const colors=[chalk,pale,timber,chalk,pale,occluded],primitives=[cube,cube,cube,crown,stem,foot];
  let seed=567;
  function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
  const chunks=[];
  for(let region=-1;region<8;region++){
    const center=-region*S,zone=new T.Group();scene.add(zone);chunks.push({zone,center});
    mesh(zone,land(center-9,center+9,mobile?.6:.45),sheets);
    const obj=new T.Object3D(),parts=colors.map(()=>[]);
    function piece(n,x,y,z,sx,sy,sz,angle=0,tilt=0){
      obj.position.set(x,y,z);obj.rotation.set(0,angle,tilt,'YXZ');obj.scale.set(sx,sy,sz);obj.updateMatrix();
      parts[n].push(obj.matrix.clone());
    }
    function cottage(x,z,yaw,base){
      const y=ground(x,z),cs=cos(yaw),sn=sin(yaw),ht=.31+rand()*.12;
      function place(c,i,h,j,w,a,d,r=0){
        piece(c,x+(i*cs+j*sn)*base,y+h*base,z+(j*cs-i*sn)*base,w*base,a*base,d*base,yaw,r)
      }
      place(5,0,.005,0,1.31,1,1.34);
      place(0,0,ht*.5-.12,0,.434,ht+.24,.47);
      for(const s of [-1,1]){
        place(0,.11*s,ht+.058,0,.304,.033,.548,-s*.57);
        place(1,.12*s,ht+.036,0,.308,.046,.515,-s*.57);
      }
      place(0,0,ht+.051,0,.22,.091,.466);
      place(1,.097,ht+.17,-.139,.069,.27,.092);
      place(0,.097,ht+.306,-.139,.081,.045,.104);
      place(2,-.099,.105,.237,.084,.205,.015);
      place(2,.085,.143,.237,.109,.115,.015);
      for(const i of [-1,1])place(2,i*.218,.17,0,.012,.131,.155);
    }
    function tree(x,z,size){
      const h=ground(x,z);
      piece(5,x,h+.005,z,.71*size,1,.71*size);
      piece(4,x,h+.16*size,z,.034*size,.415*size,.035*size);
      piece(3,x,h+.446*size,z,.187*size,.296*size,.195*size,rand()*6,.26*rand());
    }
    for(const side of [-1,1]){
      for(let r=0;r<3;r++){
        const offset=(1.34+1.34*r+.62*rand())*side;
        const site=center+(rand()-.5)*9;
        for(let j=0;j<7;j++){
          const z=site+(j-3)*.78,x=track(-z/S)+offset;
          if(hypot(x-track(region),z-center)<2.1)continue;
          const a=Math.atan2(track(-z/S-.02)-track(-z/S+.02),.72)+PI/2;
          if(rand()>.22)cottage(x,z,a+(side>0?PI:0),.82+rand()*.43);
          else tree(x,z,.81+rand()*.67);
        }
      }
      for(let j=0;j<(mobile?56:84);j++){
        const z=center+18*(rand()-.5),d=(1.17+rand()*9.4)*side,x=track(-z/S)+d;
        if(hypot(x-track(region),z-center)<2.06)continue;
        if(abs(d)>5.5&&rand()<.115)cottage(x,z,rand()*6,.88);
        else tree(x,z,.49+rand()*.947);
      }
    }
    parts.forEach((list,n)=>{
      if(!list.length)return;
      const pile=new T.InstancedMesh(primitives[n],colors[n],list.length);
      list.forEach((m,i)=>pile.setMatrixAt(i,m));pile.castShadow=n===0||n===3||n===4;pile.receiveShadow=n!==5;zone.add(pile);
    });
  }

  const frame=new T.MeshPhongMaterial({color:0xb6b5b0,specular:0xffffff,shininess:36,fog:false});
  const inset=new T.MeshPhongMaterial({color:0x181a1d,specular:0x535559,shininess:63,fog:false});
  const alloy=new T.MeshPhongMaterial({color:0xe3e2de,specular:0xffffff,shininess:48,fog:false});
  const line=new T.MeshBasicMaterial({color:0xdafb68});

  const phones=items.map(({image},i)=>{
    const anchor=new T.Group();anchor.position.set(track(i),0,-i*S);scene.add(anchor);
    const body=new T.Group(),pivot=new T.Group();anchor.add(pivot);pivot.add(body);
    pivot.position.set(0,.176,.453);
    const W=1.91,H=4.05;
    const rounded=(geo,m,z)=>{
      const o=mesh(body,geo,m,0,H*.5,z);o.castShadow=true;return o;
    };
    rounded(roundedScreen(W-.052,H-.052,.241,.184),frame,0);
    // A flat glass face and a rounded graphite bezel sit in a light metal rail.
    mesh(body,roundedScreen(W-.018,H-.018,.256),inset,0,H*.5,.094);
    const texture=new T.Texture(image);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
    texture.needsUpdate=true;resources.add(texture);
    const sw=W-.106,sh=H-.106,ratio=image.naturalWidth/image.naturalHeight;
    texture.repeat.set(min(1,sw/sh/ratio),min(1,ratio*sh/sw));
    texture.offset.set((1-texture.repeat.x)/2,1-texture.repeat.y);
    const ink=new T.MeshBasicMaterial({map:texture,fog:false,toneMapped:false});
    mesh(body,roundedScreen(sw,sh,.211),ink,0,H*.5,.096);
    for(const [q,j,len] of [[-1,3.16,.15],[-1,2.8,.33],[-1,2.38,.33],[1,2.64,.5]]){
      mesh(body,new RoundedBoxGeometry(.035,len,.071,2,.016),alloy,q*W*.5,j,0);
    }
    mesh(anchor,foot,occluded,0,.011,0).scale.set(4.68,1,4.68);
    mesh(pivot,foot,occluded,0,.002,0).scale.set(3.22,1,.77);
    const plinth=mesh(anchor,new T.CylinderGeometry(1.63,1.645,.106,96),pale,0,.047,0);
    mesh(anchor,new T.CylinderGeometry(1.594,1.60,.041,96),line,0,.123,0);
    mesh(anchor,new T.CylinderGeometry(1.143,1.15,.05,96),chalk,0,.142,0);
    plinth.castShadow=true;
    return {anchor,pivot};
  });

  // Reuse the High Street trades van as a travelling marker. Collapse all the
  // painted pieces to a single vertex-coloured draw before setting out.
  const courier=(()=>{
    const source=van(T,true);source.updateMatrixWorld(true);
    const xyz=[],rgb=[],nor=[],faces=[],v=new T.Vector3(),mat=new T.Matrix3();
    const disposable=new Set();
    source.traverse(m=>{
      if(!m.isMesh)return;
      const g=m.geometry,{position,normal}=g.attributes,color=m.material.color;
      mat.getNormalMatrix(m.matrixWorld);
      const offset=xyz.length/3;
      for(let j=0;j<position.count;j++){
        v.fromBufferAttribute(position,j).applyMatrix4(m.matrixWorld).toArray(xyz,xyz.length);
        v.fromBufferAttribute(normal,j).applyNormalMatrix(mat).toArray(nor,nor.length);
        rgb.push(color.r,color.g,color.b);
      }
      if(g.index){for(const id of g.index.array)faces.push(offset+id)}
      else for(let j=0;j<position.count;j++)faces.push(offset+j);
      disposable.add(m.geometry);disposable.add(m.material);
    });
    disposable.forEach(r=>r.dispose());
    const model=new T.Group();scene.add(model);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(faces);
    mesh(model,g,new T.MeshLambertMaterial({vertexColors:true})).castShadow=true;
    mesh(model,foot,occluded,0,.014,0).scale.set(7,1,3.2);
    return model;
  })();
  const focus=new T.Vector3(),lastShadow=renderer.shadowMap.enabled;
  let shadowP,shadowX,shadowY;
  function draw(p,x=0,y=0,t=0){
    const canvas=renderer.domElement;
    const aspect=canvas.clientWidth/max(1,canvas.clientHeight);
    camera.aspect=aspect;camera.updateProjectionMatrix();
    const wave=sin(PI*p),bend=cos(PI*p),travel=wave*wave;
    const heading=track(p),z=-S*p;
    const aim=mix(heading,track(p+.05),travel);
    const distance=mobile?9.55:9.07;
    const pan=bend*1.73+x*.56;
    const eyeZ=mix(z+Math.sqrt(distance*distance-pan*pan),z+6.19,travel);
    const eyeX=mix(heading+pan,track(-eyeZ/S)+.73*wave+x*.27,travel*.94);
    const eyeY=mix(5.51+.24*sin(1.6*p),3.37+.54*cos(2.76*p),travel)+.32*y;
    const frac=p-floor(p),arrival=ramp(.41,.79,frac)*(mobile?1:.64);
    const near=1-frac,approach=1+near*S/(eyeZ-z);
    const lockX=eyeX+(track(p+near)-eyeX)/approach;
    const lockY=eyeY+(1.965*ramp(.84,0,near)-eyeY)/approach;
    focus.set(mix(aim,lockX,arrival),mix(mix(1.965,1.02,travel),lockY,arrival),z);
    // The lens follows a tilted ellipse. The upward turn coincides with
    // a small pull back. The handset follows part of the pan to stay readable.
    // Narrow the arc while the van is in front, without resetting its phase.
    const atStop=1-ramp(.018,.40,abs(p-Math.round(p)));
    const phase=t*2*PI/12.8-.32;
    const arc=(mobile?.325:.493)*(.10+.90*atStop)*sin(phase);
    const rise=(mobile?.36:.60)*(.16+.84*atStop)*cos(phase);
    const dolly=1+atStop*(mobile?.037:.051)*cos(phase+.44);
    const dx=eyeX-focus.x, dz=eyeZ-focus.z, dy=eyeY-focus.y;
    const radial=1-(2*dy*rise+rise*rise)/(dx*dx+dz*dz);
    const scale=dolly*Math.sqrt(max(.01,radial));
    camera.position.set(
      focus.x+scale*(dx*cos(arc)+dz*sin(arc)),
      focus.y+dolly*(dy+rise),
      focus.z+scale*(dz*cos(arc)-dx*sin(arc))
    );
    camera.lookAt(focus);
    camera.rotateZ(.042*travel*wave);
    for(const {zone,center} of chunks)zone.visible=center<eyeZ+11 && center>z-36;
    phones.forEach(({anchor,pivot},i)=>{
      const d=i-p;
      anchor.visible=d>=-.95&&d<2.2;
      const show=ramp(0,1,d>0?1-d/.835:1+d/.36);
      pivot.visible=show>.002;
      pivot.scale.setScalar(.008+show*.992);
      const sign=i%2?-1:1;
      pivot.rotation.order='YXZ';
      pivot.rotation.y=.39*sign+x*.127+.37*d*sign+.36*arc;
      pivot.position.x=sin(pivot.rotation.y)*.465*show;
      pivot.rotation.x=-.238-.043*y+.204*(1-show)-rise*.045;
      pivot.rotation.z=.017*x-.15*d;

    });
    const moving=ramp(.086,.181,frac)*(1-ramp(mobile?.575:.703,mobile?.701:.87,frac));
    const u=p-.011*travel;
    // The plinth doubles as a roundabout. One instance of the same van
    // circles the phone when it is on display, then joins the valley road.
    const stop=Math.round(p), local=1-ramp(.008,.085,abs(p-stop));
    courier.visible=local>.002||moving>.003;
    if(local>.002){
      const angle=t*2*PI/9.4+.81, radius=1.362;
      courier.position.set(track(stop)+radius*cos(angle),.144,-S*stop+radius*sin(angle));
      courier.rotation.y=PI*.5-angle;
      courier.scale.setScalar(.163*local);
    }else{
      courier.position.set(track(u),.083,-u*S);
      courier.rotation.y=Math.atan2(-S*.002,track(u-.001)-track(u+.001));
      courier.scale.setScalar(moving*.168);
    }
    station.value=u;
    sun.position.set(aim-10,17,z+7);sun.target.position.set(aim,0,z);
    renderer.shadowMap.enabled=true;
    // Keep contact shadows in step with the moving van and handset.
    const automatic=renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=atStop>0||p!==shadowP||x!==shadowX||y!==shadowY;
    shadowP=p;shadowX=x;shadowY=y;
    renderer.render(scene,camera);
    renderer.shadowMap.autoUpdate=automatic;
    renderer.shadowMap.enabled=lastShadow;
  }
  function dispose(){
    renderer.shadowMap.enabled=lastShadow;
    scene.traverse(o=>{
      if(o.isInstancedMesh)resources.add(o);
      if(o.material)resources.add(o.material);
      if(o.geometry)resources.add(o.geometry);
    });
    sun.shadow.dispose();
    for(const resource of resources)resource.dispose();
    resources.clear();scene.clear();
  }
  return {draw,dispose};
}
