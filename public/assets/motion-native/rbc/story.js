;(() => {
  'use strict'
  const section=document.querySelector('#layers')
  if(!section)return
  const one=selector=>section.querySelector(selector)
  const clip=x=>Math.min(1,Math.max(0,x))
  const smooth=x=>{x=clip(x);return x*x*(3-2*x)}
  const canvas=one('canvas'),cut=one('.strata-cut'),pointer=one('.strata-point')
  const materials=one('.strata-materials'),steps=Array.from(materials.querySelectorAll('.course'))
  const focus=document.createElement('span')
  focus.className='strata-focus'
  focus.setAttribute('aria-hidden','true')
  materials.append(focus)
  const narrow=matchMedia('(max-width:850px)')
  // Colour quantiles sampled from the V6 section images and the six Vuba swatches.
  const colours=
[
 "382f20 474238 5a4e44 665b4a 6d6459 756f68 877a67 978371 a6937e a8a198 c4b8a1 eedec3",
 "1e1c1a 2b2626 302f29 373534 3a3a3c 44403d 504939 504e4c 5d5752 68655d 82765d 9d9070",
 "695f4b 9c825e a29281 a9a395 bbae9c c3b8a5 d5c0a9 dacbb7 e5d3c0 e7e0d3 f3ecdc fbf8f0",
 "0b0100 18090c 36200c 4a301d 644723 7f6719 9f7d29 90867e c8ab61 c8be98 dad3b5 ffedbb",
 "39352d 575551 766957 737576 798089 868c91 8f969f a1a4a3 b5afa8 b7bcbc cccbc3 dedfdc",
 "333431 585956 6d6e6b 7a7d79 898b8b 969995 a4a5a0 afafab b9bcb8 c6c7c2 d3d6d3 e7eae5",
 "10110e 26282a 39393b 484848 575958 6f6f6f 808283 979797 abaca9 bfc1be d5d5d7 ecedea",
 "04080b 111514 21251f 303128 393c36 404544 4e504d 5a5d5a 6a6d67 7b7e7b 979a97 c9d1ce"
]

  // The same world coordinates drive the stone geometry, the two mesh sheets,
  // the directional light pass, the floating callout and the studio floor.
  const gaps=[0,.34,.32,.33,.32]
  const depths=[.33,.016,.19,.016,.102]
  const heights=phase=>{
    const y=[0]
    for(let i=1;i<5;i++)y[i]=y[i-1]+depths[i-1]+gaps[i]*(1-entry)*(1-smooth(phase*4-(i-1)))
    return y
  }
  const sceneVS=`#version 300 es
    precision highp float;
    layout(location=0) in vec3 corner;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec3 center;
    layout(location=3) in vec3 radius;
    layout(location=4) in vec3 seed;
    uniform float layer,advance,ground,depth;
    uniform mat3 view, light;
    uniform vec2 zoom;
    uniform bool casting;
    out vec3 N, pos, tint;
    out vec4 lightCoord;
    uniform vec3 palette[12];
    void main(){
      vec3 local = center;
      bool mesh = layer==1. || layer==3.;
      if(mesh) {
        local=corner;
        tint=vec3(.61,.565,.5);
        N=normal;
      }else{
        float a=seed.x, c=cos(a),s=sin(a);
        mat3 twist=mat3(c,s,0,-s,c,0,0,0,1);
        float b=seed.y,d=cos(b),e=sin(b);
        twist=mat3(d,0,e,0,1,0,-e,0,d)*twist;
        float irregular=.83+.32*fract(dot(corner,vec3(4.1,2.75,8.62))+seed.x*51.);
        local+=twist*corner*radius*irregular;
        if(layer==4.)local.y=min(.103,local.y);
        N=normalize(twist*normal/radius);
        tint=palette[int(seed.z)];
        if(layer==0.)tint=tint*vec3(.736,.778,.813)+vec3(.099,.111,.128);
        if(layer==2.)tint=tint*.84+vec3(.018,.025,.036);
        if(layer==4.)tint=tint*vec3(1.12,1.037,.935);
      }
      // A travelling fold seats each mesh, the course over it settles in
      // small groups. The final pass draws the trowelled face into one plane.
      float action=sin(3.1415926*advance);
      float along=local.z*(layer<3.?1.:-1.);
      if(mesh){
        float fold=(along+1.)*.5-advance;
        // Conserve strand length around the leading edge as the sheet unrolls.
        float start=1.-(layer==1.?.59:.42)*(1.-advance);
        bool back=layer==3.;
        float u=back?local.x:local.z;
        if(u>start){
          float roll=layer==1.?.098:.079;
          float angle=(u-start)/roll;
          float bent=start+sin(angle)*(roll-local.y);
          local.y=roll-cos(angle)*(roll-local.y);
          vec2 norm=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*vec2(N.y,back?N.x:N.z);
          N.y=norm.x;
          if(back){local.x=bent;N.x=norm.y;}
          else{local.z=bent;N.z=norm.y;}
        }
        local.y+=action*(.09*fold+.025*sin(4.4*fold));
        local.z+=.08*action;
      }else if(layer>0.){
        local.y+=action*(.07*along+.028*fract(seed.x*12.13));
      }
      pos=local+vec3(0,ground,0);
      vec3 shadow=light*(pos-vec3(0,.8,0));
      lightCoord=vec4(shadow.xy/2.22,-shadow.z*.4,1.);
      if(casting){gl_Position=lightCoord;return;}
      vec3 p=view*(pos-vec3(0,depth,0));
      gl_Position=vec4(p.xy*zoom,-p.z*.38,1.-p.z*.075);
    }`
  const shadeFS=`#version 300 es
    precision highp float;
    in vec3 N,pos,tint;
    in vec4 lightCoord;
    uniform vec3 sun,eye;
    uniform float layer,focusLayer;
    uniform sampler2D shadow;
    out vec4 colour;
    float hash(vec2 x){vec3 p=fract(x.xyx*.1031); p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float stone(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
    }
    void main(){
      // A soft penumbra opens up as the casting surface moves away.
      vec3 st=lightCoord.xyz*.5+.5;
      vec3 n=normalize(N);
      float lightness=max(0.,dot(n,sun)),shade=0.;
      float bias=.0007+.0008*(1.-lightness);
      float occluder=max(0.,st.z-texture(shadow,st.xy).r);
      float width=min(.012,.00125+occluder*.13);
      for(int i=0;i<8;i++){
        float f=float(i)*2.39996;
        vec2 delta=vec2(cos(f),sin(f))*width*sqrt(float(i)*.125);
        shade+=step(st.z-bias,texture(shadow,st.xy+delta).r);
      }
      shade*=.125;
      float halfDot=max(0.,dot(n,normalize(eye+sun)));
      float fres=pow(1.-max(0.,dot(eye,n)),3.);
      float noise=hash(floor(vec2(pos.x+pos.y*.52,pos.z+pos.y*.8)*647.));
      bool grid=layer==1.||layer==3.;
      vec3 ambient=mix(vec3(.34,.301,.259),vec3(.815,.824,.849),n.y*.5+.5);
      vec3 diffuse=vec3(1.,.937,.818)*lightness*shade*(grid?.49:.44);
      vec3 col=tint*(ambient+diffuse);
      col+=vec3(1.,.965,.91)*shade*pow(halfDot,grid?13.:28.)*(grid?.32:.137);
      col+=vec3(.12,.114,.105)*fres;
      vec2 pores=vec2(pos.x+.4*pos.z+pos.y*.35,pos.z+pos.y*.79)*96.;
      float vein=stone(pores*.23)+.27*stone(pores*.85)+.16*stone(pores*1.91);
      float stripe=1.-smoothstep(.002,.033,abs(vein-.78));
      col*=mix(.866,1.139,noise);
      if(layer==0.||layer==2.){
        col*=.74+.42*stone(pores)+.06*vein;
        col+=.134*stripe;
      }
      col+=vec3(.048,.036,.018)*(1.-min(1.,abs(layer-focusLayer)));
      colour=vec4(col,1.);
    }`
  const castFS=`#version 300 es
    precision highp float;
    void main(){}
  `
  const compositeVS=`#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`
  const compositeFS=`#version 300 es
    precision highp float;
    uniform sampler2D picture;
    uniform highp sampler2D relief;
    uniform mat3 view;
    uniform vec2 zoom;
    uniform float depth;
    in vec2 uv;out vec4 outputColor;
    float rect(vec2 p){
      vec2 d=abs(p)-vec2(.99);
      return length(max(d,0.))+min(max(d.x,d.y),0.);
    }
    void main(){
      vec2 xy=(uv*2.-1.)/zoom;
      vec4 col=texture(picture,uv);
      float value=texture(relief,uv).r;
      if(value>=.9999){
        // Ray / floor intersection and two soft contact shadows.
        vec3 origin=transpose(view)*vec3(xy,0.)+vec3(0.,depth+.033,0.);
        vec3 dir=transpose(view)*vec3(-xy*.075,1.);
        vec2 foot=(origin-dir*origin.y/dir.y).xz;
        float ao=.31*(1.-smoothstep(-.12,.19,rect(foot)));
        ao+=.205*(1.-smoothstep(-.21,.63,rect(foot-vec2(.14,-.05))));
        float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
        ao*=smoothstep(0.,.067,edge);
        outputColor=vec4(vec3(.198,.133,.081)*ao,ao);
        return;
      }
      // Short-range screen-space occlusion keeps gaps dark without outlining
      // the silhouette or painting detail into the empty mesh.
      float count=0.;
      for(int i=0;i<12;i++){
        float angle=float(i)*2.399963;
        vec2 off=vec2(cos(angle),sin(angle))*(.002+float(i)*.00125)*zoom;
        float dist=value-texture(relief,uv+off).r;
        count+=smoothstep(.00065,.0028,dist)*(1.-smoothstep(.004,.023,dist));
      }
      vec3 surface=col.rgb*(1.-count*.045);
      outputColor=vec4(surface,1.);
    }`

  // Low-poly crushed stone. Shared geometry is instanced, with each mineral's
  // size, position, orientation and colour fixed by a deterministic seed.
  function geometry(){
    let id=10121
    function random(){id=(1664525*id+1013904223)>>>0;return id/4294967296}
    const unit=a=>{const len=Math.hypot(...a);return a.map(x=>x/len)}
    const minus=(a,b)=>a.map((x,i)=>x-b[i])
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
    const faces=[],lattice=[]
    const diagonal=(1+Math.sqrt(5))/2
    const vertices=[]
    for(let axis=0;axis<3;axis++)for(const i of [-1,1])for(const j of [-1,1]){
      let vertex=[0,i,j*diagonal];vertices.push(vertex.slice(axis).concat(vertex.slice(0,axis)))
    }
    for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){
      const [a,b,c]=[vertices[i],vertices[j],vertices[k]]
      if(Math.max(...[[a,b],[b,c],[c,a]].map(([v,w])=>Math.hypot(...minus(v,w))))>2.001)continue
      let normal=unit(cross(minus(b,a),minus(c,a)))
      const turn=normal.reduce((m,v,q)=>m+v*a[q],0)<0
      if(turn)normal=normal.map(v=>-v)
      for(const v of turn?[a,c,b]:[a,b,c]){
        const p=unit(v)
        faces.push(...p,...unit(normal.map((s,n)=>s*.58+p[n]*.42)))
      }
    }
    for(const direction of [0,1]){
      const segments=40,thickness=.0058
      const co=(i,j,h,a)=>{
        const point=[(i/segments)*2-1+Math.sin(a)*thickness,.009+(direction?1:-1)*.002+Math.cos(a)*thickness*1.28,j/segments*2-1]
        const norm=[Math.sin(a),Math.cos(a),0]
        if(direction){point.reverse();norm.reverse()}
        return [...point,...norm]
      }
      for(let i=0;i<=segments;i++)for(let j=0;j<segments;j++)for(let side=0;side<4;side++){
        const a=side*Math.PI*.5,b=a+Math.PI*.5
        const p=co(i,j,0,a),q=co(i,j+1,0,a),r=co(i,j+1,0,b),s=co(i,j,0,b)
        lattice.push(...p,...q,...r,...p,...r,...s)
      }
    }
    function gravel(count,thickness){
      const size=2/count,rows=Math.round(thickness/size),chips=[]
      const pitch=thickness/rows
      for(let j=0;j<rows;j++)for(let i=0;i<count;i++)for(let k=0;k<count;k++){
        if(j<rows-1&&Math.min(i,k,count-1-i,count-1-k)>1)continue
        const rnd=(a,b)=>a+(b-a)*random()
        const stone=rnd(.65,1.03)*size
        chips.push((i+rnd(.19,.81))*size-1,(j+rnd(.28,.68))*pitch,(k+rnd(.19,.81))*size-1,
         stone,rnd(.645,.916)*pitch,stone*rnd(.74,1.075),random()*6.28,random()*6.28,random()*11.998)
      }
      if(count===22){
        for(let i=0;i<14;i++){
          const a=1.04+random()*.125,b=random()*1.8-.9,total=1+Math.floor(6*random())
          for(let j=0;j<total;j++){
            const r=.009+.026*random()
            const x=(i%2?a:b)+.18*(random()-.5),z=(i%2?b:a)+.18*(random()-.5)
            chips.push(x*(i%3?1:-1),r*.48-.03,z*(i%5?1:-1),r,r*.65,r*.84,random()*6.28,random()*6.28,random()*9.8)
          }
        }
      }
      return new Float32Array(chips)
    }
    return {
      faces:new Float32Array(faces),lattice:new Float32Array(lattice),
      chips:[gravel(22,depths[0]),null,gravel(44,depths[2]),null,gravel(80,depths[4])]
    }
  }
  function renderer(gl){
    const targets=[],buffers=[]
    const program=(vs,fs)=>{
      const program=gl.createProgram()
      for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
        const shader=gl.createShader(type)
        gl.shaderSource(shader,src);gl.compileShader(shader)
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader))
        gl.attachShader(program,shader);gl.deleteShader(shader)
      }
      gl.linkProgram(program)
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program))
      const map={}
      for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
        const {name}=gl.getActiveUniform(program,i)
        map[name.replace('[0]','')]=gl.getUniformLocation(program,name)
      }
      return {program,...map}
    }
    const shade=program(sceneVS,shadeFS),cast=program(sceneVS,castFS),composite=program(compositeVS,compositeFS)
    function target(index,width,height,depthOnly){
      const prev=targets[index]
      if(prev && prev.width===width && prev.height===height)return prev
      if(prev){gl.deleteFramebuffer(prev.frame);gl.deleteTexture(prev.depth);if(prev.colour)gl.deleteTexture(prev.colour)}
      const frame=gl.createFramebuffer()
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
      function texture(attachment,format,type,precision){
        const texture=gl.createTexture()
        gl.bindTexture(gl.TEXTURE_2D,texture)
        gl.texImage2D(gl.TEXTURE_2D,0,precision,width,height,0,format,type,null)
        for(const coord of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,coord,gl.CLAMP_TO_EDGE)
        for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.NEAREST)
        gl.framebufferTexture2D(gl.FRAMEBUFFER,attachment,gl.TEXTURE_2D,texture,0)
        gl.bindTexture(gl.TEXTURE_2D,null)
        return texture
      }
      const depth=texture(gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.DEPTH_COMPONENT24)
      const colour=depthOnly?null:texture(gl.COLOR_ATTACHMENT0,gl.RGBA,gl.UNSIGNED_BYTE,gl.RGBA8)
      if(depthOnly){gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Material framebuffer unavailable')
      return targets[index]={frame,width,height,colour,depth}
    }
    const bind=(slot,uniform,texture)=>{
      gl.activeTexture(gl.TEXTURE0+slot)
      gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(uniform,slot)
    }
    const {faces,lattice,chips}=geometry()
    const buffer=array=>{
      const obj=gl.createBuffer();buffers.push(obj)
      gl.bindBuffer(gl.ARRAY_BUFFER,obj);gl.bufferData(gl.ARRAY_BUFFER,array,gl.STATIC_DRAW);return obj
    }
    const shape=buffer(faces),grid=buffer(lattice)
    const vaos=chips.map(data=>{
      const vao=gl.createVertexArray();gl.bindVertexArray(vao)
      const vertex=(slot,step,offset,instanced=false)=>{
        gl.enableVertexAttribArray(slot)
        gl.vertexAttribPointer(slot,3,gl.FLOAT,false,step*4,offset*4)
        if(instanced)gl.vertexAttribDivisor(slot,1)
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,data?shape:grid)
      vertex(0,6,0);vertex(1,6,3)
      if(data){buffer(data);vertex(2,9,0,true);vertex(3,9,3,true);vertex(4,9,6,true)}
      return vao
    })
    gl.bindVertexArray(null)
    const palette=colours.map(row=>new Float32Array(row.split(' ').flatMap(col=>col.match(/../g).map(c=>parseInt(c,16)/255))))
    function turn(yaw,pitch){
      const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch)
      return new Float32Array([a,-d*b,b*c,0,c,d,-b,-d*a,c*a])
    }
    const eye=m=>[m[2],m[5],m[8]]
    let previousShadow,previousTarget
    const light=turn(-.44,.91)
    release=()=>{
      gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(null)
      vaos.forEach(o=>gl.deleteVertexArray(o))
      buffers.forEach(o=>gl.deleteBuffer(o))
      for(const t of targets){
        gl.deleteFramebuffer(t.frame);gl.deleteTexture(t.depth)
        if(t.colour)gl.deleteTexture(t.colour)
      }
      for(const p of [shade,cast,composite])gl.deleteProgram(p.program)
    }
    return (phase,index,choice,orbit)=>{
      const w=cut.clientWidth,h=cut.clientHeight
      if(!w||!h)return
      const compact=w<480
      const px=Math.min(Math.max(devicePixelRatio||1,1.63),3,2304/Math.max(w,h))
      const width=Math.round(w*px),height=Math.round(h*px)
      if(width!==canvas.width||height!==canvas.height){canvas.width=width;canvas.height=height}
      const shadowMap=compact?960:1536
      const projected=target(0,shadowMap,shadowMap,true),sample=target(1,width,height,false)
      let y=heights(phase)
      const yaw=.66+smooth(phase)*1.58+orbit+entry*.32
      const pitch=.315-.094*Math.sin(Math.PI*phase)+.217*smooth((phase-.6)/.4)+entry*.21
      const view=turn(yaw,pitch)
      const maxY=y[4]+depths[4]
      const centre=maxY*.5-.052
      const halfWidth=Math.hypot(Math.sin(yaw),.055)+Math.hypot(Math.cos(yaw),.055)
      const halfHeight=halfWidth*Math.sin(pitch)+maxY*.5*Math.cos(pitch)
      const size=Math.min(w/(2*halfWidth+.49),h/(2*halfHeight+.4))
      const zoom=[size*2/w,size*2/h]
      const setup=(program)=>{
        gl.useProgram(program.program);gl.uniform2fv(program.zoom,zoom)
        gl.uniformMatrix3fv(program.view,false,view);gl.uniform1f(program.depth,centre)
      }
      function draw(program,t,casting){
        gl.bindFramebuffer(gl.FRAMEBUFFER,t.frame)
        gl.viewport(0,0,t.width,t.height);gl.enable(gl.DEPTH_TEST)
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
        setup(program)
        gl.uniform1i(program.casting,casting?1:0);gl.uniformMatrix3fv(program.light,false,light)
        if(!casting){
          bind(0,program.shadow,projected.depth)
          gl.uniform3fv(program.sun,eye(light));gl.uniform3fv(program.eye,eye(view))
          gl.uniform1f(program.focusLayer,index)
        }
        // Drawing nearer courses first lets early-Z discard hidden minerals.
        for(let i=4;i>=0;i--){
          gl.uniform1f(program.ground,y[i]);gl.uniform1f(program.layer,i)
          gl.uniform1f(program.advance,entry+(1-entry)*smooth(phase*4-i+1))
          gl.bindVertexArray(vaos[i])
          if(chips[i]){
            gl.enable(gl.CULL_FACE)
            gl.uniform3fv(program.palette,palette[i===4?choice+2:i/2])
            gl.drawArraysInstanced(gl.TRIANGLES,0,faces.length/6,chips[i].length/9)
          }else{
            gl.disable(gl.CULL_FACE)
            gl.drawArrays(gl.TRIANGLES,0,lattice.length/6)
          }
        }
        gl.bindVertexArray(null);gl.disable(gl.CULL_FACE)
      }
      if(previousShadow!==phase-entry || projected!==previousTarget){
        draw(cast,projected,true);previousShadow=phase-entry;previousTarget=projected
      }
      draw(shade,sample,false)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,width,height);gl.disable(gl.DEPTH_TEST)
      setup(composite);bind(0,composite.picture,sample.colour);bind(1,composite.relief,sample.depth)
      gl.drawArrays(gl.TRIANGLES,0,3)
      const yMark=y[index]+depths[index]*.55-centre
      const xMark=.82*halfWidth;let zMark=0
      for(let i=1;i>=-1;i-=.01){
        const x=-xMark*Math.cos(yaw)+i*Math.sin(yaw),z=xMark*Math.sin(yaw)+i*Math.cos(yaw)
        if(Math.max(Math.abs(x),Math.abs(z))<1){zMark=i;break}
      }
      const scale=size/(1-(zMark*Math.cos(pitch)+yMark*Math.sin(pitch))*.075)
      let end=w*.5-xMark*scale
      const start=Math.max(compact?17:22,end-w*.115)
      pointer.style.left=start+'px'
      pointer.style.top=h*.5-(yMark*Math.cos(pitch)-zMark*Math.sin(pitch))*scale+'px'
      pointer.style.setProperty('--line',Math.max(0,end-start-(compact?14:18))+'px')
    }
  }

  const notes=steps.map(step=>step.closest('div').querySelector('p'))
  let entry=1, index=-1, last=0, gl, draw, release, observer, disposed=false
  window.motionReady=false
  function notify(type){
    if(parent!==window)parent.postMessage({type},location.origin)
  }
  function select(i){
    if(index===i)return
    index=i
    pointer.textContent=String(i+1).padStart(2,'0')
    steps.forEach((step,j)=>{
      step.dataset.current=String(i===j)
      notes[j].hidden=i!==j
    })
    focus.textContent=steps[i].lastChild.textContent
  }
  function paint(){
    if(disposed||!draw)return
    const approach=.58*one('.strata-frame').clientHeight
    const travel=innerHeight*(narrow.matches?1.37:1.66)
    const distance=last*(approach+travel)-approach
    entry=smooth(-distance/Math.max(1,approach))
    const phase=clip(distance/Math.max(1,travel))
    select(Math.round(phase*4))
    draw(phase,index,0,0)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    window.motionReady=false
    observer?.disconnect()
    removeEventListener('resize',refresh)
    visualViewport?.removeEventListener('resize',refresh)
    canvas.removeEventListener('webglcontextlost',fail)
    if(gl&&!gl.isContextLost()){
      release?.()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
    release=draw=gl=null
  }
  function fail(){
    if(disposed)return
    dispose()
    notify('motion-error')
  }
  function refresh(){
    try{paint()}catch{fail()}
  }
  window.renderScene=p=>{
    if(disposed)return
    last=Number.isFinite(p)?clip(p):0
    refresh()
  }
  window.disposeScene=dispose
  async function setup(){
    select(0)
    await Promise.all([document.fonts.ready,oneLogo.decode()])
    if(disposed)return
    gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false})
    if(!gl)throw Error('WebGL2 unavailable')
    canvas.addEventListener('webglcontextlost',fail)
    draw=renderer(gl)
    paint()
    if(!cut.clientWidth||!cut.clientHeight||gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Scene unavailable')
    addEventListener('resize',refresh)
    visualViewport?.addEventListener('resize',refresh)
    observer=new ResizeObserver(refresh)
    observer.observe(cut)
    window.motionReady=true
    notify('motion-ready')
  }
  const oneLogo=document.querySelector('.brand')
  setup().catch(fail)
})()
