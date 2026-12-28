// The town and the sculptures share one warm grey studio. A small shadow
// frustum follows the camera. Screen-space contact shading resolves window reveals.
export function porcelain(T,scene,renderer,camera,small){
 const size=small?1024:2048;
 const shadow=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType)});
 const target=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType),samples:small?0:2});
 const out=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const sun=new T.OrthographicCamera(-22,22,22,-22,1,95);
 const depth=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
 const U={lightVP:{value:new T.Matrix4()},shadowTex:{value:shadow.depthTexture},paper:{value:target.texture},depthTex:{value:target.depthTexture},
   direction:{value:new T.Vector3(.46,1,.39).normalize()},res:{value:new T.Vector2()},
   focal:{value:10},aperture:{value:.4},focus:{value:new T.Vector2()},shift:{value:new T.Vector2()},
   flight:{value:0},time:{value:0},clock:{value:0},mouse:{value:new T.Vector2()},touch:{value:0}};
 const vertexShader=`
  #ifdef OBJECT
  attribute float kind;
  #else
  attribute vec3 tint;
  #endif
  varying vec3 n,w,col;
  varying float grade;
  void main(){
    vec4 p=vec4(position,1.); vec3 N=normal;
    #ifdef USE_INSTANCING
     p=instanceMatrix*p;
     mat3 m=mat3(instanceMatrix);
     N=m*(N/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
    #endif
    w=(modelMatrix*p).xyz;
    n=normalize(mat3(modelMatrix)*N);
    #ifdef OBJECT
     grade=kind;
     col=kind<.5?vec3(.831,.958,.389):kind<1.5?vec3(.981,.981,.969):kind<2.5?vec3(.267,.278,.267):vec3(.918,.923,.895);
    #else
     col=tint;grade=-1.;
    #endif
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
  }`;
 const fragmentShader=`
  varying vec3 n,w,col;
  varying float grade;
  uniform vec3 direction;
  uniform mat4 lightVP;
  uniform sampler2D shadowTex;
  uniform float clock,touch,time,flight;
  uniform vec2 mouse;
  float line(float x,float r){float a=max(fwidth(x),.0004);return (1.-smoothstep(r,r+a,abs(fract(x+.5)-.5)))*min(1.,r/a);}
  float shade(vec3 N,vec3 world){
    vec3 uv=(lightVP*vec4(world+N*.018+direction*.016,1.)).xyz*.5+.5;
    float bound=1.-smoothstep(.39,.488,max(abs(uv.x-.5),abs(uv.y-.5)));
    if(bound<=0.)return 0.;
    float val=0.;
    for(int i=0;i<9;i++){
      float f=float(i)+.3;
      vec2 dir=vec2(cos(f*2.39996),sin(f*2.39996))*sqrt(f);
      float z=texture2D(shadowTex,uv.xy+dir*.00051).x;
      val+=smoothstep(.00014,.00076,uv.z-z);
    }
    return val*bound/9.;
  }
  void main(){
    vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
    vec3 V=normalize(cameraPosition-w);
    float dist=length(cameraPosition-w);
    float sun=max(dot(N,direction),0.);
    float occ=shade(N,w);
    float sky=N.y*.5+.5;
    float key=sun*(1.-.922*occ);
    vec3 c=col*(.748+.126*sky+.158*key+.056*max(0.,-N.x)*sky+.055*max(0.,N.z));
    c+=vec3(.004,.007,.012)*(1.-sun);
    float fres=1.-clamp(dot(N,V),0.,1.);
    vec3 R=reflect(-V,N);
    float b=pow(max(0.,1.-abs(R.y*.78+R.x*.37-.26)),8.);
    if(grade<-.5){
     if(col.r<.791&&col.g<.79)c+=vec3(.91,.94,1.)*(.057*sky+.082*pow(fres,2.)+.089*b);
     c*=.951+.049*smoothstep(0.,.37,w.y);
     if(w.y<.054&&N.y>.91&&dist<38.){
       vec2 coord=w.xz*vec2(1.75,2.95);
       coord.x+=mod(floor(coord.y),2.)*.5;
       float cut=max(line(coord.x,.011),line(coord.y,.014));
       c-=cut*.137*(1.-smoothstep(9.,29.,dist));
       vec2 under=w.xz-vec2((8.43-.28*touch-.32*min(4.*clock,1.))/2.12,1.42);
       under=mat2(.9582,.28595,-.28595,.9582)*under;
       c*=1.-.246*exp(-dot(under*vec2(1.034,2.31),under*vec2(1.034,2.31)));
       float tile=fract(sin(dot(floor(coord),vec2(45.17,37.111)))*1207.24);
       c+=(tile-.5)*.024;
     }
    }else{
      float white=exp(-abs(R.y+.22*R.x-.54)*17.);
      float rim=pow(fres,3.);
      vec3 pearl=.5+.5*cos(R.y*5.4+R.x*3.1+time*.147+vec3(0.,1.91,3.98));
      if(grade>1.5&&grade<2.5){
        c=vec3(.132,.144,.148)+vec3(.37)*sky*sky+vec3(.44)*white+.21*b+.23*rim;
        c+=.06*pearl;
      }else{
        c+=.13*key*key+.085*b+(.088+.06*touch)*white+(.108+.051*pearl)*rim;
        float brush=sin((w.y+.177*w.x)*475.);
        c+=.006*brush;
        if(grade<.5)c+=.073*vec3(.53,.61,.12)*sun;
      }
    }
    c*=1.-.086*occ;
    float mist=smoothstep(14.,40.,dist);
    c=mix(c,vec3(.997,.997,.994),mist*.987);
    gl_FragColor=vec4(c,1.);
  }`;
 const mat=object=>new T.ShaderMaterial({uniforms:U,defines:object?{OBJECT:1}:{},vertexShader,fragmentShader,side:T.DoubleSide});
 const surface=mat(false),enamel=mat(true);
 const plane=new T.PlaneGeometry(2,2);
 const post=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:U,
   vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;
    uniform vec2 res,focus,shift;
    uniform sampler2D paper,depthTex;
    uniform float flight,aperture,focal;
    float hash(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711056,.00583715))));}
    float D(vec2 uv){return 4.32/(96.-texture2D(depthTex,uv).x*95.955);}
    vec3 P(vec2 uv,float z){return vec3((uv*2.-1.+shift)*focus*z,-z);}
    void main(){
      float n=hash(gl_FragCoord.xy),z=D(v);
      vec3 c=texture2D(paper,v).rgb;
      vec2 px=1./res;
      if(z<46.){
       vec3 pt=P(v,z);
       vec2 r=vec2(px.x,0.),s=vec2(0.,px.y);
       vec3 a=P(v+r,D(v+r))-pt,b=pt-P(v-r,D(v-r));
       vec3 g=P(v+s,D(v+s))-pt,h=pt-P(v-s,D(v-s));
       vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(g.z)<abs(h.z)?g:h));
       float ao=0.;
       float radius=min(.88,.14+.031*z);
       for(int i=0;i<${small?10:16};i++){
         float f=float(i)+.66;
         float t=f*2.39996+n*6.28;
         float k=f/${small?'10.':'16.'};
         vec2 uv=v+vec2(cos(t),sin(t))*(radius*k*k/(2.*z*focus)+px);
         vec3 q=P(uv,D(uv))-pt;
         float d=length(q)+.00002;
         ao+=max(0.,dot(q,N)/d-.073-.0022/d)*(1.-smoothstep(.1*radius,radius,d));
       }
       c*=1.-min(.48,ao*${small?'.099':'.065'}*(1.-smoothstep(15.,38.,z)));
      }
      float coc=clamp(abs(1.-focal/z)-.18,0.,1.);
      float blur=coc*aperture*res.y*.0052;
      if(blur>.38||flight>.075){
       vec3 sum=vec3(0.);float total=0.;
       for(int j=0;j<10;j++){
        float f=float(j)+.42;
        vec2 d=vec2(cos(2.4*f+n*3.),sin(2.4*f+n*3.));
        vec2 uv=v+px*blur*sqrt(f*.1)*d+(v-.5)*flight*(f-4.81)*.0063;
        float amount=.03+smoothstep(.62,.94,D(uv)/z);
        sum+=texture2D(paper,uv).rgb*amount;total+=amount;
       }
       c=mix(c,sum/total,min(.875,blur*.38+flight*.72));
      }
      c=vec3(1.)-max(vec3(0.),1.-c)*vec3(.997,1.02,1.038);
      c+=(n-.5)*.012;
      gl_FragColor=vec4(c,1.);
   }`});
 const sheet=new T.Mesh(plane,post);sheet.frustumCulled=false;out.add(sheet);
 const aim=new T.Vector3();let old=-1,lastT=-9;
 return {surface,enamel,U,draw({p,t,x,y,hover,flight,focal}){
   const res=renderer.getDrawingBufferSize(U.res.value);
   if(target.width!==res.x||target.height!==res.y)target.setSize(res.x,res.y);
   U.clock.value=p;U.time.value=t;U.touch.value=hover;U.flight.value=flight;U.focal.value=focal;
   U.aperture.value=small?.71:.94;
   const e=camera.projectionMatrix.elements;
   U.focus.value.set(1/e[0],1/e[5]);U.shift.value.set(e[8],e[9]);
   if(Math.abs(old-p)>.006||t-lastT>.14||hover>.02){
    old=p;lastT=t;
    aim.set(0,1,-27*p);
    sun.position.copy(aim).addScaledVector(U.direction.value,45);
    sun.lookAt(aim);sun.updateMatrixWorld();
    U.lightVP.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
    scene.overrideMaterial=depth;
    renderer.setRenderTarget(shadow);renderer.render(scene,sun);
    scene.overrideMaterial=null;
   }
   renderer.setRenderTarget(target);renderer.render(scene,camera);
   renderer.setRenderTarget(null);renderer.render(out,cam);
 }};
}
