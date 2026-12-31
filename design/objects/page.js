import {RoundedBoxGeometry as RBG} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {T,RoomEnvironment,O,M} from './obj.js';
const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.8;document.body.append(r.domElement);
const env=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
function stage(){const s=new T.Scene();s.environment=env;s.environmentIntensity=.75;const k=new T.DirectionalLight('#fff',2.4);k.position.set(-1.6,7,2.6);k.castShadow=true;k.shadow.mapSize.set(2048,2048);k.shadow.radius=6;k.shadow.bias=-.0004;k.shadow.normalBias=.02;Object.assign(k.shadow.camera,{left:-5,right:5,top:5,bottom:-5});s.add(k);
const f=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.22}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;s.add(f);return s}
window.one=(n,ry=-.5,el=.3,sz=640,fit=1)=>{r.setSize(sz,sz);const s=stage(),o=O[n]();o.rotation.y=ry;o.rotation.y=0;const b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3()),R=b.getSize(new T.Vector3()).length()/2;o.position.set(-c.x,0,-c.z);const pv=new T.Group();pv.add(o);pv.rotation.y=ry;s.add(pv);c.x=c.z=0;const cam=new T.PerspectiveCamera(24,1,.1,60);const d=R/Math.sin(12*Math.PI/180)*.93*fit;cam.position.set(c.x,c.y+Math.sin(el)*d,Math.cos(el)*d+c.z);cam.lookAt(c);r.render(s,cam);return r.domElement.toDataURL()};

const EYE=[9,9,11],AIM=[0,1.0,.1];
const iso=(a,v,aim)=>{const c=new T.OrthographicCamera(-v*a,v*a,v,-v,.1,80);c.position.set(EYE[0]+aim[0],EYE[1]+aim[1]-1,EYE[2]+aim[2]);c.lookAt(...aim);c.updateMatrixWorld();return c};
const W=1260,H=1000,V=4.15;
// zone slots: x, y, z, scale, turn
const SLOTS=[
 [[-2.5,2.22,-2.15,.5],[-1.35,2.22,-2.15,.5],[-.25,2.22,-2.15,.5],[-2.5,1.42,-2.1,.38],[-1.35,1.42,-2.1,.38],[-.25,1.42,-2.1,.38]],
 [[1.35,.84,-1.95,.6,.3],[2.25,.84,-1.95,.6,.3],[3.15,.84,-1.95,.6,.3],[2.1,0,-.55,.66,.3],[3.1,0,-.35,.66,.3]],
 [[-3.0,.74,.35,.56,.75],[-3.0,.74,1.2,.56,.75],[-3.0,.74,2.05,.56,.75],[-1.75,0,1.0,.66,.6],[-1.75,0,2.0,.66,.6]]];
window.home=(light=false)=>{r.setSize(W,H);const s=stage();s.environmentIntensity=.55;const wood=M('#c39158',.65),fl=M(light?'#c4c4c4':'#6a6a6a',.85),wl=M(light?'#e2e2e2':'#4a4a4a',.95),w2=M(light?'#cfcfcf':'#383838',.95),trim=M(light?'#8a8a8a':'#242424',.9);
const B=(x,y,z,w,h,d,m,rad)=>{const q=new T.Mesh(rad?new RBG(w,h,d,4,rad):new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;s.add(q);return q};
B(0,-.12,0,7.6,.24,5.6,fl,.08);for(let i=-3;i<4;i++)B(0,.001,i*.78,7.4,.004,.014,M(light?'#adadad':'#575757',.9));
B(0,1.35,-2.72,7.6,2.7,.14,wl);B(-3.72,1.35,0,.14,2.7,5.6,w2);B(0,.07,-2.63,7.4,.14,.05,trim);B(-3.63,.07,0,.05,.14,5.4,trim);
// shelves
for(const y of[.58,1.38,2.18])B(-1.4,y,-2.25,3.9,.075,.72,wood,.02);for(const x of[-3.32,.52])B(x,1.12,-2.25,.075,2.2,.72,wood,.02);B(-1.4,.12,-2.25,3.9,.075,.72,wood,.02);
// desk and lamp
B(2.25,.8,-2.05,2.75,.08,1.0,wood,.03);for(const x of[1.0,3.5])B(x,.4,-2.05,.08,.8,.9,wood,.02);
B(2.25,1.75,-2.62,1.5,.95,.05,trim,.02);B(2.25,1.75,-2.59,1.38,.83,.03,M(light?'#f2f2f2':'#5a5a5a',.3));B(2.25,1.75,-2.57,.03,.83,.03,trim);
// bench
B(-3.05,.7,1.2,.95,.08,2.7,wood,.03);for(const z of[-.05,2.45])B(-3.05,.35,z,.85,.7,.08,wood,.02);B(-3.63,1.55,1.2,.04,.9,2.2,trim,.02);
[['#c39158',.5],['#d9503f',1.0],['#b9c0c6',1.5],['#f3b73e',1.95]].forEach(([c,z],i)=>{B(-3.58,1.55,z-.05,.05,.5-.06*i,.09,M(c,.5),.02)});
// rug, plant, stool
const rug=new T.Mesh(new T.CylinderGeometry(1.25,1.25,.03,64),M('#8fbf00',.95));rug.position.set(.9,.02,1.35);rug.receiveShadow=true;s.add(rug);const r2=new T.Mesh(new T.CylinderGeometry(1.02,1.02,.034,64),M('#b4f000',.95));r2.position.set(.9,.022,1.35);r2.receiveShadow=true;s.add(r2);
const pot=new T.Mesh(new T.CylinderGeometry(.26,.2,.42,40),M('#e9ecee',.6));pot.position.set(3.35,.21,2.2);pot.castShadow=true;s.add(pot);for(let i=0;i<9;i++){const l=new T.Mesh(new T.SphereGeometry(.16,20,14),M(i%2?'#1f7a5a':'#2c9a72',.7));const t=i*2.4;l.scale.set(.55,2.6,.3);l.position.set(3.35+Math.cos(t)*.2,.78+(i%3)*.1,2.2+Math.sin(t)*.2);l.rotation.set(Math.sin(t)*.5,-t,-Math.cos(t)*.5);l.castShadow=true;s.add(l)}
const lp=new T.PointLight('#ffffff',light?2:5,5,1.6);lp.position.set(3.2,2.3,-1.5);s.add(lp);const lq=new T.PointLight('#ffffff',light?1.5:4,5,1.6);lq.position.set(-1.4,2.7,-1.2);s.add(lq);
const c=iso(W/H,V,AIM);r.render(s,c);return r.domElement.toDataURL()};
window.slots=()=>{const c=iso(W/H,V,AIM);return SLOTS.map(z=>z.map(([x,y,zz,k,ry])=>{const p=new T.Vector3(x,y,zz).project(c);return{x:+((p.x+1)/2).toFixed(4),y:+((1-p.y)/2).toFixed(4),k}}))};
const SV=1.75,SA=[0,.95,0];
window.sprite=n=>{r.setSize(360,360);const s=stage(),o=O[n]();o.rotation.y=.35;s.add(o);const c=iso(1,SV,SA);r.render(s,c);return r.domElement.toDataURL()};
window.meta=()=>{const c=iso(1,SV,SA),p=new T.Vector3().project(c);return{size:SV/V,ax:(p.x+1)/2,ay:(1-p.y)/2,aspect:W/H}};
window.spin=(n,N=24,sz=360)=>{const cv=document.createElement('canvas');cv.width=sz*6;cv.height=sz*N/6;const x=cv.getContext('2d');for(let i=0;i<N;i++){one(n,-.5+i/N*Math.PI*2,.3,sz,1.1);x.drawImage(r.domElement,i%6*sz,(i/6|0)*sz)}return cv.toDataURL()};
window.icon=()=>{one('box',-.55,.42,1024,1.02);return r.domElement.toDataURL()};window.names=Object.keys(O);window.ready=1;
