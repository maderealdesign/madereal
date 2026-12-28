// Each grain has an address on all five models. Scroll alone determines which
// shape it is leaving and which one it is joining, including on a reverse pass.
export async function passage(T,icons,camera,renderer,small,rand,studio,breathe){
 const count=small?48000:108000;
 const world=new T.Scene(),geo=new T.BufferGeometry();
 async function sample(root,scale){
  root.updateMatrixWorld(true);
  let area=0;
  const faces=[],cdf=[];
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
  root.traverse(m=>{
   if(!m.isMesh)return;
   const attr=m.geometry.getAttribute('position');
   for(let i=0;i<attr.count;i+=3){
    a.fromBufferAttribute(attr,i).applyMatrix4(m.matrixWorld);
    b.fromBufferAttribute(attr,i+1).applyMatrix4(m.matrixWorld);
    c.fromBufferAttribute(attr,i+2).applyMatrix4(m.matrixWorld);
    const w=u.subVectors(b,a).cross(v.subVectors(c,a)).length();
    if(w<.00012)continue;
    area+=w;cdf.push(area);faces.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
   }
  });
  const out=new Float32Array(count*3);
  for(let i=0;i<count;i++){
   if((i&16383)===0)await breathe();
   let lo=0,hi=cdf.length-1,r=area*rand();
   while(lo<hi){let mid=(lo+hi)>>1;if(cdf[mid]<r)lo=mid+1;else hi=mid}
   let j=lo*9,A=Math.sqrt(rand()),B=rand();
   for(let k=0;k<3;k++)out[3*i+k]=(faces[j+k]*(1-A)+faces[j+3+k]*A*(1-B)+faces[j+6+k]*A*B)*scale;
   out[i*3+1]+=.056;
  }
  return new T.BufferAttribute(out,3);
 }
 const shapes=[];
 for(const node of icons.children)shapes.push(await sample(node,shapes.length===0?.864:1));
 const noise=Float32Array.from({length:count*4},()=>rand());
 geo.setAttribute('position',shapes[0]);geo.setAttribute('dest',shapes[1]);geo.setAttribute('seed',new T.BufferAttribute(noise,4));
 const U={...studio.U,f:{value:0},section:{value:0}};
 const mat=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:U,
 vertexShader:`
  attribute vec3 dest;
  attribute vec4 seed;
  varying vec4 pigment;
  varying vec4 form;
  uniform float f,flight,time,section,touch;
  uniform vec2 res,mouse;
  const float TAU=6.283185307;
  mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
  void main(){
   vec4 r=seed;
   float a=r.x*TAU;
   float jitter=sin(a*563.+r.w*46.);
   float grain=pow(r.w,3.);
   float q=smoothstep(.129+r.y*.139,.375+r.z*.153,f);
   float l=smoothstep(.511+r.y*.118,.708+r.z*.156,f);
   float impulse=smoothstep(.126,.28,f)*(1.-smoothstep(.695,.88,f));
   float path=r.x;
   float twist=path*17.84+4.45*f+time*.214+section*1.172;
   float arm=floor(r.z*6.);
   float phi=twist+arm*1.047+(r.y-.5)*(.152+grain*1.38);
   float radius=1.43+.41*cos(twist*.712+arm)+jitter*(.018+.68*grain)+.29*cos(arm*2.);
   vec3 lane=vec3(cos(phi)*radius,1.91+.88*sin(phi)*radius,-path*22.-1.);
   lane.x+=.9*cos(path*9.+section)+.55*sin(path*19.-time*.65);
   lane.y+=.55*sin(path*7.+time*.31)+.91*grain;
   // Rings from the dial, two folding curtains, then the route's rising ticks.
   if(section>.5&&section<1.5){
     float t=path*11.;
     float turn=a*17.+r.y*TAU+.45*time;
     float curl=2.04+.45*sin(floor(t)*1.032+time*.62)+.98*grain;
     lane=vec3(cos(turn)*curl+.36*cos(t),2.12+sin(turn)*curl*.89,-2.08*floor(t)-1.-1.34*pow(fract(t),6.));
     lane.x+=.68*sin(t*.71+f*3.2);
   }else if(section>1.5&&section<2.5){
     float dir=r.z>.5?1.:-1.;
     float bend=sin(path*10.84-4.*f+time*.275);
     lane.x=dir*(.44+2.349*r.y)+.46*sin(twist*.48)+.64*cos(3.*r.y-time*.69);
     lane.y=1.85+dir*(r.y*3.-.38)*bend+.57*sin(twist+dir*r.y*2.35)+grain;
   }else if(section>2.5){
     float way=sin(path*11.-time*.362);
     lane.x=2.15*way+sin(phi*2.)*.42+grain*2.1*jitter;
     lane.y=.09+(.43+3.67*pow(fract(arm*.303+path+.26),2.))*(.42+r.y)+.764*cos(phi)+.72*grain;
     lane.xy=rot(-.27*way)*(lane.xy-vec2(0.,1.6))+vec2(0.,1.6);
   }
   lane.z-=section*27.;
   vec3 spray=vec3(cos(a),sin(a),jitter)*(.039+.71*grain);
   lane+=spray;
   vec3 p=mix(position,lane,q);
   p=mix(p,dest,l);
   float stop=section+step(.5,f);
   float centre=-stop*27.;
   float fling=sin(clamp(q+l,0.,2.)*3.141593);
   p.xy+=vec2(cos(a),sin(a))*abs(fling)*(.37+1.15*r.y)*(.08+grain);
   p.z+=fling*(.48+1.352*r.z);
   // Ease open a small aperture at the heart of each burst.
   vec2 mid=p.xy-vec2(.33,1.914);
   p.xy+=mid/(length(mid)+.001)*smoothstep(.293,.469,f)*(1.-smoothstep(.57,.72,f))*(.51+.92*r.w);
   float energy=smoothstep(.123+r.w*.09,.244+r.w*.092,f)*(1.-smoothstep(.735+r.w*.093,.872+r.w*.094,f));
   // A breeze lifts particles from the price before the first dive.
   if(r.z<(stop<.5?.161:.064)){
     float h=fract(r.x+.115*time+.048*sin(time+stop));
     float angle=h*4.51+.58*sin(time*.55)+.37;
     float R=1.65+1.51*h+.24*sin(7.*h+time)+grain*.48;
     vec3 halo=vec3(R*cos(angle),1.55+.84*R*sin(angle)+h*.79,centre-.4-.79*h+1.09*sin(h*5.98+time*.38));
     halo+=spray*(.44+.93*h);
     halo.x+=.44*sin(stop*3.);
     if(stop<.5){
       float arc=h*10.35-.94+sin(time*.68)*.14;
       halo=vec3(1.057+2.34*h*h+sin(arc)*(.772+.511*h),.07+6.34*h,.68-.43*h+.29*cos(arc));
       halo+=vec3(jitter,cos(r.y*TAU),sin(a*54.))*(.034+h*.142+grain*(.246+.42*h));
       halo.x+=.15*sin(h*14.+time*.5);
     }
     halo.y=max(.036,halo.y);
     float resting=(1.-smoothstep(.10,.26,f))+smoothstep(.77,.92,f);
     p=mix(p,halo,resting);
     energy+=resting*((stop<.5?.68:.37)+touch*.54)*pow(sin(h*3.14159),.62)*(.68+.32*jitter);
   }
   if(energy<.013){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
   p.y=max(.02,p.y);
   vec4 clip=projectionMatrix*viewMatrix*vec4(p,1.);
   vec2 qv=clip.xy/max(.04,clip.w);
   vec2 delta=(qv-mouse)*vec2(res.x/res.y,1.);
   float ripple=exp(-dot(delta,delta)*5.6);
   clip.xy+=vec2(delta.x*res.y/res.x,delta.y)*ripple*clip.w*(.07+.58*touch);
   gl_Position=clip;
   float close=1.-smoothstep(.17,2.28,clip.w);
   float large=pow(r.w,16.);
   float size=(.65+2.46*r.y+large*5.6)*(res.y/870.)*(.71+4.1/max(.23,clip.w));
   size*=.63+.49*impulse+.3*touch;
   gl_PointSize=clamp(size*(1.+.7*close),1.,92.);
   float sparkle=pow(max(0.,sin(r.x*11245.+time*2.8)),8.);
   vec3 lime=mix(vec3(.50,.68,.03),vec3(.897,1.,.55),r.y);
   vec3 grey=mix(vec3(.25,.265,.21),vec3(.81,.812,.73),r.w);
   vec3 col=mix(lime,grey,step(.578,fract(r.y*13.))*.92);
   col=mix(col,vec3(1.,1.,.986),max(sparkle,step(.78,r.y)));
   pigment=vec4(col,clamp(energy*1.24,0.,1.)*smoothstep(.092,.55,clip.w));
   form=vec4(a+f*8.+time*(.2+1.7*r.y),r.w,close,clip.z/clip.w*.5+.5);
  }`,
 fragmentShader:`
  varying vec4 pigment,form;
  uniform vec2 res;
  uniform sampler2D depthTex;
  void main(){
   vec2 v=gl_PointCoord-.5;
   float a=form.x;v=mat2(cos(a),sin(a),-sin(a),cos(a))*v;
   if(texture2D(depthTex,gl_FragCoord.xy/res).x+.00016<form.w)discard;
   float disc=length(v)*2.;
   float quad=max(abs(v.x)*2.05,abs(v.y)*(2.43+abs(sin(a))*2.1));
   float shape=mix(disc,quad,smoothstep(.52,.81,form.y));
   float mask=(1.-smoothstep(.86-.69*form.z,1.,shape))*(1.-.74*form.z);
   vec3 c=pigment.rgb+(.1+.079*sin(a*2.))*sign(v.x-v.y)*smoothstep(.69,.93,form.y);
   gl_FragColor=vec4(c,pigment.a*mask);
  }`});
 const stream=new T.Points(geo,mat);stream.frustumCulled=false;world.add(stream);
 let prev=-1;
 return ({p,x,y})=>{
   let i=Math.min(3,Math.floor(p));
   if(i!==prev){
     geo.setAttribute('position',shapes[i]);geo.setAttribute('dest',shapes[i+1]);prev=i;
   }
   U.f.value=p-i;U.section.value=i;U.mouse.value.set(x,y);
   renderer.autoClear=false;renderer.render(world,camera);renderer.autoClear=true;
 };
}
