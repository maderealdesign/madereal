import {stations} from './landmarks.js';
import {towns} from './towns.js';
import {porcelain} from './porcelain.js';
import {passage} from './confetti.js';

export async function make({T,renderer,scene,small,breathe}){
 const {cos,sin,PI,min,max,abs,atan}=Math, V=T.Vector3;
 let seed=902309;
 const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const camera=new T.PerspectiveCamera(40,1,.045,96);
 const S=T.MathUtils.smootherstep;
 scene.background=new T.Color().setRGB(.994,.992,.989);
 const studio=porcelain(T,scene,renderer,camera,small);
 const icons=new T.Group();scene.add(icons);
 await breathe();
 const journey=await stations(T,icons,studio.enamel,random,small,()=>0,breathe);
 await breathe();
 const village=await towns(T,scene,studio.surface,random,small,breathe);
 await breathe();
 const shimmer=await passage(T,icons,camera,renderer,small,random,studio,breathe);
 await breathe();
 // Adapt the same individual arcs, lens moves and counter-turns that
 // carried the visitor through Frost. Each gate has its own aperture.
 const eye=[],focus=[],heights=[1.22,1.319,1.215,1.59,1.428];
 const shots=[[.36,1.68,11.28],[-3.68,3.25,8.96],[2.86,2.26,9.626],[-3.58,4.671,10.16],[3.31,2.2,10.16]];
 for(let k=0;k<5;k++){
   const z=-27*k,s=k%2?-1:1;
   const [x,y,d]=shots[k];
   eye.push(new V(x,y,d+z));
   focus.push(new V(0,heights[k],z));
   if(k===4)break;
   const ax=[1.225,0,0,0][k],ay=[1.49,1.45,1.28,2.07][k];
   eye.push(new V(x*.71+ax*.42,1.045+y*.473,7.709+z),
     new V(ax*.96+s*.15,ay+.07,2.958+z),
     new V(ax*.944,ay,-2.73+z),
     new V(-s*.151,2.071,-8.39+z),
     new V(-s*1.792,3.061,-13.57+z));
   focus.push(new V(ax*.88+.185*s,ay,z-.58),new V(ax,ay,z-3.48),
     new V(.053,1.83,z-8.41),new V(-s*1.16,2.36,z-18.438),
     new V(-s*.238,1.75,z-26.52));
 }
 const cameraTrack=new T.CatmullRomCurve3(eye),aimTrack=new T.CatmullRomCurve3(focus),look=new V();
 return function draw({p,t,x,y,hover,portrait,aspect,w,h,origin}){
   const k=Math.round(p),f=p-Math.floor(p),travel=sin(f*PI)**2;
   const flight=S(travel,.11,.94);
   const arrive=1-S(abs(p-k),.07,.268),start=1-S(p,.045,.38);
   const a=hover*arrive;
   const shift=portrait?.5:.5+(origin.x-.5)*.613*(1-flight)*(1-start);
   const height=portrait?.35+.053*start+.15*flight:.466+.034*flight-.134*start;
   const visible=portrait?6.63+4.36*start:11.52+5.67*start;
   const tan=min(.948+.164*start,max(.293,visible/(2*10.754*aspect)));
   camera.aspect=aspect;camera.fov=atan(tan)*360/PI+flight*(portrait?2.6:13.846);
   camera.updateProjectionMatrix();
   camera.projectionMatrix.elements[8]=1.-2.*shift;
   camera.projectionMatrix.elements[9]=1.-2.*height;
   cameraTrack.getPoint(p*.25,camera.position);
   if(portrait)camera.position.z+=.12*start;
   aimTrack.getPoint(p*.25,look);
   camera.position.x+=(.684*x+.185*sin(t*.37))*(1.-flight*.87);
   camera.position.y+=(.29*y+.061*sin(t*.55))*(1.-flight*.7);
   camera.position.z-=.248*a+.087*sin(t*.47);
   look.x+=x*.11;look.y+=y*.043;
   camera.lookAt(look);camera.rotateZ(sin(PI*p)*.136*flight+.011*x);
   camera.updateMatrixWorld();
   journey(p,t,a,(x+1.-shift*2.)*(portrait?3.246:5.184));
   village(p,t,a);
   studio.draw({p,t,x,y,hover:a,flight,focal:camera.position.distanceTo(look)});
   shimmer({p,t,x,y,hover:a,flight,aspect,portrait});
 };
}
