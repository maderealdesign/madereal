import*as ie from"three";var Ee=[[638,[[[52,0],[52,114],[126,114],[126,286],[56,286],[56,388],[126,388],[126,494],[126,598,187.5,656],[249,714,354,714],[459,714,520.5,656],[582,598,582,494],[582,432],[456,432],[456,498],[456,546,428.5,573],[401,600,354,600],[308,600,280,573],[252,546,252,498],[252,388],[352,388],[352,286],[252,286],[252,114],[586,114],[586,0]]]],[452,[[[258,0],[258,606],[240,606],[146,384],[12,384],[155,700],[386,700],[386,0]]]],[618,[[[300,-14],[222,-14,164.5,12],[107,38,75.5,87],[44,136,44,204],[174,204],[174,162,203.5,131],[233,100,300,100],[368,100,404,135.5],[440,171,440,232],[440,304],[422,304],[405,284,370.5,266],[336,248,268,248],[208,248,156,274],[104,300,72,349.5],[40,399,40,469],[40,481],[40,551,73,603],[106,655,166,684.5],[226,714,306,714],[386,714,445,684],[504,654,536,601],[568,548,568,479],[568,240],[568,155,533.5,98.5],[499,42,438.5,14],[378,-14,300,-14]],[[304,350],[346,350,376.5,365],[407,380,423.5,407],[440,434,440,471],[440,479],[440,535,403.5,567.5],[367,600,304,600],[241,600,204.5,567.5],[168,535,168,479],[168,471],[168,434,184.5,407],[201,380,232,365],[263,350,304,350]]]]];var{PI:ge,min:De,sin:te,cos:ve,pow:je}=Math,ze=2*ge;function Ie(s){let{T:o,group:f,mesh:m,paint:n,press:r,white:d,black:M,steel:L,box:e,pill:_,sparkle:T,flower:P,curve:C,common:F}=s,g=n(2809599),D=n(8703743),A=n(2704383),w=n(1512375),$=n(16724499),W=n(16776690),Z=n(16737971),v=n(16766499),E=n(16777215,4),I=n(11697658),k=n(1644325),h=n(1316130,6);function X(i,a,c,B,V,q,x=.245){return m(i,new o.PlaneGeometry(V,q),new o.ShaderMaterial({uniforms:{strength:{value:x}},transparent:!0,depthWrite:!1,vertexShader:"varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 v; uniform float strength;
      void main(){vec2 q=2.*v-1.;gl_FragColor=vec4(.072,.026,.153,strength*pow(max(0.,1.-dot(q,q)),2.));}`}),a,c,B)}function R(i,a,c,B,V,q,x,p){let j=f(i,B,V,q);return r(j,c,k,x,.67*p,.59,-1.06,-x-.66*p),r(j,c,d,x,p,0,0,-x*.72),r(j,c,a,x,.13*p,0,0,.659*p),j}let u=(i,a=60)=>Array.from({length:a},(c,B)=>[i*ve(ze*B/a),i*te(ze*B/a)]),G=Ee[0][1][0];function O(i,a,c,B,V,q){let x=new o.Shape;for(let[p,j]of G.entries()){let S=j.map((t,l)=>(t-(l%2?352:318))*a/356);p?S.length===4?x.quadraticCurveTo(...S):x.lineTo(...S):x.moveTo(...S)}return x.closePath(),r(i,x,q,.67,.163,c,B,V)}function H(i,a,c,B,V,q,x){return m(i,new o.TorusGeometry(q,x,8,60),a,c,B,V)}function ne(){let i=f(),a=f(i),c=f(a),B=X(i,2,-44,-50,104,14,.247),V=f(a,0,11,-6.44);r(V,[[-49,0],[49,0],[0,32.78]],w,1.61,.699),r(a,[[-49,-40],[49,-40],[49,10],[-49,10]],w,2.42,.96,0,0,-6.61);let q=n(3164415),x=n(4284671),p=n(1517271);for(let y of[-1,1])r(a,[[49*y,10],[0,-18],[49*y,-40]],y===1?p:x,1.612,.663,0,0,4.5),e(a,w,48.92*y,-14.935,-.063,1.883,50.47,11.87,.75);r(a,[[-49,-39.66],[-2,-11.253],[2,-11.253],[49,-39.66]],q,1.232,.853,0,0,6.798),e(c,n(16763368),-.2,-27.48,-3,75.023,55.3,1.577,.708).rotation.z=.061,e(c,W,0,-30,0,79.5,60,1.705,.787);let j=n(16741791,6);e(c,j,-31.34,-27.4,1.018,12.35,50.96,.297);for(let y=0;y<9;y++)_(c,Z,35.974,-6.35-4.17*y,1.151,1.95,1.95,.16);let S=f(c,1.708,-23.184,1.568);r(S,P(39,19.074,.914),E,.67,.222),H(S,M,0,0,.596,16.214,.209),H(S,d,0,0,.681,15.757,.178),O(S,11.542,0,0,1.354,M),T(S,9.241,5.954,1.03,2.32,d),T(S,-9.459,1.36,1.03,1.735,d);let t=[];t.push([3.53,-2,3.079]);for(let y=0;y<=24;y++){let z=-y*ge/24;t.push([3.53*ve(z),-14+3.53*te(z),3.079])}for(let y=0;y<=24;y++){let z=ge-y*ge/24;t.push([1+4.53*ve(z),3+4.53*te(z),3.08-7.01*y/24])}t.push([5.538,-13.334,-4.1]);let l=C(c,t,L,.852,77);l.rotation.z=-.226,l.position.x=25.72;let U=R(a,v,P(14,14.28,.769),37,-26,9.035,1.3,1.383);T(U,0,0,2.295,8.486,M);let b=C(i,[[-58.92,-24,-13],[-70.15,-10,-7],[-63.135,6,0],[-46.795,5.54,8],[-43.6,-6,9],[-54.67,-11,5],[-61.043,3.312,-7],[-39.7,22.97,-11],[-30,32,-11]],Z,2.36),N=[T(i,-48.7,36.2,22,7.09,M),T(i,59,17.94,9,5.495,M)];return{root:i,size:[153,121],animate(y,z,Y,J,K,oe){a.rotation.set(.032-.157*oe+.17*z,-.28+.326*K-.67*z-.773*Y,-.111+te(y)*.034+.461*z),V.rotation.x=-.394-.373*J-.293*z,c.position.y=38.08+J*6.053+te(y*1.42)*1.237-32*z+12*Y,c.rotation.z=.143+.066*K+.087*z,S.rotation.z=-.158-.156*J+.095*te(y*1.27),U.rotation.z=-.026*y+J*.354,b.rotation.z=te(y*1.56)*.066-.218*z,B.scale.x=1-.244*J,N.forEach((ae,Ae)=>ae.rotation.z=.36*y+Ae)}}}function Q(){let i=f(),a=f(i,1,-10,0),c=f(a,-4,0,-4),B=f(c,0,9.57,11.05),V=X(i,-2,-44,-55,112,16,.267),q=[];for(let t=0;t<3;t++){let l=f(a,(t-1)*33.4,-14.55,0);q.push(l),e(l,W,0,0,0,34.173,1.33,61.75,.42),e(l,n([12569343,14734844,12895999][t]),0,.74,0,31.789,.23,59.37);for(let U of[-18.421,12.673])e(l,d,0,.94,U,31.9,.259,3.21);if(e(l,d,-4.599,1.067,0,3.003,.24,59.44),e(l,t===1?n(13073919):g,9,1.08,22.03,9.34,.419,12.1),e(l,I,-11.246,1.076,-3,6.82,.374,20),e(l,D,8.983,1.08,-23.793,10.129,.383,7.348),e(l,A,0,1.417,12.68,34.06,.51,1.779),t===2&&e(l,A,5.17,1.526,20.51,1.79,.43,16.734),t!==1)for(let U=0;U<5;U++)e(l,d,1.739*U-3.598,1.864,12.69,.928,.09,4.053)}e(c,n(16755813),0,-.783,0,44.322,24.683,24.738,.932),e(c,k,0,11.685,0,46.231,1.826,26.68,.553),e(c,W,0,13.11,0,46.993,2.585,27.017,.892),e(c,$,0,13.976,0,44.731,1.761,24.476,.839);for(let t of[-12.714,12.714])e(c,W,t,-3.16,12.51,12.38,11.94,1.686,.509),e(c,n(1915239),t,-3.16,13.25,10.56,10.371,1.272,.36),e(c,D,t,-2.31,13.846,9.522,8.068,.346),e(c,W,t,-2.31,14.365,.644,8.608,.611),e(c,W,t,-9.167,13.117,13.704,1.497,3.13,.487);for(let t of[-1,1])for(let l of[-6.11,5.446])e(c,W,t*22.14,-3.003,l,1.145,12.2,7.962,.382),e(c,w,t*22.597,-3.003,l,.906,10.5,6.32);e(c,w,0,-5.082,12.77,9.302,15.968,1.23,.34),e(c,g,0,-2.791,13.47,7.834,8.117,.19),_(c,v,2.911,-8.463,14.16,1.33,1.33,1.31);for(let t=0;t<9;t++){let l=(t-4)*5.051,U=t%2?W:$;e(B,U,l,-2.899,4.815,5.089,1.434,10.222,.39).rotation.x=.575,_(B,U,l,-5.734,8.913,5.158,5.188,1.482),e(B,U,l,-5.719,8.744,5.077,1.703,1.789,.566)}let x=f(i,-2,16,13.482),p=new o.Shape;p.moveTo(-1.33,0),p.bezierCurveTo(-5.24,6.98,-18.4,17.91,-18.4,28.493),p.bezierCurveTo(-18.4,53.181,18.4,53.181,18.4,28.493),p.bezierCurveTo(18.4,17.91,5.24,6.98,1.33,0),p.quadraticCurveTo(0,-1.65,-1.33,0);let j=new o.Path;j.absarc(0,28.326,10.311,0,ze,!0),p.holes.push(j),r(x,p,n(16724308),4.489,3.07,0,0,0,22),C(x,[[-16.343,29.15,5],[-14.044,36.813,5],[-7.482,42.631,5]],d,.659,18),_(x,d,-4.915,43.556,5.153,1.62,1.62,.99);let S=[T(i,28,43.58,2,6.114,A),T(i,-33,25.22,6,4.99,M)];return{root:i,size:[132,135],animate(t,l,U,b,N,y){a.rotation.set(.533+.045*te(t*.917)-y*.148,-.462+.417*N-.38*l+.611*U,.003),a.position.y=-11.5+.781*te(t*1.35),q.forEach((z,Y)=>z.rotation.z=(Y===1?1:-1)*(.238+.501*l+.154*b)),x.rotation.set(-.033-.129*y,.424+.465*b+.154*te(t*1.485),-.164+.082*te(t)),x.position.y=13.814+1.435*ve(t*2.323)+4.88*b+37*l,x.position.x=-3.34+5.5*b*N,V.scale.x=1-.228*l,S.forEach((z,Y)=>{z.rotation.z=t*.369+.61*Y,z.scale.setScalar(5.403+1.261*te(t*3+Y))})}}}function ee(){let i=f(),a=f(i,0,-36,0),c=[],B=f(a);e(B,k,0,0,0,96,4.281,23.44,1.608),e(B,L,0,2.52,0,94.749,2.69,22.713,1.058),e(B,W,0,3.513,0,94.19,2.45,22.48,1.15);let V=[h,Z,n(16737833,7),n(5602032,5),A],q=[16.32,34.28,26.58,47.43,67.659];for(let t=0;t<5;t++){let l=f(a,(t-2)*18.214,4.413,0),U=q[t];if(e(l,V[t],0,U/2,0,16.881,U,16.895,2.172),t===1)for(let b=0;b<6;b++)e(l,W,0,b*5.184+3.942,8.453,14.279,1.783,.284,.125);if(t===4)for(let b=-1;b<2;b++)e(l,D,5.116*b,33.28,8.447,1.688,58.061,.374,.182);c.push(l)}let x=f(a,0,4.512,16.256),p=new o.Shape;p.moveTo(-51.07,30.097),p.lineTo(-23.779,51.889),p.lineTo(-1.906,41.423),p.lineTo(26.724,72.891),p.lineTo(15.563,72.78),p.lineTo(45.792,89.859),p.lineTo(43.214,55.522),p.lineTo(33.169,64.233),p.lineTo(1.216,29.872),p.lineTo(-22.645,40.75),p.lineTo(-46.802,21.644),p.closePath(),r(x,p,k,1.04,1.814,.124,-.952,-2.691),r(x,p,n(16777215,8),2.138,1.468);let j=R(i,v,P(16,14.244,.831),-37,36,0,1.03,1.292);T(j,0,0,2.297,9.416,k);let S=[T(i,-57,-19.169,18.4,6.833,Z),T(i,45,48.71,8.4,6.877,M)];return X(i,0,-44.096,-42.11,119,19),{root:i,size:[144,144],animate(t,l,U,b,N,y){a.rotation.set(.286+.04*te(t*.89)-y*.16,-.417+.34*N-.45*l,.032+.027*te(t)),c.forEach((z,Y)=>{let J=b*Math.exp(-je((Y-2)*.795-N*2.391,2));z.scale.y=(1-.834*l)*(1+.174*J+.029*te(t*2.717+Y*.858)),z.position.z=J*3.345}),x.position.y=4.584+.772*te(t*2.539)+b*5.8,x.scale.y=1-.79*l,x.position.x=-l*42,x.rotation.y=.084*te(t*1.17),j.rotation.z=-t*.211-.673*b,S.forEach((z,Y)=>z.rotation.z=t*.4+Y)}}}return[ne(),Q(),ee()].map((i,a)=>{let c=a+2,{root:B,size:V,animate:q}=i;return({t:x,p,x:j,y:S,w:t,h:l,portrait:U})=>{if(B.visible=p>=c-.5&&p<c+.5,!B.visible)return;let b=1-o.MathUtils.smoothstep(p,c-.563,c-.157),N=o.MathUtils.smoothstep(p,c+.193,c+.537),y=U?0:-t*.182,z=U?l*.183:l*.012,Y=De(t*(U?.965:.593)/V[0],l*(U?.46:.817)/V[1]),J=(j*.5*t-y)/Y/51,K=(S*.5*l-z)/Y/51,oe=F.live.value*Math.exp(-.73*J*J-.657*K*K),ae=Math.tanh(J),Ae=Math.tanh(K);B.position.set(y+(.078*b+.178*N)*t,z+l*(.428*b-.532*N),0),B.scale.setScalar(Y*(1-.273*b+.112*N)),B.rotation.z=.428*b-.55*N,q(x,b,N,oe,ae,Ae)}})}function Be({T:s,scene:o,mesh:f,common:m}){let n={value:new s.Vector2},r={value:0},d=f(o,new s.PlaneGeometry(2,2),new s.ShaderMaterial({uniforms:{...m,size:n,u:r},depthWrite:!1,depthTest:!1,transparent:!0,vertexShader:`
      varying vec2 v;
      void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,fragmentShader:`
      varying vec2 v;
      uniform vec2 size,cursor;
      uniform float time,u;
      float seed(vec2 p){
        vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
        p3+=dot(p3,p3.yzx+19.19);
        return fract((p3.x+p3.y)*p3.z);
      }
      vec3 gradients(float k,float f){
        vec3 a,b;
        if(k<.16){a=vec3(1.,.083,.352);b=vec3(1.,.699,.684);}
        else if(k<.31){a=vec3(.073,.164,.875);b=vec3(.9,.976,1.);}
        else if(k<.41){a=vec3(.28,.031,.584);b=vec3(.975,.617,.98);}
        else if(k<.58){a=vec3(.976,.362,.075);b=vec3(1.,.911,.343);}
        else if(k<.66){a=vec3(.092,.014,.088);b=vec3(.871,.095,.484);}
        else if(k<.75){a=vec3(.007,.165,.765);b=vec3(.032,.808,.837);}
        else if(k<.9){a=vec3(.876,.121,.591);b=vec3(1.,.54,.245);}
        else{a=vec3(.136,.192,.88);b=vec3(1.,.722,.944);}
        return mix(a,b,f);
      }
      void main(){
        vec2 xy=(v-.5)*size;
        float span=max(size.x,size.y);
        float phase=fract(u);
        float k=(phase-.5)/.213;
        vec3 col;
        if(u<2.){
          vec2 g=xy/span*6.+vec2(.73,.31+1.7*k);
          float parent=seed(floor(g));
          for(int j=0;j<3;j++){
            float p=seed(floor(g)+float(j)*87.);
            if(p<.254+float(j)*.029)break;
            g*=2.;
          }
          vec2 id=floor(g);
          float q=seed(id+11.243);
          float start=.179+.472*(1.-v.y)+.312*parent;
          float finish=.228+.43*v.y+.31*(1.-parent);
          if(-k>start || k>finish)discard;
          float wave=sin(time*.88+q*19.+cursor.x+cursor.y);
          float y=fract(g.y);
          col=gradients(q,clamp(y+wave*.192*sin(y*3.14159),0.,1.));
        } else if(u<3.){
          vec2 q=xy/span+vec2(k*.38,k*.279);
          float angle=atan(q.y,q.x)-time*.137+2.93*k;
          float d=length(q);
          float r=1.-smoothstep(.07,.96,abs(k));
          float lobe=.844+.156*pow(.5+.5*cos(16.*angle),.481);
          d/=lobe;
          if(d>r)discard;
          col=vec3(1.);
          if(d<r-.021)col=vec3(.014,.019,.071);
          if(d<r-.03)col=mix(vec3(.992,.103,.378),vec3(1.,.683,.873),d);
          float ring=d/r;
          if(ring<.698)col=vec3(1.);
          if(ring<.68)col=mix(vec3(.962,.764,.078),vec3(1.,.553,.215),ring);
          if(ring<.415)col=vec3(.101,.177,.996);
          if(ring<.378)col=mix(vec3(.489,.101,1.),vec3(.092,.242,.866),ring*2.6);
          vec2 sticker=abs(mat2(cos(k),sin(k),-sin(k),cos(k))*q)/max(.001,r);
          float star=pow(sticker.x,.54)+pow(sticker.y,.54);
          if(star<.497)col=vec3(.038,.026,.106);
          if(star<.454)col=vec3(.993,.989,1.);
          float glint=.4+.6*smoothstep(.25,.61,abs(k));
          col+=vec3(.08,.049,.075)*pow(max(0.,cos(angle*16.)),4.)*ring*glint;
        } else {
          vec2 g=xy/span;
          vec2 q=mat2(.8,-.6,.6,.8)*g+vec2(.33,2.24*k);
          q.y+=.153*sin(7.*q.x+2.*k+time*.861);
          if(abs(q.y)>.856)discard;
          vec2 tile=vec2(q.x*11.,q.y*11.+time*.47);
          float check=mod(floor(tile.x)+floor(tile.y),2.);
          col=mix(vec3(.975,.976,1.),vec3(.179,.203,.994),check);
          col*=.926+.084*cos(q.x*7.+2.+2.*k+time*.861);
          if(abs(q.y)>.787)col=vec3(1.,.124,.467);
          if(abs(q.y)>.836)col=vec3(.097,.089,.109);
        }
        gl_FragColor=vec4(col,1.);
      }
    `}));return d.frustumCulled=!1,d.renderOrder=1200,({p:M,w:L,h:e})=>{d.visible=M>1.288&&Math.abs(M%1-.5)<.213,r.value=M,n.value.set(L,e)}}var{cos:le,sin:se,PI:Le,min:Oe,max:Me,pow:xe}=Math;function Ue(s){let{T:o,group:f,box:m,pill:n,mesh:r,paint:d,steel:M,white:L,black:e,press:_,curve:T,sparkle:P}=s,C=f(),F=f(C),g=f(F,0,0,-.2),D=d(16726171),A=d(16746449),w=d(5570601),$=d(2958130),W=d(16772607),Z=d(16765935),v=d(16768021,1),E=d(3226879);m(F,D,0,-24.6,-1,41,49.3,8.22,3.98),m(F,M,0,-24.6,.17,41.21,49.4,5.877,2.932),m(F,A,0,-24.6,1.53,40.8,49,5.769,2.86),m(F,w,0,-25.37,3.95,35.4,40,.96,.47),m(F,D,0,-25.37,4.06,34.68,39.2,1.24,.61),m(g,D,0,24.24,-1.03,41,48.42,7.87,3.85),m(g,M,0,24.24,1.14,40.87,47.91,4.75,2.34),m(g,A,0,24.24,2.13,40.13,47.67,4.89,2.4),m(g,w,0,22.24,4.48,35.11,34.34,1.48,.71),m(g,$,0,22.24,4.88,34.88,33.94,1.21,.597),m(g,e,0,22.24,5.33,31.8,31.095,.89,.36),m(g,E,0,22.24,5.59,30.99,30.28,.89,.43),m(g,$,0,43.49,4.6,10.82,1.664,.52,.23);for(let u=-3;u<=3;u++)n(g,e,1.34*u,43.5,4.981,.729,.657,.11);m(g,M,-15,50,-1.7,4.7,15.644,4.7,2.3),m(g,D,-15,54.7,-1.7,4.87,9.655,4.81,2.17);for(let u=-1;u<=1;u++){let G=r(F,new o.CylinderGeometry(3.23,3.23,u?8.61:21.48,32),u?D:M,u*15.51,0,2.017);G.rotation.z=Le/2}for(let u of[-1,1])m(F,D,20.42*u,-23,1,1.23,7.68,2,.59),n(F,M,u*11.44,-9.05,4.927,8.04,4.11,1.923),n(F,d(u===1?16724809:704428),u*11.44,-9.04,5.613,6.699,2.98,1.116);n(F,M,0,-9.775,4.87,12.88,9.69,2.53),n(F,$,0,-9.782,5.31,10.537,7.837,2.09),n(F,A,0,-9.785,5.74,9.6,7.12,2.24);let I=[];for(let u=0;u<12;u++){let G=(u%3-1)*10.977,O=-18.48-6.566*Math.floor(u/3),H=f(F,G,O,4.792);I.push(H),m(H,Z,0,0,0,9.951,5.834,2.473,1.175);let ne=(u+1)%10,Q=u===10?1:u===9?3:u===11?4:ne,ee=Q<=2?Q:Q===4?2:3,i=Math.ceil(Q/ee);for(let a=0;a<Q;a++){let c=(a%ee-(ee-1)*.5)*1.18,B=(Math.floor(a/ee)-(i-1)*.5)*.986;n(H,w,c,B,1.271,.629,.629,.152)}}m(F,$,0,-43.42,4.812,5.001,.95,.281,.137);let k=f(g,0,22.35,6.72),h=new o.Shape;h.moveTo(-10,7.81),h.bezierCurveTo(-9.67,10.55,-7.22,11,-5.4,10.48),h.lineTo(-2.23,6.325),h.quadraticCurveTo(-1.29,5.25,-2.5,4.35),h.lineTo(-4.05,2.811),h.bezierCurveTo(-3.64,.23,.229,-3.52,2.85,-4.4),h.lineTo(4.92,-2.6),h.quadraticCurveTo(5.672,-1.82,6.522,-2.59),h.lineTo(10.433,-5.756),h.bezierCurveTo(11.08,-7.7,9.68,-10.33,7.198,-10.525),h.bezierCurveTo(-.874,-10.525,-10.427,.628,-10,7.81),_(k,h,L,.681,.21);for(let u=0;u<3;u++){let G=[];for(let O=0;O<=13;O++){let H=.086+1.36*O/13;G.push([.07+(4+3.373*u)*le(H),.83+(4+3.373*u)*se(H),.3])}T(k,G,L,.76,19)}let X=[];for(let u of[-1,1])for(let G=0;G<3;G++){let O=Array.from({length:18},(ne,Q)=>{let ee=(Q-8.5)*.048;return[u*(17+(9+5*G)*le(ee)),30+(22+6.4*G)*se(ee),-4]}),H=T(C,O,G===1?L:v,1.24,22);X.push(H)}let R=[P(C,-31,-25,18,6),P(C,34,47,10,4.7,v),P(C,29,-18,1,3.11)];return({p:u,t:G,x:O,y:H,w:ne,h:Q,portrait:ee})=>{if(C.visible=u>.355&&u<1.57,!C.visible)return;let i=o.MathUtils.smootherstep(u,.397,.73),a=o.MathUtils.smoothstep(u,1.13,1.57),c=1-i,B=ee?0:.287*ne*i,V=ee?Q*.187:Q*.013,q=Oe(ne*(ee?.902:.369)/86,Q*(ee?.441:.752)/124),x=(O*.5*ne-B)/q,p=(H*.5*Q-V)/q,j=s.common.live.value*Math.exp(-xe(x/44,2)-xe(p/64,2));C.position.set(B-ne*.178*a,V+Q*(c*.063+a*.67),-39),C.scale.setScalar(q*o.MathUtils.smoothstep(u,.355,.456)*(1+.539*c-.48*a)),C.rotation.z=.421-c*1.74+.464*a;let S=xe(Me(0,se(G*4.73)),4);F.rotation.set(.168+se(G*1.733)*.041-H*.194,-.422+.121*se(G*.91)+O*.26,c*.561+.021*se(G*1.47)+S*.029*se(G*46)),g.rotation.x=-(.38+c*2.612-.29*j+.062*le(2.983*G)),I.forEach((t,l)=>t.position.z=4.748+.204*le(l*1.396+G*4)-.617*j*xe(Me(0,se(.9*l+6*G)),3)),k.rotation.z=.101*se(G*4.73)+.226*S,k.scale.setScalar(.943+.134*S),X.forEach((t,l)=>{let U=Me(0,se(G*5.73-l%3*.53));t.position.x=(l>=3?1:-1)*(1+U*3.02),t.visible=l%3<=.72+U*2.6&&u>.587,t.scale.setScalar(o.MathUtils.smoothstep(u,.587,.68))}),R.forEach((t,l)=>{t.rotation.z=G*.42+l*.87,t.scale.setScalar((5-l*.875)*(1+.366*le(l*1.732+G*3.525))*o.MathUtils.smoothstep(u,.536,.612))})}}import{BufferAttribute as it,BufferGeometry as at,Float32BufferAttribute as ct,FloatType as lt,InstancedBufferAttribute as ft,InterleavedBuffer as ut,InterleavedBufferAttribute as mt,MathUtils as pt,TriangleFanDrawMode as dt,TriangleStripDrawMode as ht,TrianglesDrawMode as vt,Uint16BufferAttribute as Ye,Uint32BufferAttribute as We,Vector3 as gt,Vector4 as xt}from"three";var qe=new Float64Array(1),Ge=new Int32Array(qe.buffer);function Pe(s,o=1e-4){o=Math.max(o,Number.EPSILON);let f=s.getIndex(),m=Object.values(s.attributes),n=0;for(let v of m)n+=v.itemSize;let r=m.length>0?m[0].count:0,d=f?f.count:r,M=o*.5,L=Math.pow(10,Math.log10(1/o)),e=M*L,_=new Float64Array(r*n),T=0;for(let v of m){let E=v.itemSize;for(let I=0;I<r;I++)for(let k=0;k<E;k++){let h=Math.trunc(v.getComponent(I,k)*L+e)+0;_[I*n+T+k]=h===h?h:.5}T+=E}let P=1;for(;P<r*2;)P<<=1;let C=P-1,F=new Uint32Array(P).fill(4294967295),g=new Uint32Array(r).fill(4294967295),D=new Uint32Array(r),A=new Uint32Array(d),w=0;for(let v=0;v<d;v++){let E=f?f.getX(v):v,I=g[E];if(I===4294967295){let k=E*n,h=-2128831035;for(let R=0;R<n;R++)qe[0]=_[k+R],h^=Ge[0]^Ge[1],h=Math.imul(h,2654435761),h^=h>>>16;h=Math.imul(h,2246822507),h^=h>>>13,h=Math.imul(h,3266489909),h^=h>>>16;let X=h&C;for(;;){let R=F[X];if(R===4294967295){D[w]=E,I=w++,F[X]=E;break}let u=R*n,G=!0;for(let O=0;O<n;O++)if(_[u+O]!==_[k+O]){G=!1;break}if(G){I=g[R];break}X=X+1&C}g[E]=I}A[v]=I}let $=D.subarray(0,w),W=new Map,Z=s.clone();for(let v in s.attributes)Z.setAttribute(v,Re(s.attributes[v],$,W));for(let v in s.morphAttributes)Z.morphAttributes[v]=s.morphAttributes[v].map(E=>Re(E,$,W));return Z.setIndex(w>65535?new We(A.buffer,1):new Ye(A,1)),Z}function Re(s,o,f=new Map){let m=s.isInterleavedBufferAttribute,n=m?s.data:s,r=m?n.stride:s.itemSize,d=m?f.get(n):void 0;if(d===void 0){let L=new n.array.constructor(o.length*r);for(let e=0;e<o.length;e++)for(let _=0;_<r;_++)L[e*r+_]=n.array[o[e]*r+_];d=m?new n.constructor(L,r,n.meshPerAttribute):new s.constructor(L,s.itemSize,s.normalized,s.meshPerAttribute),d.setUsage(n.usage),m&&f.set(n,d)}let M=m?new s.constructor(d,s.itemSize,s.offset,s.normalized):d;return M.name=s.name,m||(M.gpuType=s.gpuType),M}import{BoxGeometry as Ze,Vector3 as ue}from"three";var fe=new ue;function re(s,o,f,m,n,r){let d=2*Math.PI*n/4,M=Math.max(r-2*n,0),L=Math.PI/4;fe.copy(o),fe[m]=0,fe.normalize();let e=.5*d/(d+M),_=1-fe.angleTo(s)/L;return Math.sign(fe[f])===1?_*e:M/(d+M)+e+e*(1-_)}var ye=class s extends Ze{constructor(o=1,f=1,m=1,n=2,r=.1){let d=n*2+1;if(r=Math.min(o/2,f/2,m/2,r),super(1,1,1,d,d,d),this.type="RoundedBoxGeometry",this.parameters={width:o,height:f,depth:m,segments:n,radius:r},d===1)return;let M=this.toNonIndexed();this.index=null,this.attributes.position=M.attributes.position,this.attributes.normal=M.attributes.normal,this.attributes.uv=M.attributes.uv;let L=new ue,e=new ue,_=new ue(o,f,m).divideScalar(2).subScalar(r),T=this.attributes.position.array,P=this.attributes.normal.array,C=this.attributes.uv.array,F=T.length/6,g=new ue,D=.5/d;for(let A=0,w=0;A<T.length;A+=3,w+=2)switch(L.fromArray(T,A),e.copy(L),e.x-=Math.sign(e.x)*D,e.y-=Math.sign(e.y)*D,e.z-=Math.sign(e.z)*D,e.normalize(),T[A+0]=_.x*Math.sign(L.x)+e.x*r,T[A+1]=_.y*Math.sign(L.y)+e.y*r,T[A+2]=_.z*Math.sign(L.z)+e.z*r,P[A+0]=e.x,P[A+1]=e.y,P[A+2]=e.z,Math.floor(A/F)){case 0:g.set(1,0,0),C[w+0]=re(g,e,"z","y",r,m),C[w+1]=1-re(g,e,"y","z",r,f);break;case 1:g.set(-1,0,0),C[w+0]=1-re(g,e,"z","y",r,m),C[w+1]=1-re(g,e,"y","z",r,f);break;case 2:g.set(0,1,0),C[w+0]=1-re(g,e,"x","z",r,o),C[w+1]=re(g,e,"z","x",r,m);break;case 3:g.set(0,-1,0),C[w+0]=1-re(g,e,"x","z",r,o),C[w+1]=1-re(g,e,"z","x",r,m);break;case 4:g.set(0,0,1),C[w+0]=1-re(g,e,"x","y",r,o),C[w+1]=1-re(g,e,"y","x",r,f);break;case 5:g.set(0,0,-1),C[w+0]=re(g,e,"x","y",r,o),C[w+1]=1-re(g,e,"y","x",r,f);break}}static fromJSON(o){return new s(o.width,o.height,o.depth,o.segments,o.radius)}};function Fe(s,o,f){let m=(...v)=>new s.Vector3(...v),n=(v=o,E=0,I=0,k=0)=>{let h=new s.Group;return h.position.set(E,I,k),v.add(h),h},r=(v,E,I,k=0,h=0,X=0)=>{let R=new s.Mesh(E,I);return R.position.set(k,h,X),v.add(R),R},d={value:0},M={value:new s.Vector2},e={time:d,cursor:M,live:{value:0}},_=new Map;function T(v,E=0){let I=v+"~"+E;if(_.has(I))return _.get(I);let k=new s.ShaderMaterial({uniforms:{...e,base:{value:m((v>>16)/255,(v>>8&255)/255,(v&255)/255)}},defines:{SURFACE:E},side:s.DoubleSide,vertexShader:`
        varying vec3 P,N;
        void main(){
          P=position;
          N=normalize(normalMatrix*normal);
          vec4 at=vec4(position,1.);
          #ifdef USE_INSTANCING
            at=instanceMatrix*at;
          #endif
          gl_Position=projectionMatrix*modelViewMatrix*at;
        }
      `,fragmentShader:`
        varying vec3 P,N;
        uniform vec3 base;
        uniform float time,live;
        uniform vec2 cursor;
        float rib(float d,float k){return exp(-abs(d)*k);}
        vec3 spectrum(float x){
          return .55+.45*cos(x+vec3(0.,2.11,4.25));
        }
        void main(){
          vec3 n=normalize(N);
          if(!gl_FrontFacing)n=-n;
          #if SURFACE==1
            gl_FragColor=vec4(base,1.);
            return;
          #endif
          vec3 p=P*.027;
          #if SURFACE==3
            // The polished figure has a crowned face, with the normals
            // turning back into the bore around its counter.
            vec2 c=vec2(p.x,p.y-.444);
            float rr=length(c);
            vec2 bend=c/max(.001,rr)*(.22*(rr-.61));
            bend+=vec2(.08*sin(2.*p.y-p.x),p.y*.083-p.x*.047);
            bend.y+=.051*sin(p.x*3.+p.y*2.-time*.66);
            n=normalize(n+vec3(bend,0.)*pow(abs(n.z),3.));
          #endif
          vec3 r=reflect(vec3(0.,0.,-1.),n);
          float fresnel=pow(1.-max(0.,n.z),2.2);
          float key=dot(n,normalize(vec3(-.42,.76,.72)));
          vec3 halfdir=normalize(vec3(-.47,.72,1.56));
          float dotH=clamp(dot(halfdir,n),0.,1.);
          vec3 C=base;
          #if SURFACE==8
            // The growth arrow uses a longer studio strip. Its reflected
            // silver line tracks continuously from the tail into the point.
            float turn=sin(3.2*p.x+2.6*p.y+1.15*time);
            float y=r.y+.138*r.x+.36*p.x-.133*p.y+.16*turn+.23*cursor.x;
            float band=fract(y*1.51+.54);
            float f=.092+.87*pow(1.-abs(2.*band-1.),.845);
            f=mix(f,.98-.67*smoothstep(.46,.91,band),smoothstep(.469,.485,band));
            f+=.574*rib(band-.794,30.);
            C=mix(vec3(.045,.038,.111),vec3(.976,.975,1.),f);
            C+=.24*spectrum(band*6.+time*.052)*(.2+.86*rib(band-.41,9.));
            C+=.26*fresnel;
          #elif SURFACE==2 || SURFACE==3
            float y=r.y+.24*r.x+.034*sin(time*.76)+cursor.y*.103;
            // A dark studio horizon, white soft boxes and a thin warm strip.
            float k=.49+.47*cos(y*7.3+.42);
            k=mix(k,.17+.72*smoothstep(-.72,-.22,y),smoothstep(-.37,-.365,y));
            k=mix(k,.05+.78*smoothstep(-.17,.37,y),smoothstep(-.223,-.203,y));
            k=mix(k,.97-.85*smoothstep(.35,.82,y),smoothstep(.32,.335,y));
            k+=.48*rib(y+.28,21.)+.65*rib(y-.275,34.);
            k+=.31*rib(abs(r.x)-.78,19.)-.24*rib(y-.41,39.);
            C=mix(vec3(.022,.019,.058),vec3(.988,.99,1.),clamp(k,0.,1.));
            C+=vec3(.04,.022,.098)*(1.-abs(k-.55)*1.7);
            C+=.3*vec3(.95,.45,.10)*rib(y+.205,143.);
            C+=.215*vec3(.15,.54,1.)*rib(y-.384,107.);
            C+=.48*fresnel+.17*spectrum(y*9.+p.y)*fresnel;
            C*=base;
          #elif SURFACE==4
            float hue=2.*time*.37+5.*r.x+3.*r.y+4.*p.x-1.8*p.y;
            C=mix(vec3(.84,.816,.89),spectrum(hue),.43+.23*sin(p.x*6.+p.y*3.+time));
            C+=.27*rib(fract(hue*.27)-.5,16.)+.24*fresnel;
            C+=.06*cos(dot(p.xy,vec2(137.,-82.))+time)*vec3(.6,.8,1.);
          #else
            #if SURFACE==5
              C=mix(vec3(.095,.053,.5),vec3(.42,.89,1.),.55+.4*cos(p.y*4.8+p.x*2.+time));
              C+=.215*spectrum(p.y*2.+time)+.32*fresnel;
            #elif SURFACE==6
              vec2 v=P.xy/5.5;
              float check=mod(floor(v.x)+floor(v.y),2.);
              C=mix(base,vec3(.955,.958,.994),check);
            #elif SURFACE==7
              C=mix(vec3(1.,.16,.44),vec3(.998,.73,.115),smoothstep(-.77,.74,p.y));
            #endif
            C*=.744+.264*max(key,0.)+.085*n.z;
            C+=.051*vec3(.5,.29,1.)*(1.-max(key,0.));
            C+=.24*fresnel*vec3(.82,.85,1.);
            C+=pow(dotH,38.)*.24+smoothstep(.979,.99,dotH)*.46;
            C+=.43*pow(max(0.,dot(n,normalize(vec3(.73,.49,.67)))),52.);
          #endif
          gl_FragColor=vec4(C,1.);
        }
      `});return _.set(I,k),k}let P=T(16777215,1),C=T(657681,1),F=T(16777215,2),g=v=>new s.Shape(v.map(E=>new s.Vector2(...E))),D=(v,E,I,k=1,h=0,X=0,R=0,u=0,G=12)=>{let O=new s.ExtrudeGeometry(Array.isArray(E)?g(E):E,{depth:k,steps:1,curveSegments:G,bevelEnabled:h>0,bevelThickness:h,bevelSize:h,bevelSegments:f?4:7});if(O.clearGroups(),O.translate(0,0,-k*.5),I.defines?.SURFACE===3){O.deleteAttribute("uv"),O.deleteAttribute("normal");let H=Pe(O,2e-4);return H.computeVertexNormals(),O.dispose(),r(v,H,I,X,R,u)}return r(v,O,I,X,R,u)},A=(v,E,I,k,h,X,R,u,G=0)=>r(v,G?new ye(X,R,u,f?2:4,G):new s.BoxGeometry(X,R,u),E,I,k,h),w=(v,E,I,k,h,X,R,u=1)=>{let G=r(v,new s.SphereGeometry(1,f?22:34,f?14:24),E,I,k,h);return G.scale.set(X*.5,R*.5,u*.5),G},$=(v,E,I,k,h=52)=>{let X=new s.CatmullRomCurve3(E.map(R=>m(...R)));return r(v,new s.TubeGeometry(X,h,k,f?7:11),I)},W=(v,E,I=.78,k=0)=>Array.from({length:v*2},(h,X)=>{let R=k+Math.PI*X/v,u=(X%2?I:1)*E;return[u*Math.cos(R),u*Math.sin(R)]});function Z(v,E,I,k,h,X=P){let R=new s.Shape;R.moveTo(0,1),R.quadraticCurveTo(.093,.117,.89,0),R.quadraticCurveTo(.095,-.095,0,-1),R.quadraticCurveTo(-.11,-.101,-.89,0),R.quadraticCurveTo(-.096,.076,0,1);let u=D(v,R,X,.018,.003,E,I,k);return u.scale.setScalar(h),u}return{T:s,scene:o,small:f,V:m,group:n,mesh:r,paint:T,white:P,black:C,steel:F,shape:g,press:D,box:A,pill:w,curve:$,flower:W,sparkle:Z,common:e}}var{min:be,max:me,sin:pe,cos:we,PI:Je,pow:de}=Math;function _e(s){let{T:o,group:f,mesh:m,common:n,paint:r,press:d,white:M,black:L}=s,e=f(),_=f(e,-72,0,0),T=f(e,1,0,6),P=f(e,71,0,0),C={value:0},F={value:new o.Vector2(1e3,1e3)},g={value:1},D=new o.BoxGeometry(4.013,4.013,3.2),A=new o.InstancedBufferGeometry;A.index=D.index;for(let i of["position","normal","uv"])A.setAttribute(i,D.attributes[i]);let w=[];for(let i=0;i<25;i++)for(let a=0;a<19;a++){let c=a-9,B=12-i,V=a-10.5,q=Math.hypot(V,(i-7)*1.14);(i<8&&q<8.32&&q>2.14||i>=7&&i<21&&a>=3&&a<=8||i>=6&&i<9&&a>=13&&a<=18||i>=11&&i<=14&&a<=13||i>=20)&&w.push(c*4,B*4,(a*113+i*137+a*i*31)%263/263)}A.setAttribute("cell",new o.InstancedBufferAttribute(new Float32Array(w),3)),A.instanceCount=w.length/3;let $=m(_,A,new o.ShaderMaterial({uniforms:{...n,dissolve:C,magnet:F,start:g},vertexShader:`
      attribute vec3 cell;
      uniform float time,start,dissolve,live;
      uniform vec2 magnet;
      varying vec3 rgb;
      mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
      vec3 tones(float v) {
        vec3 a=vec3(1.,.57,.84),b=vec3(.97,.74,.963),c=vec3(.25,.88,1.);
        vec3 d=vec3(.16,.29,.988),e=vec3(1.,.792,.24),f=vec3(1.,.912,.811);
        v=fract(v);
        if(v<.20)return mix(a,b,v*5.);
        if(v<.44)return mix(b,c,(v-.2)*4.1667);
        if(v<.50)return mix(c,d,(v-.44)*16.6667);
        if(v<.58)return mix(e,f,(v-.50)*12.5);
        if(v<.86)return mix(f,vec3(.872,.819,1.),(v-.58)*3.571);
        return mix(vec3(.875,.819,1.),a,(v-.86)*7.14);
      }
      void main(){
        vec2 uv=cell.xy;
        float id=cell.z;
        float dx=distance(uv,magnet);
        float brush=live*exp(-dx*dx/246.);
        float r=clamp(1.-start+smoothstep(.28,.99,dissolve*.98+.26*id+.0024*uv.y),0.,1.);
        float move=smoothstep(.05,.93,r);
        vec3 pos=position;
        mat2 rot=spin((.12*brush+1.24*move)*(id*2.-1.));
        pos.xy=rot*pos.xy;
        pos.xz=spin(brush*(id-.5)*1.2+move*id*7.)*pos.xz;
        pos.yz=spin(brush*.28+move*6.28)*pos.yz;
        pos*=1.-smoothstep(.64,1.,move);
        pos.xy+=uv+move*vec2(74.*sin(id*129.)+57.*r,52.+id*72.);
        pos.z+=move*id*86.+brush*(12.+id*7.);
        pos.xy+=brush*1.96*normalize(uv-magnet+.001);
        float k=(uv.y-.62*uv.x)*.011+.295+.074*sin(time*.92+uv.x*.041)+.104*brush;
        rgb=tones(k+id*.039);
        float bits=step(.764,id)*step(abs(fract(k)-.461),.055);
        rgb=mix(rgb,vec3(.178,.247,1.),bits);
        rgb+=.041*(id-.5)+.035*position.y/4.;
        rgb*=.71+.29*normal.z;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      }
    `,fragmentShader:"varying vec3 rgb;void main(){gl_FragColor=vec4(rgb,1.);}"}));$.frustumCulled=!1;let W=r(1083643,1);function Z(i,a,c,B,V=!1){let q=new o.BufferGeometry,x=new o.BufferAttribute(new Float32Array(3*a*(V?2:1)),3);x.setUsage(o.DynamicDrawUsage);let p=new o.BufferAttribute(new Uint16Array(6*a),1);p.setUsage(o.DynamicDrawUsage),q.setAttribute("position",x),q.setAttribute("normal",new o.Float32BufferAttribute(new Float32Array(x.count*3),3)),q.setIndex(p);let j=m(i,q,c,0,0,B);return j.frustumCulled=!1,(S,t=0,l=!0)=>{let U=S.length;if(V){for(let b=0;b<U;b++){let N=S[l?(b+1)%U:be(b+1,U-1)],y=S[l?(b+U-1)%U:me(b-1,0)],z=Math.atan2(N[1]-y[1],N[0]-y[0]),Y=pe(z)*t*.5,J=we(z)*t*.5;x.setXYZ(b*2,S[b][0]+Y,S[b][1]-J,0),x.setXYZ(b*2+1,S[b][0]-Y,S[b][1]+J,0);let K=2*b,oe=(K+2)%(2*U);p.array.set([K,K+1,oe,oe,K+1,oe+1],6*b)}q.setDrawRange(0,(U-(l?0:1))*6)}else{let b=S.map(([y,z],Y)=>(x.setXYZ(Y,y,z,0),new o.Vector2(y,z))),N=o.ShapeUtils.triangulateShape(b,[]);N.forEach((y,z)=>p.array.set(y,z*3)),q.setDrawRange(0,N.length*3)}x.needsUpdate=!0,p.needsUpdate=!0}}let v=Z(T,48,M,0),E=Z(T,48,W,.15,!0),I=Z(T,3,W,.21,!0),k=14,h=new o.CircleGeometry(1,36),X=[new o.InstancedMesh(h,W,k),new o.InstancedMesh(h,M,k)];X.forEach(i=>{i.frustumCulled=!1,T.add(i)});let R=new o.Matrix4,u=f(T,0,0,1),G=[[0,0],[2.26,-11.24],[5.07,-7.64],[7.44,-11.85],[9.54,-10.66],[7.16,-6.63],[11.493,-6.53]];d(u,G,M,.16,.56),d(u,G,L,.13,.101,0,0,.73);function O(i,a,c,B){let V=17.32+3.98*pe(.946*i)+c*(6.1*a+.586),q=1.3+2.53*we(.977*i),x=[V-5.328-1.17*we(.83*i),q+12.7],p=[2*V-x[0],q-14],j=[V,q],S=[[-29,30],[-3,49],[18,49]];function t(N,y,z){let Y=S.at(-1);for(let J=1;J<=16;J++){let K=J/16,oe=1-K;S.push([0,1].map(ae=>oe*oe*oe*Y[ae]+3*K*oe*oe*N[ae]+3*K*K*oe*y[ae]+K*K*K*z[ae]))}}t([18,30],x,j),t(p,[18,-23],[18,-32]);let l=[[28,-32],[28,-49],[-23,-49],[-23,-32],[-6,-32],[-6,18],[-29,4]];S.push(...l),v(S),E(S,me(.417,.91/B)),I([x,j,p],me(.393,.86/B),!1);let U=[...S.slice(0,3),S[34],...l,x,p,j],b=be(2.447,me(1.744,2.739/B));for(let N=0;N<k;N++)for(let y=0;y<2;y++){let z=(N===k-1&&y===1?0:b*(y?.686:1))*(N===11||N===12?.86:1);R.makeScale(z,z,1).setPosition(U[N][0],U[N][1],.346+.11*y),X[y].setMatrixAt(N,R)}X.forEach(N=>{N.instanceMatrix.needsUpdate=!0}),u.position.set(p[0]+.7,p[1]+.696,1),u.rotation.z=.131*pe(i*.85)-c*.145,u.scale.setScalar(.91+.075*c)}let H=new o.Shape;H.moveTo(-30,-24),H.bezierCurveTo(-26,-39,-16,-45,1,-45),H.bezierCurveTo(24,-45,33,-32,33,-8),H.lineTo(33,10),H.bezierCurveTo(33,35,21,45,0,45),H.bezierCurveTo(-20,45,-33,33,-33,14),H.bezierCurveTo(-33,-5,-21,-12,-6,-12),H.bezierCurveTo(4,-12,10,-9,16,-3),H.lineTo(16,-12),H.bezierCurveTo(16,-25,11,-32,1,-32),H.bezierCurveTo(-6,-32,-10,-29,-13,-24),H.closePath();let ne=new o.Path;ne.absellipse(-.36,15.49,16.05,16.628,0,Je*2,!0),H.holes.push(ne),d(P,H,r(16777215,3),9,4.897,0,0,0,24);let Q=!1,ee=0;return function({t:a,p:c,x:B,y:V,w:q,h:x,portrait:p}){if(e.visible=c<.633,!e.visible)return;let j=be(q*(p?.872:.719)/228,x*(p?.39:.553)/100);Q||(Q=!0,ee=a);let S=o.MathUtils.smoothstep,t=S(c,.176,.529),l=S(c,.304,.633);e.scale.setScalar(j),e.position.set(0,x*(p?.17:.14),0);let U=B*q*.5/j,b=(V*x*.5-e.position.y)/j;g.value=a===0||c>.035?1:.39+.61*S(a-ee,0,.694),F.value.set(U+72,b);let N=Math.exp(-de((U-7)/36,2)-de(b/68,2));O(a,me(-1,be(1,(U-18)/19)),N,j),C.value=t,_.position.y=t*t*88,_.rotation.z=t*.44,T.position.y=t*t*152,T.rotation.z=-.078*t,T.scale.setScalar(1-.89*t*t);let y=Math.exp(-de((U-71)/45,2)-de(b/62,2));P.rotation.set(.045*pe(.804*a)-.161*V-.139*y,-.046+.091*we(.782*a)+.218*B-.29*t,.024*pe(a*.61)-.237*t);let z=1+y*.069+t*t*1.46+de(l,2.63)*(p?68:25);P.position.set(71-90*t-3.13*z*t,5*y-(p?43:21)*t-15.3*z*t,21+102*t+46*z),P.scale.setScalar(z)}}function Ne({T:s,renderer:o,scene:f,small:m}){let n=new s.OrthographicCamera(-1,1,1,-1,1,48e3);n.position.z=22e3;let r=Fe(s,f,m),{common:d}=r,M=[_e(r),Ue(r),...Ie(r),Be(r)],L=new s.Color(0),e=new s.Color(16447990);return function(T){let{t:P,p:C,w:F,h:g,x:D,y:A}=T;n.left=-F/2,n.right=F/2,n.top=g/2,n.bottom=-g/2,n.updateProjectionMatrix(),f.background=C<1.5?L:e,d.time.value=P,d.live.value=s.MathUtils.smoothstep(Math.hypot(D,A),.003,.076),d.cursor.value.set(D,A);for(let w of M)w(T);o.render(f,n)}}var Te=document.querySelector(".passage-view"),ke=document.querySelector(".passage-surround"),Xe=[...document.querySelectorAll(".passage-slide")],He=document.querySelector(".passage-stage"),Ke=document.querySelector(".passage-veil"),Qe=window.parent,he,Se,ce=!1,Ce=s=>Qe.postMessage({type:s},location.origin);window.disposeScene=()=>{ce||(ce=!0,window.motionReady=!1,Se?.traverse(s=>{s.geometry?.dispose();for(let o of[s.material].flat())o?.dispose()}),he?.dispose(),he?.forceContextLoss())};async function $e(){let s=innerWidth<=800||navigator.hardwareConcurrency<=4,o=document.createElement("canvas"),f=o.getContext("webgl2",{alpha:!1,antialias:!0,powerPreference:"default"});if(!f)throw Error("No WebGL");o.addEventListener("webglcontextlost",()=>{ce||Ce("motion-error")}),he=new ie.WebGLRenderer({canvas:o,context:f}),Te.append(o),Se=new ie.Scene;let m=new ie.Vector2,n=0,r=0,d=performance.now(),M=0,e=await Ne({T:ie,renderer:he,scene:Se,small:s,breathe:async()=>{if(ce)throw Error("Detached");performance.now()-d<7||(globalThis.scheduler?.yield?await scheduler.yield():await new Promise(P=>setTimeout(P,0)),d=performance.now())}});if(await document.fonts.ready,ce)return;let _=-1,T=P=>(P=Math.min(1,Math.max(0,P)),P*P*(3-2*P));window.renderScene=P=>{if(ce)return;let C=Te.clientWidth,F=Te.clientHeight;if(!C||!F)return;let g=innerWidth<=800,D=Math.min(devicePixelRatio||1,g?3:2,Math.sqrt(41e5/(C*F)));(C!==n||F!==r||D!==M)&&(n=C,r=F,M=D,he.setSize(Math.ceil(n*D),Math.ceil(r*D),!1));let A=Math.min(4,Math.max(0,P*4)),w=Math.round(A),$=Math.abs(A-w),W=1-T(($-.154)/.157);_!==w&&(He.parentElement.toggleAttribute("data-paper",w>=2),Xe.forEach((E,I)=>{E.classList.toggle("active",I===w),I!==w&&(E.style.opacity="0")}),He.dataset.stop=w,_=w),Xe[w].style.opacity=Ke.style.opacity=String(W),ke.style.setProperty("--edge-y",Math.round(A*172)+"svh"),ke.style.setProperty("--up",A<1e-5?"var(--round)":"0px"),ke.style.setProperty("--down",A>3.99999?"var(--round)":"0px");let Z=Math.floor(A),v=ie.MathUtils.smoothstep(A-Z,.2,.8);m.set(g?.5:.5+.231*(Z%2?-1:1)*(1-2*v),g?.309:.5),e({t:A*5.6,p:A,x:0,y:0,hover:0,portrait:g,w:n,h:r,aspect:n/r,origin:m,quality:1})},window.renderScene(0),window.motionReady=!0,Ce("motion-ready")}$e().catch(s=>{ce||(console.error(s),Ce("motion-error"))});addEventListener("pagehide",window.disposeScene);
