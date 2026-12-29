import*as T from"three";var ie=[[638,[[[52,0],[52,114],[126,114],[126,286],[56,286],[56,388],[126,388],[126,494],[126,598,187.5,656],[249,714,354,714],[459,714,520.5,656],[582,598,582,494],[582,432],[456,432],[456,498],[456,546,428.5,573],[401,600,354,600],[308,600,280,573],[252,546,252,498],[252,388],[352,388],[352,286],[252,286],[252,114],[586,114],[586,0]]]],[452,[[[258,0],[258,606],[240,606],[146,384],[12,384],[155,700],[386,700],[386,0]]]],[618,[[[300,-14],[222,-14,164.5,12],[107,38,75.5,87],[44,136,44,204],[174,204],[174,162,203.5,131],[233,100,300,100],[368,100,404,135.5],[440,171,440,232],[440,304],[422,304],[405,284,370.5,266],[336,248,268,248],[208,248,156,274],[104,300,72,349.5],[40,399,40,469],[40,481],[40,551,73,603],[106,655,166,684.5],[226,714,306,714],[386,714,445,684],[504,654,536,601],[568,548,568,479],[568,240],[568,155,533.5,98.5],[499,42,438.5,14],[378,-14,300,-14]],[[304,350],[346,350,376.5,365],[407,380,423.5,407],[440,434,440,471],[440,479],[440,535,403.5,567.5],[367,600,304,600],[241,600,204.5,567.5],[168,535,168,479],[168,471],[168,434,184.5,407],[201,380,232,365],[263,350,304,350]]]]];import{BufferAttribute as Ge,BufferGeometry as Re,Float32BufferAttribute as He,FloatType as Te,InstancedBufferAttribute as Ve,InterleavedBuffer as Oe,InterleavedBufferAttribute as Le,MathUtils as je,TriangleFanDrawMode as We,TriangleStripDrawMode as Ye,TrianglesDrawMode as Ze,Uint16BufferAttribute as Je,Uint32BufferAttribute as Ke,Vector3 as Qe,Vector4 as $e}from"three";function Q(e,c=!1){let h=e[0].index!==null,b=new Set(Object.keys(e[0].attributes)),u=new Set(Object.keys(e[0].morphAttributes)),m={},g={},M=e[0].morphTargetsRelative,y=new Re;y.morphTargetsRelative=M;let z=0;for(let o=0;o<e.length;++o){let a=e[o],r=0,p=0;if(h!==(a.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+o+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let n in a.attributes){if(!b.has(n))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+o+'. All geometries must have compatible attributes; make sure "'+n+'" attribute exists among all geometries, or in none of them.'),null;m[n]===void 0&&(m[n]=[]),m[n].push(a.attributes[n]),r++}if(r!==b.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+o+". Make sure all geometries have the same number of attributes."),null;if(M!==a.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+o+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let n in a.morphAttributes){if(!u.has(n))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+o+".  .morphAttributes must be consistent throughout all geometries."),null;if(a.morphAttributes[n].length!==e[0].morphAttributes[n].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+o+'. All geometries must have the same number of morph targets for the "'+n+'" morph attribute.'),null;g[n]===void 0&&(g[n]=[]),g[n].push(a.morphAttributes[n]),p++}if(p!==u.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+o+". Make sure all geometries have the same number of morph attributes."),null;if(c){let n;if(h)n=a.index.count;else if(a.attributes.position!==void 0)n=a.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+o+". The geometry must have either an index or a position attribute"),null;y.addGroup(z,n,o),z+=n}}if(h){let o=0,a=[];for(let r=0;r<e.length;++r){let p=e[r].index;for(let n=0;n<p.count;++n)a.push(p.getX(n)+o);o+=e[r].attributes.position.count}y.setIndex(a)}for(let o in m){let a=ve(m[o]);if(!a)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+o+" attribute."),null;y.setAttribute(o,a)}for(let o in g){let a=g[o][0].length;if(a!==0){y.morphAttributes=y.morphAttributes||{},y.morphAttributes[o]=[];for(let r=0;r<a;++r){let p=[];for(let S=0;S<g[o].length;++S)p.push(g[o][S][r]);let n=ve(p);if(!n)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+o+" morphAttribute."),null;y.morphAttributes[o].push(n)}}}return y}function ve(e){let c,h,b,u=-1,m=0;for(let z=0;z<e.length;++z){let o=e[z];if(c===void 0&&(c=o.array.constructor),c!==o.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(h===void 0&&(h=o.itemSize),h!==o.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(b===void 0&&(b=o.normalized),b!==o.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let a=o.isInterleavedBufferAttribute?Te:o.gpuType;if(u===-1&&(u=a),u!==a)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;m+=o.count*h}let g=new c(m),M=new Ge(g,h,b),y=0;for(let z=0;z<e.length;++z){let o=e[z];if(o.isInterleavedBufferAttribute){let a=y/h;for(let r=0,p=o.count;r<p;r++)for(let n=0;n<h;n++){let S=o.getComponent(r,n);M.setComponent(r+a,n,S)}}else g.set(o.array,y);y+=o.count*h}return u!==void 0&&(M.gpuType=u),M}var Ce=new Float64Array(1),et=new Int32Array(Ce.buffer);function xe(e,c){let h=`
 varying vec3 n,d,o;
 void main(){
   vec4 a=modelViewMatrix*vec4(position,1.);
   n=normalMatrix*normal;d=-a.xyz;o=position;
   gl_Position=projectionMatrix*a;
 }`;function b(t){return new e.ShaderMaterial({uniforms:c,side:e.DoubleSide,defines:{MODE:t},vertexShader:h,fragmentShader:`
 varying vec3 n,d,o;
 uniform float time,p,power;
 uniform sampler2D noiseTex;
 float strip(float a,float b){return exp(-abs(a)*b);}
 vec3 film(vec3 r,float f){
   float iridescence=1.83*r.y+1.82*r.x+.94*r.z+1.34*f+.91*p+.21*time+o.y*.59;
   return .55+.45*cos(vec3(.3,2.25,4.16)+iridescence*2.6);
 }
 void main(){
   vec3 N=normalize(n);
   vec3 eye=normalize(d);
   vec3 R=reflect(-eye,N);
   float f=pow(1.-abs(dot(N,eye)),2.);
   float h=R.y+.32*R.x-.035*sin(time*.7);
   float streak=strip(.578-h,58.)+strip(.654-h,110.)*.5+.88*strip(h+.34,21.);
   float band=strip(.76-R.x-.17*R.y,9.)+.8*strip(R.x+.67-R.z*.23,14.);
   float top=smoothstep(.27,.97,h);
   float bright=pow(max(0.,dot(R,normalize(vec3(-.57,.43,.56)))),24.);
   vec3 tint=film(R,f);
   vec3 soft=vec3(.43,.71,1.)*(.082+top*.42)+vec3(.9,.49,.82)*.29*strip(h+.6,5.);
   vec3 c=vec3(.048,.04,.072)+soft+tint*(.15+.23*f);
   c+=mix(tint,vec3(1.),.52)*(.79*band+.57*streak+bright+.41*f);
   float grain=texture2D(noiseTex,o.xy*vec2(.12,2.4)).r;
   #if MODE==0
     c=mix(c,vec3(dot(c,vec3(.3,.44,.26)))*vec3(.87,.86,1.),.67);
     c*=.29+.28*grain;
     // Thin travelling strips are reflected by the outer ring and the rotating couplings.
     float arc=sin(atan(o.y,o.x)*3.+time*.58+R.z*.25);
     c+=.32*streak*vec3(.63,.73,1.)+.068*band*vec3(.93,.66,1.);
     c+=mix(vec3(.52,.79,1.),vec3(.94,.63,1.),.5+.5*arc)*(.27+1.21*pow(abs(arc),24.))*(.41*f+streak+.41*band);
   #elif MODE==1
     c=c*.74+tint*(.16+.12*power)+vec3(.26,.48,.51)*(f+.26*top);
     c+=.55*strip(f-.19,28.);
   #elif MODE==2
     // Diffraction on the face of the stamped sterling mark.
     float brush=.5+.5*sin((o.y+.1*o.x)*85.-.19*time);
     float a=.5+.5*cos(13.*o.y-7.*o.x+R.x*2.-time*.38);
     c=c*.55+mix(vec3(.64,.81,.97),vec3(.96,.73,.89),a)*(.38+.09*brush+.14*grain);
     c+=vec3(.76,.83,1.)*strip(o.y-.045*o.x+.087*sin(time*.48),44.);
   #else
     c*=.11;
     c+=.52*vec3(.31,.66,.95)*streak+.36*band*tint;
   #endif
   gl_FragColor=vec4(c,1.);
 }`})}let u=b(0),m=b(1),g=b(2),M=b(3),y=new e.Group,z=new e.Group,o=new e.Group,a=(t,i,f,d=0,l=0,w=0)=>{let s=new e.Mesh(i,f);return s.position.set(d,l,w),t.add(s),s},r=(t,i,f,d,l)=>a(t,new e.TorusGeometry(i,f,12,144),l,0,0,d),p=new e.Group;y.add(p);for(let[t,i,f,d]of[[.24,.018,0,u],[.255,.0044,-.016,m],[.253,.003,.012,m],[.217,.0026,.011,m],[.227,.0055,.014,M],[.207,.001,-.005,u],[.287,.001,-.041,u]])r(p,t,i,f,d);let n=[];for(let t=0;t<116;t++){let i=t*Math.PI/58,f=new e.BoxGeometry(.0017,t%4?.0042:.011,.003).toNonIndexed();f.translate(0,.27,0),f.rotateZ(i),n.push(f)}a(p,Q(n),u);let S=new e.Mesh(new e.SphereGeometry(.225,72,44),new e.ShaderMaterial({vertexShader:h,uniforms:c,transparent:!0,depthWrite:!1,blending:e.AdditiveBlending,fragmentShader:`
    varying vec3 n,d,o;
    uniform float time,power;
    void main(){
      vec3 E=normalize(d),N=normalize(n);
      vec3 R=reflect(-E,N);float h=1.-abs(dot(E,N));
      float stripe=R.y-.28*R.x-.292;
      float b=exp(-abs(stripe)*43.)+.15*exp(-abs(stripe+.09)*89.);
      vec3 c=(.41+.38*cos(R.y*3.+R.x*2.+vec3(1.,2.,4.)+time*.16))*.15;
      c+=vec3(.49,.92,1.)*(.9*h*h+.4*b);
      c+=vec3(.85,.55,1.)*.31*exp(-abs(h-.38)*14.);
      gl_FragColor=vec4(c,.58+power*.21);
    }`}));S.scale.z=.385,p.add(S),p.add(o);let G=-ie.reduce((t,i)=>t+i[0],0)/2,E=[];for(let[t,i]of ie){let f=new e.Shape;for(let[w,s]of i.entries()){let x=w===0?f:new e.Path;w&&f.holes.push(x),s.forEach((v,A)=>{A?v.length===4?x.quadraticCurveTo(...v):x.lineTo(...v):x.moveTo(...v)}),x.closePath()}let d=new e.Group;o.add(d),d.position.x=(G+t*.5)*202e-6;let l=new e.ExtrudeGeometry(f,{depth:156,curveSegments:10,bevelEnabled:!0,bevelThickness:13,bevelSize:14,bevelSegments:4});l.translate(-t/2,-347,-78),l.scale(202e-6,202e-6,202e-6),l.clearGroups(),a(d,l,g,0,0,.021),a(d,l,m,0,0,-.02),E.push(d),G+=t}let B=[];for(let t=0;t<12;t++){let i=[];for(let d=0;d<=134;d++){let l=d/134,w=l*l,s=t%2*Math.PI+3.1*l+5.86*w+.04*t,x=.25-.047*Math.sin(l*Math.PI*5)+t*.002;i.push(new e.Vector3(Math.cos(s)*x,-1.42*l,Math.sin(s)*x-.155*l-.024-t*.005))}let f=new e.TubeGeometry(new e.CatmullRomCurve3(i),120,t<2?.0065:.0012,7,!1);B.push(a(y,f,t<2?m:u))}let q=[],D=[],P=[];for(let t=-5;t<=5;t++){let i=new e.Group,f=.85+.16*Math.cos(t*1.8);for(let[l,w,s,x]of[[.168,.023,0,u],[.157,.004,.025,m],[.18,.005,-.021,M],[.136,.012,.032,u],[.124,.003,-.064,m]]){let v=r(i,l*f,w,0,x);v.rotation.x=Math.PI/2,v.position.y=s}let d=new e.CylinderGeometry(.157*f,.165*f,.046,58,1,!0);a(i,d,M,0,-.018);for(let l=0;l<12;l++){let w=l/12*Math.PI*2+t*.315,s=new e.BoxGeometry(.017,.049,.034).toNonIndexed();s.translate(0,t*.161,.186*f),s.rotateY(w),D.push(s)}i.position.y=t*.161,q.push(i),z.add(i)}a(z,Q(D),u);for(let t=0;t<18;t++){let i=[];for(let f=0;f<=48;f++){let d=f/48,l=t/18*6.283+3.9*d,w=.182+.044*Math.sin(d*13+t)+Math.pow(2*Math.abs(d-.5),3)*(.8+.12*Math.cos(t));i.push(new e.Vector3(Math.cos(l)*w,(d-.5)*2.58,Math.sin(l)*w))}P.push(new e.TubeGeometry(new e.CatmullRomCurve3(i),60,.0014+.0014*(t%3),6,!1))}return a(z,Q(P),u),{spine:z,front:y,update(t,i,f,d,l,w){p.rotation.set(.13*d+.035*Math.cos(t*.4)+w*.33,-.155+.35*f+Math.sin(t*.4)*.068-w*1.84,.047+.053*Math.sin(t*.36)-w*.52);for(let s=0;s<E.length;s++){let x=E[s];x.position.z=.024+l*.034*Math.cos((s-1)*1.8-2*f),x.rotation.y=.114*Math.cos(.5*t+s*.54)+w*(s-1)*1.34,x.position.y=.004*Math.sin(t*1.5+s)+w*.188*(s-1)}for(let[s,x]of B.entries())x.rotation.copy(p.rotation),x.rotation.y+=Math.sin(.46*t)*.072,x.rotation.z+=.012*Math.sin(s+t*.52);for(let[s,x]of q.entries())x.rotation.set(Math.sin(s*.91+i*4+t*.46)*.12,t*.11+i+s*.17,.13*Math.cos(s-i*2+.5*t)),x.position.x=.037*Math.sin(i*4.8+s*.76+t*.54)}}}function ye(e,c){let h=[];for(let b=0;b<4;b++){let u={...c,kind:{value:b},focus:{value:0},size:{value:new e.Vector2(1,.6)}},m=new e.ShaderMaterial({transparent:!0,depthWrite:!1,side:e.DoubleSide,uniforms:u,vertexShader:`
   varying vec2 v;
   uniform vec2 size;
   void main(){
     v=uv;
     vec3 a=position;
     a.xy*=size;
     a.z=-a.x*a.x*.195;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(a,1.);
   }`,fragmentShader:`
   varying vec2 v; uniform vec2 res,size,pointer;
   uniform sampler2D rear,noiseTex;
   uniform float kind,time,focus,power,p;
   float sat(float x){return clamp(x,0.,1.);}
   float line(float x,float w){return 1.-smoothstep(w,w+max(.0005,fwidth(x)),abs(x));}
   float beam(float y,float m){return exp(-abs(y)*m);}
   float stroke(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*sat(dot(q,d)/dot(d,d)));}
   mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
   float n(vec2 uv){return texture2D(noiseTex,uv).r;}
   float map(vec2 a){return n(a*.012)+.36*n(a*.032)+.12*n(a*.064);}
   void main(){
      vec2 uv=v-.5;
      float ratio=size.y/size.x;
      vec2 q=uv*vec2(1.,ratio);
      vec2 k=abs(q)-vec2(.5,.5*ratio)+.027;
      float edge=.027-min(0.,max(k.x,k.y))-length(max(k,0.));
      if(edge<=0.)discard;
      float dust=n(gl_FragCoord.xy/173.)-.5;
      vec2 g=gl_FragCoord.xy/res;
      vec2 axis=uv-.20*pointer;
      vec2 m=q+.023*pointer;
      float t=time;
      float haze=map(m+.003*t);
      vec2 rays=uv*(.006+.018*(haze-.6))+.019*pow(1.-smoothstep(.0,.014,edge),2.)*sign(uv);
      vec3 view=texture2D(rear,g+rays).rgb*.4;
      view+=texture2D(rear,g+rays+vec2(.0026,0.)).rgb*.3;
      view+=texture2D(rear,g+rays-vec2(.001,.003)).rgb*.3;
      vec3 cold,hot,ink;
      float light=0.,poster=0.,graphic=0.;
      float ghost=.5+.5*cos(t*.83+7.*m.y);
      if(kind<.5){
        // A live oscilloscope. A pressure wave travels across a ruled surface.
        cold=vec3(.006,.071,.117);hot=vec3(.1,.96,.94);ink=vec3(.22,.39,.91);
        float a=length(m*vec2(1.,1.4));
        float phase=2.1*t-13.*a;
        vec2 z=rot(-.3)*m;
        float pulse=.7+.3*sin(phase)+power*.4;
        for(int ii=0;ii<9;ii++){
          float i=float(ii)-4.;
          float amp=exp(-z.x*z.x*7.);
          float w=z.y-i*.028-.105*sin(12.*z.x+phase+i*.43)*amp*pulse-.023*cos(z.x*40.+i*.5-t);
          float r=sin(i*2.+t*.55);
          graphic+=(.34*line(w,.00055)+.19*beam(w,79.))*(.58+.35*r);
        }
        float h=abs(fract(a*12.+t*.31)-.5);
        light=.38*beam(h,8.)*smoothstep(.06,.42,a)+.28*exp(-abs(z.y+.1)*5.);
        float vpos=floor(uv.x*137.)/137.;
        float wave=.017+.105*pow(.51+.47*cos(vpos*29.-t*1.9),2.)*(.51+.48*sin(vpos*121.+t*3.));
        poster=line(uv.x-vpos-.002,.001)*step(abs(z.y),wave);
      }else if(kind<1.5){
        // A sheet folded through the light, with hot, foil-edged creases.
        cold=vec3(.14,.037,.064);hot=vec3(1.,.47,.27);ink=vec3(.95,.22,.61);
        vec2 z=rot(.14+.16*sin(t*.36))*m*1.29;
        float fold=z.y+.075+abs(z.x)*.62;
        float fold2=z.y+.14-abs(z.x)*.58;
        float crease=z.y-.225+abs(z.x)*.71;
        float c=min(abs(crease),abs(fold2));
        light=.84*beam(crease,6.5)+.22*beam(fold2,11.)+beam(fold,13.)*.46;
        light+=.32*smoothstep(-.09,.25,fold2)*step(crease,0.);
        graphic=.36*line(c,.0017)+.36*line(fold,.002);
        float s=dot(vec2(.38,.9),z);
        poster=(line(fract(s*9.+.13*t)-.5,.014)+beam(abs(crease)-.011,110.))*.28;
        poster+=.16*step(0.,sin((z.y+z.x*.34)*241.))*step(0.,fold2);
      }else if(kind<2.5){
        // A contour plan. A lit route draws from one side of the pass to the other.
        cold=vec3(.047,.028,.119);hot=vec3(.46,.66,1.);ink=vec3(.85,.24,.94);
        vec2 z=m+vec2(.012*t,.0);
        float terrain=map(z*.503);
        float h=fract(terrain*13.);
        float route=.142*sin(uv.x*9.-.2)+.056*sin(uv.x*23.+.21)+.031;
        float x=fract(t*.091)*1.15-.575;
        float y=.142*sin(x*9.-.2)+.056*sin(x*23.+.21)+.031;
        float d=length(m-vec2(x,y));
        graphic=.21*line(h-.5,.027)+.65*line(route-m.y,.002)+.63*beam(route-m.y,90.);
        light=.28*terrain+.84*exp(-d*26.)+.32*beam(route-m.y,19.);
        poster=.6*line(d-.019,.002)+.41*line(d-.031,.001)+.43*line(d-fract(t*.7)*.121,.0009);
      }else{
        // Exposure plot with a second, slowly climbing set of readings.
        cold=vec3(.035,.033,.079);hot=vec3(1.,.835,.46);ink=vec3(.81,.24,.48);
        vec2 z=rot(.18)*m;
        float index=floor((z.x+.5)*32.);
        float x=index/32.-.5;
        float y=x*.4+.099*sin(x*11.+t*.37)+.05*sin(x*32.+t*1.05);
        float dx=fract((z.x+.5)*32.);
        float b=step(abs(dx-.5),.413)*step(z.y,y);
        poster=b*(.33+.61*beam(y-z.y,8.));
        light=.36*beam(z.y-y,8.)+.125+.08*sin(z.x*23.+t);
        graphic=.62*b*line(y-z.y,.003)+line(dx-.5,.022)*.21;
        graphic+=.36*line(z.y-.058-z.x*.47-.051*sin(z.x*17.-t*.61),.0013);
      }
      vec3 c=cold+.31*view+.22*ink*(haze+.38*ghost)+hot*light*.67;
      c+=hot*graphic+poster*(hot+.28*ink);
      float sheen=dot(vec2(.73,.42),axis)+.064*sin(q.y*5.+t*.4);
      c+=vec3(.29,.39,.57)*beam(sheen-.14+.38*sin(t*.19),19.)*.31;
      c+=.04*hot*line(fract((uv.y+.5)*93.)-.5,.07);
      c*=.27+.36*smoothstep(.07,.41,length(m));
      c=mix(c,vec3(dot(c,vec3(.28,.48,.24))),.19);
      c+=view*(.10+.13*power);
      float bevel=line(edge-.004,.0017);
      c+=hot*(.10*beam(edge,48.)+.04*bevel);
      c+=(.31*bevel+.11*line(edge-.011,.0007))*(.38+.68*smoothstep(.3,.8,haze));
      // Highlights skim the ground edge, then separate at the bevel.
      float fire=beam(uv.x+.31*uv.y-.49*cos(.48*t+kind),21.);
      float facet=pow(min(1.,2.*abs(uv.x)),9.)*pow(min(1.,2.*abs(uv.y)),9.);
      vec3 rim=mix(vec3(.51,.79,1.),vec3(1.,.59,.85),smoothstep(-.34,.36,uv.x));
      c+=rim*(.125+1.48*fire+2.54*facet)*(.76*bevel+.36*beam(edge,78.)+.1*beam(edge,13.));
      c+=.04*dust;
      gl_FragColor=vec4(c,(.49+.45*focus)*smoothstep(.0,.002,edge));
   }`});m.forceSinglePass=!0;let g=new e.Mesh(new e.PlaneGeometry(1,1,44,2),m);g.frustumCulled=!1,h.push({mesh:g,u})}return h}function we({T:e,renderer:c,scene:h,small:b}){let u=1773,m=()=>(u=Math.imul(u,1664525)+1013904223>>>0)/4294967296,g=new e.DataTexture(Uint8Array.from({length:256*256*4},()=>m()*256),256,256);g.wrapS=g.wrapT=e.RepeatWrapping,g.minFilter=g.magFilter=e.LinearFilter,g.needsUpdate=!0;let M=new e.PerspectiveCamera(44,1,.013,18),y=new e.OrthographicCamera(-1,1,1,-1,0,2),z=new e.WebGLRenderTarget(2,2),o=new e.WebGLRenderTarget(2,2),a=new e.PlaneGeometry(2,2),r={p:{value:0},time:{value:0},power:{value:0},pointer:{value:new e.Vector2},res:{value:new e.Vector2},ride:{value:0},stepper:{value:0},flash:{value:0},rear:{value:z.texture},noiseTex:{value:g},all:{value:o.texture},light:{value:new e.Color},glint:{value:new e.Color},depth:{value:0},origin:{value:new e.Vector2},phase:{value:0},positions:{value:Array.from({length:16},()=>new e.Vector3(-2,-2,0))}},p=`
   uniform float time,p,power,ride,stepper,flash,depth,phase;
   uniform vec3 light,glint;
   uniform vec2 pointer,res,origin;
   uniform sampler2D noiseTex;
   mat2 rot(float t){float c=cos(t),s=sin(t);return mat2(c,s,-s,c);}
   float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 `;function n(v){let A=new e.Mesh(a,new e.ShaderMaterial({depthTest:!1,depthWrite:!1,uniforms:r,vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:"varying vec2 v;"+p+v}));return A.frustumCulled=!1,A}let S=n(`
   float field(vec2 a){
     float k=0.;
     for(int i=0;i<5;i++){
       k+=abs(texture2D(noiseTex,a).r-.395)*.61/float(i+1);
       a=mat2(1.5,1.1,-1.3,1.62)*a+.02;
     }
     return k;
   }
   void main(){
     float aspect=res.x/res.y;
     vec2 q=(v-origin)*vec2(aspect,1.);
     float r=length(q);
     vec2 cloud=rot(p*.78+.21*r+time*.029)*q;
     float b=field(cloud*.015+time*.0004+.338);
     float bottom=1.-v.y;
     float fog=pow(max(0.,1.-r),3.);
     float beam=exp(-abs(cloud.y-.06)*6.);
     vec3 c=vec3(.024,.036,.054);
     c+=light*(.035+fog*(.24*b+.06)+beam*b*.12);
     c+=glint*((.095+.09*b)*exp(-length(v-vec2(.9,1.)) * 3.)+.24*b*smoothstep(.36,1.,bottom));
     c+=vec3(.23,.66,.71)*(.08+.17*b)*exp(-length(v-vec2(.04,.98))*4.);
     c+=exp(-abs(cloud.x)*5.)*b*.31*light*flash;
     c+=vec3(.28,.16,.53)*pow(bottom,3.)*(.34+.33*b);
     c+=.32*b*glint*exp(-r*4.)*ride;
     gl_FragColor=vec4(c,1.);
   }`),G=n("uniform sampler2D rear;void main(){gl_FragColor=texture2D(rear,v);}"),E=n(`
   uniform sampler2D all;
   uniform vec3 positions[16];
   void main(){
     vec2 scale=vec2(res.x/res.y,1.);
     vec2 q=(v-origin)*scale;
     float aspect=scale.x;
     float t=time;
     float k=.009*flash+.002;
     vec2 du=(v-.5)*k;
     vec3 c=vec3(texture2D(all,v+du).r,texture2D(all,v).g,texture2D(all,v-du).b);
     vec3 bloom=vec3(0.);
     for(int j=0;j<12;j++){
       float f=float(j)+.5;
       vec2 offset=vec2(cos(f*2.39996),sin(f*2.39996))*f*1.42/res;
       bloom+=max(vec3(0.),texture2D(all,v+offset+du*f*.32).rgb-.36);
     }
     c+=bloom*(.074+.028*(1.-ride));
     if(bloom.x+bloom.y+bloom.z>.52){
       for(int i=1;i<6;i++){
         vec2 b=vec2(float(i)*4.5,float(i)*.68)/res;
         c+=.067*max(vec3(0.),texture2D(all,v+b).rgb-.61)*vec3(.94,.46,1.);
         c+=.067*max(vec3(0.),texture2D(all,v-b).rgb-.61)*vec3(.4,.87,1.);
       }
     }
     // Each point represents a location the visitor really traced.
     vec2 a=(v-.5-pointer*.5)*scale;
     if(length(a)<.36||flash>.0){
       for(int i=0;i<16;i++){
         vec3 k=positions[i];
         vec2 s=(v-k.xy)*scale;
         float d=dot(s,s);
         float amount=(1.-float(i)*.062)*k.z;
         c+=mix(glint,light,float(i)/16.)*(.18*exp(-d*4700.)+.7*exp(-d*78000.))*amount;
       }
     }
     float blast=exp(-dot(q,q)*9.)*flash*flash;
     c+=vec3(.53,.72,.97)*blast*.16;
     c*=1.-.66*dot(v-.5,v-.5);
     c+=.034*(hash(gl_FragCoord.xy)-.5);
     gl_FragColor=vec4(c,1.);
   }`),B=xe(e,r);h.add(B.front,B.spine);let q=new e.Scene,D=ye(e,r);for(let v of D)q.add(v.mesh);let P=b?58e3:106e3,t=new e.BufferGeometry;t.setAttribute("position",new e.BufferAttribute(Float32Array.from({length:P*3},m),3));let i=new e.Points(t,new e.ShaderMaterial({depthTest:!0,depthWrite:!1,transparent:!0,blending:e.AdditiveBlending,uniforms:r,vertexShader:p+`
   varying vec3 colour;
   varying float disc;
   void main(){
     float t=time;
     vec3 a=position;
     float z0=fract(79.*a.y);
     float lane=mod(floor(a.y*79.),3.);
     float grain=fract(361.*a.z);
     float f=fract(a.x+t*.016);
     float sigma=pow(a.z,2.35);
     float angle=lane*2.0944+f*8.2+t*.19-2.2*p+.48*sin(f*6.+p*1.21)+z0*.63;
     float wave=sin(f*16.+.46*t+lane);
     float r=.24+.091*wave+.03*sin(angle*7.+t*.46)+.14*sigma+.12*z0;
     float wing=.016+.12*sigma;
     vec3 irregular=vec3(sin(a.x*7125.),cos(a.z*1292.),cos(z0*8126.));
     vec3 pt=vec3(r*cos(angle),(f-.5)*2.12,r*sin(angle)) + irregular*wing;
     pt.y+=.064*cos(angle*4.+lane);
     pt.x+=.11*sin(pt.y*4.+t*.21+phase*2.);
     pt.z-=.2;
     vec3 front;
     float move=.46*sin(lane+f*6.28+t*.31+p*3.8)+.82*sin(f*3.58+t*.17);
     float sweep=f*4.8+move+.28*lane+z0*.4;
     float h=.424+sigma*.31+.14*cos(sweep*3.)+.058*sin(f*19.+t*.64);
     front=vec3(cos(sweep)*h,(f-.71)*1.82+.103*sin(sweep*5.)-.11*lane,sin(sweep)*h);
     front+=irregular*(.061+.23*sigma);
     front.xz=rot(-.43-t*.06+p*4.1)*front.xz;
     front.y+=.044;
     front.z-=.15;
     vec3 pos=mix(front,pt,ride);
     float fade=smoothstep(0.,.07,f)*(1.-smoothstep(.9,1.,f));
     float push=flash*(.18+1.16*sigma);
     pos.xy=rot(.74*flash+1.36*flash*pos.z)*pos.xy;
     pos.z+=push+flash*.35;
     pos.y+=ride*.08*sin(t*.5+f*6.27);
     if(a.y>.61&&a.y<.815){
        float q=(a.y-.61)/.205;
        float swirl=(f-.5)*11.8+p*4.-time*.28+q*.8;
        float radius=.14+.108*z0+.17*sigma;
        vec3 curl=vec3(radius*cos(swirl),(f-.5)*2.+.053*sin(swirl*3.),radius*sin(swirl));
        curl+=irregular*(.011+.19*sigma);
        curl.yz=rot(-1.17*(1.-ride)+.6*flash)*curl.yz;
        curl.xy=rot(.52*(1.-ride)+.15*sin(p*4.))*curl.xy;
        curl.z-=.4;
        curl.y-=.29*(1.-ride);
        pos=mix(pos,curl,1.-flash);
     }
     pos.x+=.083*sin(p*2.1)*pos.y;
     // A moving strand follows the same pitch as the leads on the lens.
     if(a.y<.23 && ride<1.){
       float j=f*.79;
       float ang=3.1*j+5.86*j*j+step(.115,a.y)*3.14159+.08+sin(f*21.+t)*.06;
       float r=.25-.047*sin(j*15.70796)+.03+.055*cos(lane*8.)*sigma;
       vec3 strand=vec3(r*cos(ang),-1.42*j,r*sin(ang)-.155*j-.037);
       strand+=irregular*(.012+.072*sigma);
       pos=mix(strand,pos,ride);
     }
     float field=step(.842,a.y);
     if(field>.5){
       pos=vec3((a.x-.5)*4.44,(z0-.5)*2.63,fract(grain+.19*stepper+.045*time)*3.1-1.81);
       pos.xz=rot(-.62*p)*pos.xz;
       fade=.14+.24*pow(sigma,4.);
     }
     vec4 proj=projectionMatrix*modelViewMatrix*vec4(pos,1.);
     vec2 near=proj.xy/max(.031,proj.w);
     vec2 dst=near-pointer;
     float scatter=exp(-dot(dst,dst)*9.);
     near+=dst*scatter*(.28+power*.8);
     proj.xy=near*proj.w;
     gl_Position=proj;
     float perspective=1./max(proj.w,.156);
     float bokeh=smoothstep(1.18,3.96,perspective);
     float core=pow(grain,5.);
     float charge=.5+.5*cos(21.*f+lane*.66+z0*1.15-t*1.43);
     float energy=core*(.38+2.13*pow(charge,4.))+.094;
     energy*=.32+.72*abs(sin(angle+.16*time+sigma));
     vec3 tint=mix(light,glint,.5+.46*sin(lane*1.8+z0*2.+f*11.+p*4.));
     colour=mix(tint,vec3(.92,.93,1.),.7*pow(a.z,7.))*energy*fade*(1.35+1.48*flash+.76*scatter);
     float size=1.81+3.2*pow(z0,3.)+.96*grain+1.89*core;
     gl_PointSize=clamp(size*res.y/930.*perspective*(1.+2.25*bokeh)*(.94+.41*ride),1.,43.);
     disc=bokeh;
   }`,fragmentShader:`
     varying vec3 colour;
     varying float disc;
     void main(){
       vec2 q=gl_PointCoord*2.-1.;
       float r=dot(q,q);
       float amp=mix(exp(-4.*r)+.24*max(0.,1.-r),(.034+.08*exp(-abs(r-.63)*5.))*(1.-smoothstep(.56,1.,r)),disc);
       gl_FragColor=vec4(colour,amp);
     }`})),f=[...c.domElement.ownerDocument.querySelectorAll("#seo .passage-chapter h3")];i.frustumCulled=!1,i.renderOrder=2,h.add(i);let d=[[.28,.88,1,.66,.42,1],[.2,.95,.96,.69,.35,1],[1,.49,.23,1,.21,.53],[.29,.8,1,.85,.26,.83],[.99,.76,.43,.83,.32,1]],{smoothstep:l,lerp:w}=e.MathUtils,s=new e.Vector2,x=0;return c.autoClear=!1,({t:v,p:A,x:I,y:R,hover:W,portrait:X,w:$,h:U,aspect:H,origin:_e,quality:Fe})=>{c.getDrawingBufferSize(s),r.res.value.equals(s)||(r.res.value.copy(s),z.setSize(s.x,s.y),o.setSize(s.x,s.y));let V=Math.floor(A),Y=l(A-V,.08,.92),ee=l(A,.18,.86),_=1-l(Math.abs(.5-(A-V)),.02,.376),F=l(A,.09,.52),ze=Math.max(0,Math.floor(A)-1+Y),O=A<1?Y-1:ze,Me=Math.min(4,V+1),me=d[V].map((k,K)=>w(k,d[Me][K],Y));r.light.value.setRGB(...me.slice(0,3)),r.glint.value.setRGB(...me.slice(3)),r.time.value=v,r.p.value=A,r.ride.value=ee,r.power.value=W,r.pointer.value.set(I,R),r.stepper.value=V+Y,r.flash.value=_,r.phase.value=O;let te=r.positions.value,oe=te[0],Ae=Math.min(1,Math.hypot(.5+I*.5-oe.x,.5+R*.5-oe.y)*65);if(Math.abs(x-v)>.022||v===0){for(let k=15;k>0;k--)te[k].copy(te[k-1]);oe.set(.5+I*.5,.5+R*.5,v>0?Ae:0),x=v}let de=X?.652:.567,pe=X?.5:w(.55,.5,ee),Se=X?Math.min(.82,H*1.53):Math.min(1.08,H*1.042);r.origin.value.set(pe,de);let he=.5/Math.tan(22*Math.PI/180);M.aspect=H,M.position.set(0,0,he),M.setViewOffset($,U,$*(.5-pe),U*(de-.5),$,U),M.updateProjectionMatrix();let{front:re,spine:Z}=B;re.visible=A<.62,re.position.set(-.58*F*F,.08*F+.012*Math.sin(.76*v),1.76*F*F),re.scale.setScalar(Se*(.85+.088*W+.05*F)),Z.visible=A>.25,Z.position.set(.07*I,.015*R-.124*O,-.66-2.44*(1-ee)+_*.58),Z.rotation.set(.32*I+.21*Math.cos(A*3.5),O*1.62+v*.15,.13*Math.sin(v*.33-1.18*A)+.56*_),Z.scale.setScalar((X?.91:1.235)*(1+.55*_)),B.update(v,A,I,R,W,F),i.rotation.set(.054*R,-.081*I,.09*Math.cos(v*.228)-O*.14),i.position.set(-.041*I,.03*R,-.034);let J=X?Math.min(.74,H*.847):Math.min(.827,H*.55),Ee=X?Math.min(J*.884,.417):J*.62;D.forEach(({mesh:k,u:K},L)=>{let C=L-O,ne=1.365*C,ge=J*.872;k.visible=A>.29&&Math.abs(C)<1.66,K.focus.value=1-l(Math.abs(C),.08,.74),K.size.value.set(J,Ee);let Be=1-l(A,.36,.93),ke=1-l(Math.abs(C),.02,.81);if(k.position.set(Math.sin(ne)*ge+.016*I,-.09*C+.013*R+.0018*Math.sin(v*.6+L)-.075*_,(Math.cos(ne)-1)*ge-Be*2.67+.034*W*ke-.27*_),k.rotation.set(.042+.031*Math.sin(v*.41+L)-.081*R-.2*_,Math.max(-1.18,Math.min(1.18,ne))*.58-.125+.176*I+.041*Math.sin(v*.43),-.025+.021*I+.094*C),k.renderOrder=10-Math.floor(Math.abs(C)*5),Math.abs(C)<.7&&f[L]&&!c.domElement.parentElement?.hidden){let se=k.position,ae=k.rotation;f[L].style.transform="translate(-50%,-50%) perspective("+he*U+"px) translate3d("+se.x*U+"px,"+-se.y*U+"px,"+se.z*U+"px) rotateX("+-ae.x+"rad) rotateY("+ae.y+"rad) rotateZ("+-ae.z+"rad)"}}),c.setRenderTarget(z),c.clear(),c.render(S,y),c.render(h,M),c.setRenderTarget(o),c.clear(),c.render(G,y),c.render(q,M),c.setRenderTarget(null),c.clear(),c.render(E,y)}}var le=document.querySelector(".passage-view"),ce=document.querySelector(".passage-surround"),be=[...document.querySelectorAll(".passage-slide")],qe=document.querySelector(".passage-stage"),De=document.querySelector(".passage-veil"),Pe=window.parent,j,fe,N=!1,ue=e=>Pe.postMessage({type:e},location.origin);window.disposeScene=()=>{N||(N=!0,window.motionReady=!1,fe?.traverse(e=>{e.geometry?.dispose();for(let c of[e.material].flat())c?.dispose()}),j?.dispose(),j?.forceContextLoss())};async function Ue(){let e=innerWidth<=800||navigator.hardwareConcurrency<=4,c=document.createElement("canvas"),h=c.getContext("webgl2",{alpha:!1,antialias:!0,powerPreference:"default"});if(!h)throw Error("No WebGL");c.addEventListener("webglcontextlost",()=>{N||ue("motion-error")}),j=new T.WebGLRenderer({canvas:c,context:h}),le.append(c),fe=new T.Scene;let b=new T.Vector2,u=0,m=0,g=performance.now(),M=0,z=await we({T,renderer:j,scene:fe,small:e,breathe:async()=>{if(N)throw Error("Detached");performance.now()-g<7||(globalThis.scheduler?.yield?await scheduler.yield():await new Promise(r=>setTimeout(r,0)),g=performance.now())}});if(await document.fonts.ready,N)return;let o=-1,a=r=>(r=Math.min(1,Math.max(0,r)),r*r*(3-2*r));window.renderScene=r=>{if(N)return;let p=le.clientWidth,n=le.clientHeight;if(!p||!n)return;let S=innerWidth<=800,G=Math.min(devicePixelRatio||1,S?3:2,Math.sqrt(41e5/(p*n)));(p!==u||n!==m||G!==M)&&(u=p,m=n,M=G,j.setSize(Math.ceil(u*G),Math.ceil(m*G),!1));let E=Math.min(4,Math.max(0,r*4)),B=Math.round(E),q=Math.abs(E-B),D=1-a((q-.154)/.157);o!==B&&(be.forEach((i,f)=>{i.classList.toggle("active",f===B),f!==B&&(i.style.opacity="0")}),qe.dataset.stop=B,o=B),be[B].style.opacity=De.style.opacity=String(D),ce.style.setProperty("--edge-y",Math.round(E*172)+"svh"),ce.style.setProperty("--up",E<1e-5?"var(--round)":"0px"),ce.style.setProperty("--down",E>3.99999?"var(--round)":"0px");let P=Math.floor(E),t=T.MathUtils.smoothstep(E-P,.2,.8);b.set(S?.5:.5+.231*(P%2?-1:1)*(1-2*t),S?.309:.5),z({t:E*5.6,p:E,x:0,y:0,hover:0,portrait:S,w:u,h:m,aspect:u/m,origin:b,quality:1})},window.renderScene(0),window.motionReady=!0,ue("motion-ready")}Ue().catch(e=>{N||(console.error(e),ue("motion-error"))});addEventListener("pagehide",window.disposeScene);
