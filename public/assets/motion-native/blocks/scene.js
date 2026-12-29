import*as Z from"three";import*as e from"three";function J(){let c=new e.InstancedBufferGeometry,u=[],p=[],v=[],f=[],w=[],h=(t,n,a)=>new e.Vector3(t,n,a),i=[h(1,0,0),h(0,1,0),h(0,0,1)];function m(t,n){let a=p.length/3,r=n.map(([s,x])=>s.clone().multiplyScalar(.5).addScaledVector(x,.04)),y=r[1].sub(r[0]).cross(r[2].sub(r[0])).dot(t);t.normalize(),n.forEach(([s,x],l)=>{p.push(...s.multiplyScalar(.5).toArray()),v.push(...x.toArray()),f.push(...t.toArray()),w.push(l===1||l===2?1:0,l>=2?1:0)});for(let s=1;s<n.length-1;s++)u.push(a,a+s+(y<0?1:0),a+s+(y<0?0:1))}for(let t=0;t<3;t++)for(let n of[-1,1]){let a=i[t].clone().multiplyScalar(n),r=i[(t+1)%3],y=i[(t+2)%3];m(a.clone(),[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,x])=>{let l=r.clone().multiplyScalar(s).addScaledVector(y,x);return[a.clone().add(l),l.negate()]}));for(let s of[-1,1]){let x=r.clone().multiplyScalar(s),l=a.clone().add(x);m(l.clone(),[[a,-1],[x,-1],[x,1],[a,1]].map(([b,R])=>[l.clone().addScaledVector(y,R),b.clone().addScaledVector(y,R).negate()]))}}for(let t of[-1,1])for(let n of[-1,1])for(let a of[-1,1]){let r=h(t,n,a);m(r.clone(),i.map(y=>[r.clone(),y.clone().multiply(r).sub(r)]))}c.setIndex(u);for(let[t,n,a]of[["position",p,3],["normal",f,3],["bevel",v,3],["uv",w,2]])c.setAttribute(t,new e.Float32BufferAttribute(n,a));return c}function U({renderer:c,items:u,mobile:p}){let v=new e.Scene,f=new e.PerspectiveCamera(53.13010235,1,.018,20);f.position.z=1;let w=23094,h=()=>(w=Math.imul(1664525,w)+1013904223>>>0)/4294967296,i=u.map(({image:o})=>{let d=new e.Texture(o);return d.anisotropy=Math.min(c.capabilities.getMaxAnisotropy(),4),d.needsUpdate=!0,d}),m=["#ffb879","#ffda99","#ffc696","#86c7ff","#ff9368","#bce964"].map(o=>new e.Color(o).convertLinearToSRGB()),t={clock:{value:0},phase:{value:0},idx:{value:0},aspect:{value:1},pixel:{value:900},cursor:{value:new e.Vector2},sheet:{value:new e.Vector2},tint:{value:new e.Color},before:{value:null},after:{value:null}},n=`
    uniform float clock,phase,idx,aspect,pixel;
    uniform vec2 cursor,sheet;
    uniform vec3 tint;
    const float tau=6.2831853;
    mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    float ramp(float a,float b,float x){return smoothstep(a,b,x);}
    float surge(){return max(0.,sin(phase*3.14159265));}
    float hash(vec2 p){
      vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
      a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);
    }
  `,a=(o,d,g={})=>new e.ShaderMaterial({uniforms:t,vertexShader:n+o,fragmentShader:n+d,...g});function r(o,d){o.frustumCulled=!1,o.renderOrder=d,v.add(o)}let y=a(`
    varying vec2 st;
    void main(){st=uv-.5;gl_Position=vec4(position.xy,1.,1.);}
  `,`
    varying vec2 st;
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec2 q=st*vec2(aspect,1.)-.026*cursor;
      vec2 a=q/vec2(max(.33,sheet.x),.75);
      float power=surge();
      vec2 cone=rot(-.56)*a;
      vec2 uv=vec2(.55*cone.x-.017*clock,cone.y*1.95);
      float fog=noise(uv*3.)*.55+noise(uv*7.)*.28+noise(uv*16.)*.14+noise(uv*36.)*.08;
      vec3 ice=vec3(.63,.75,.85);
      vec3 hue=mix(ice,tint,ramp(-.28,.37,-cone.x));
      float flare=exp(-9.*length(vec2(.55*(cone.x+.64),cone.y-.064)));
      float wash=exp(-9.*abs(cone.y+.08*sin(cone.x*4.)))*fog;
      float throat=exp(-7.2*length(q-.08*cursor))*pow(power,4.);
      vec3 col=vec3(.017,.018,.023)+hue*(fog*.052+.28*wash+.39*flare)+throat*tint*.81;
      float slit=abs(q.y-.28*q.x+.065*sin(q.x*6.+clock*.08));
      col+=hue*power*power*(.115*exp(-26.*slit)+.089*exp(-118.*slit));
      col*=1.-.87*ramp(.27,.55,abs(st.y));
      col+=(hash(gl_FragCoord.xy)-.5)*.015;
      gl_FragColor=vec4(col,1.);
    }`,{depthWrite:!1,depthTest:!1});r(new e.Mesh(new e.PlaneGeometry(2,2),y),-3);let s=`
    vec3 arc(vec4 r,float t){
      float a=r.x*tau+.043*t+.11*sin(t*.07+r.y*tau)+idx*.31;
      float ring=.68+.18*sin(3.*a+r.w)+.12*(r.z-.5);
      float w=(r.y-.5)*(.11+.55*r.w*r.w);
      vec2 uv=rot(.38+idx*.038)*vec2(1.16*ring*cos(a),.41*ring*sin(a)+w);
      uv.x*=max(.417,aspect*.73);
      float z=.24*sin(a)-.34+.53*(r.z-.5);
      vec2 extent=sheet*.5;
      float outside=max(abs(uv.x)/extent.x,abs(uv.y)/extent.y);
      float depth=mix(min(z,-.135),.53*r.z,ramp(1.,1.27,outside));
      uv+=cursor*(.04+.052*r.w);
      return vec3(uv*(1.-depth),depth);
    }
  `,x=a(s+`
    attribute vec4 bond,rnd;
    attribute vec3 bevel;
    varying vec3 n,wp;
    varying vec2 siteUV,local;
    varying vec4 v;
    varying float materialSide;
    void main(){
      vec2 tile=bond.xy-.5;
      vec3 p=vec3(tile*sheet,0.);
      vec3 scale=vec3(bond.zw*sheet,bond.w*sheet.y*(.72+.53*rnd.y));
      vec3 piece=position*scale;
      piece.z-=.5*scale.z;
      vec3 N=normal;
      float loose=step(.5,bond.x-1.);
      float mixIn=0.,intensity=1.;
      vec3 spin;
      if(loose>.5){
        p=arc(rnd,clock);
        float width=(.005+.076*pow(fract(rnd.x*141.),6.))*(.8+.4*rnd.w)*min(1.,aspect+.11);
        piece=(position+.055*bevel)*width*vec3(1.,.34+.31*rnd.z,.41+.24*rnd.y);
        vec2 edge=abs(p.xy/(1.-p.z))-.5*sheet;
        float opening=ramp(.038,.158+width,max(edge.x,edge.y));
        float flyZ=mix(min(-.17,p.z),p.z,opening);
        p.xy*=(1.-flyZ)/(1.-p.z);
        p.z=flyZ;
        spin=tau*rnd.xyz+clock*(.16*rnd.y+.044);
        p.xy=rot(1.54*surge())*p.xy;
        p.z-=.76*surge();
        mixIn=1.;
      }else{
        float radius=length(tile);
        float angle=atan(tile.y+.001,tile.x+.001);
        float wake=ramp(.045,.97,.45+.63*tile.x+.37*tile.y+.085*sin(angle*3.+idx)+.087*rnd.w);
        float depart=ramp(.012+.254*wake,.287+.18*wake,phase);
        float land=ramp(.533+.18*wake,.734+.254*wake,phase);
        mixIn=depart-land;
        float depth=-3.38*pow(rnd.z,1.53)+.67+(phase-.5)*5.;
        float swirl=angle+phase*5.75+.74*depth+1.7*radius+.24*rnd.x;
        float R=(.275+radius*.84+.23*rnd.y)*(.92+.13*sin(3.*swirl+depth));
        vec2 wave=R*vec2(cos(swirl),sin(swirl));
        wave+=vec2(.145*cos(depth*1.49+idx),.115*sin(depth*1.87));
        wave.x*=.66+.27*aspect;
        vec3 fly=vec3(wave+cursor*.17,depth);
        p=mix(p,fly,mixIn);
        piece+=bevel*scale*.067*mixIn;
        piece*=1.+mixIn*(.18+2.4*pow(rnd.x,7.));
        spin=mixIn*vec3(3.5*(rnd.w-.5),6.*(rnd.y-.5),swirl-angle+.45*rnd.y);
        intensity=1.-ramp(.71,.99,p.z);
      }
      piece.xy=rot(spin.z)*piece.xy;N.xy=rot(spin.z)*N.xy;
      piece.yz=rot(spin.x)*piece.yz;N.yz=rot(spin.x)*N.yz;
      piece.xz=rot(spin.y)*piece.xz;N.xz=rot(spin.y)*N.xz;
      p+=piece;
      vec2 turn=cursor*vec2(.052,.031)+vec2(.021*sin(clock*.32),.008*cos(clock*.28));
      p.xz=rot(turn.x)*p.xz;N.xz=rot(turn.x)*N.xz;
      p.yz=rot(turn.y)*p.yz;N.yz=rot(turn.y)*N.yz;
      p.y+=.019;
      // Clear the fully assembled artwork, even when a large stone passes close to the lens.
      if(loose>.5){
        float z=mix(min(-.109,p.z),p.z,ramp(.02,.28,surge()));
        p.xy*=(1.-z)/(1.-p.z);p.z=z;
      }
      n=N;wp=p;
      local=uv;
      siteUV=bond.xy+position.xy*bond.zw;
      materialSide=step(.99,normal.z)*(1.-loose);
      v=vec4(mixIn,rnd.y,loose,intensity);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,`
    uniform sampler2D before,after;
    varying vec3 n,wp;
    varying vec2 siteUV,local;
    varying vec4 v;
    varying float materialSide;
    void main(){
      vec3 V=normalize(vec3(0.,0.,1.)-wp);
      vec3 L=normalize(vec3(-.77,.43,-.19)-wp*.24);
      vec3 B=normalize(vec3(.55,.89,.46));
      vec2 gap=min(local,1.-local);
      float d=min(gap.x,gap.y);
      float trim=1.-ramp(.002,.022,d);
      float grain=hash(floor(local*117.));
      vec3 N=normalize(n+.075*(grain-.5));
      float key=max(0.,dot(L,N));
      float cold=max(0.,dot(B,N));
      vec3 coal=mix(vec3(.058,.061,.07),vec3(.37,.35,.33),v.y*v.y);
      vec3 colour=coal*(.19+1.14*key*tint+.52*cold*vec3(.72,.83,1.));
      colour+=(.12*key+.095*cold)*trim+pow(max(0.,dot(N,normalize(L+V))),27.)*tint*1.46;
      colour+=(.107*key+.029)*grain;
      colour+=pow(max(0.,dot(N,normalize(B+V))),26.)*vec3(.19,.225,.29);
      float polish=ramp(.82,.978,v.y);
      colour+=polish*(.32*key+.11*cold)*tint;
      colour+=pow(1.-abs(dot(n,V)),3.)*(.26*key*tint+.04);
      if(materialSide>.5){
        vec3 prev=texture2D(before,siteUV,-.39).rgb;
        vec3 next=texture2D(after,siteUV,-.39).rgb;
        vec3 art=mix(prev,next,ramp(.32,.69,phase));
        float shine=wp.x-.41*wp.y-.28*cursor.x-.56*sin(.48*clock);
        art+=vec3(.033,.031,.028)*exp(-shine*shine*39.);
        colour=mix(art,colour,v.x*.75);
        colour+=trim*(.022+.22*v.x)*(.33+key);
      }
      float edgeY=abs(gl_FragCoord.y/pixel-.5);
      colour*=mix(1.,.92,v.z)*v.w;
      colour*=1.-(.86*max(v.x,v.z))*ramp(.274,.403,edgeY);
      colour+=v.x*pow(surge(),5.)*tint*.055*ramp(.23,.8,wp.z);
      colour*=.21+.79*ramp(-3.7,.1,wp.z);
      gl_FragColor=vec4(colour,1.);
    }`),l=J(),b=[],R=[],A=p?25:48,C=p?78:48;for(let o=0;o<C;o++){let d=.5*(o%2);for(let g=0;g<A+d;g++){let N=Math.max(0,g-d),E=Math.min(A,g+1-d);b.push((N+E)*.5/A,(o+.5)/C,(E-N)/A,1/C)}}for(let o=0;o<(p?280:570);o++)b.push(2,0,0,0);for(let o=0;o<b.length;o++)R.push(h());l.setAttribute("bond",new e.InstancedBufferAttribute(Float32Array.from(b),4)),l.setAttribute("rnd",new e.InstancedBufferAttribute(Float32Array.from(R),4)),l.instanceCount=b.length/4,r(new e.Mesh(l,x),-1);let F=p?9100:22800,V=new e.BufferGeometry;V.setAttribute("position",new e.BufferAttribute(new Float32Array(3*F),3)),V.setAttribute("randoms",new e.BufferAttribute(Float32Array.from({length:F*4},h),4));let O=a(s+`
    attribute vec4 randoms;
    varying vec3 ink;
    void main(){
      vec4 r=randoms;
      vec3 p=arc(r,clock);
      float power=surge();
      float z=2.1*r.x-1.43+phase*.45;
      float a=7.*phase+5.7*z+tau*floor(r.y*3.)/3.+r.w*.72+r.z*.084;
      float radius=.16+.48*r.z+.023*sin(a*6.)+.38*pow(r.w,8.);
      radius*=.79;
      vec3 tunnel=vec3(radius*vec2(cos(a),sin(a))+cursor*.19,z);
      float back=min(-.119,p.z);
      p.xy*=(1.-back)/(1.-p.z);p.z=back;
      p=mix(p,tunnel,pow(power,1.45));
      p.y+=.019;
      float energy=(.12+.98*pow(r.w,3.))*(.79+.21*sin(1.48*clock+127.*r.z));
      ink=mix(tint,vec3(.77,.87,1.),r.y*r.y)*energy*(.9+.33*power);
      ink*=1.-ramp(.58,.94,p.z);
      ink*=1.-.89*ramp(.305,.435,abs(p.y/max(.01,1.-p.z)));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=clamp((.54+1.68*r.w+3.*pow(r.y,60.))*pixel*.0013/max(1.-p.z,.22),1.,12.);
    }`,`
    varying vec3 ink;
    void main(){
      float q=length(gl_PointCoord-.5);
      gl_FragColor=vec4(ink,(1.-ramp(.04,.5,q))*.87);
    }`,{blending:e.AdditiveBlending,transparent:!0,depthWrite:!1});r(new e.Points(V,O),2);function Y(o,d,g,N){let E=c.domElement,M=E.clientWidth/E.clientHeight;if(!Number.isFinite(M)||M<=0)return;let z=Math.min(u.length-2,Math.max(0,Math.floor(o))),T=Math.min(1,Math.max(0,o-z)),q=T*T*(3-2*T),_=W=>u[W].image.naturalWidth/u[W].image.naturalHeight,G=e.MathUtils.lerp(_(z),_(z+1),q),L=Math.min(p?.615:.679,M*(p?.87:.855)/G);f.aspect=M,f.updateProjectionMatrix(),t.aspect.value=M,t.pixel.value=E.height,t.clock.value=N,t.phase.value=T,t.idx.value=z+T,t.cursor.value.set(d,-g),t.sheet.value.set(L*G,L),t.tint.value.copy(m[z]).lerp(m[z+1],q),t.before.value=i[z],t.after.value=i[z+1],c.render(v,f)}function K(){for(let o of v.children)o.geometry.dispose(),o.material.dispose();for(let o of i)o.dispose()}return{draw:Y,dispose:K}}var H=document.querySelector(".gallery-surface"),D=document.querySelector(".view-site strong"),Q=document.querySelector(".view-site span"),X=[["george-entwistle","George Entwistle","Driveways & paving"],["skipton-cheese-stall","Skipton Cheese Stall","Food & retail"],["a-coffey-construction","A. Coffey Construction","Building & renovations"],["trawden-arms","Trawden Arms","Food & rooms"],["pendle-kitchen","Pendle Kitchen","Caf\xE9 & takeaway"],["1664-gas-services","1664 Gas Services","Gas & heating"]],I=c=>parent.postMessage({type:c},location.origin),B=innerWidth/innerHeight<.9,j=B,S=!1,k,P;window.disposeScene=()=>{S||(S=!0,window.motionReady=!1,P?.dispose(),k?.dispose(),k?.forceContextLoss())};async function $(){let c=await Promise.all(X.map(async([i,m,t])=>{let n=new Image;n.decoding="async";let a=i+(j?"":"-wide");return n.src=["george-entwistle","1664-gas-services","trawden-arms"].includes(i)?"../shared/"+a+".webp":!j&&i==="pendle-kitchen"?"/assets/portfolio-pendle-kitchen-desktop.webp":"/assets/home/selected/"+a+".jpg",await n.decode(),{image:n,title:m,category:t}}));if(await document.fonts.ready,S)return;let u=document.createElement("canvas"),p=u.getContext("webgl2",{alpha:!0,antialias:!0,powerPreference:"default"});if(!p)throw Error("No WebGL");u.addEventListener("webglcontextlost",()=>{S||I("motion-error")}),k=new Z.WebGLRenderer({canvas:u,context:p,antialias:!0,alpha:!0}),H.append(u);let v,f,w=-1;function h(){v=H.clientWidth,f=H.clientHeight;let i=Math.min(devicePixelRatio||1,B?3:2,Math.sqrt(42e5/(v*f)));k.setPixelRatio(i),k.setSize(v,f,!1)}h(),P=U({renderer:k,items:c,mobile:B}),window.renderScene=i=>{if(S)return;(v!==H.clientWidth||f!==H.clientHeight)&&h();let m=i*(c.length-1),t=Math.floor(m),n=Math.max(0,Math.min(1,(m-t-.14)/.72)),a=t+n*(.55+.45*n*(3-2*n)),r=Math.round(a);r!==w&&(D.textContent=c[r].title,Q.textContent=c[r].category,w=r),D.parentNode.style.opacity=String(1-.64*Math.min(1,Math.max(0,(Math.abs(r-a)-.22)/.21))),P.draw(a,0,0,i*18,0)},window.renderScene(0),window.motionReady=!0,I("motion-ready")}$().catch(c=>{S||(console.error(c),I("motion-error"))});addEventListener("pagehide",window.disposeScene);
