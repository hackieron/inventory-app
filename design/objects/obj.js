import * as T from 'three';
import {RoundedBoxGeometry as RB} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
export {T,RoomEnvironment};
const mats={};
export const M=(c,r=.5,m=0,x={})=>mats[c+r+m+JSON.stringify(x)]??=new T.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,...x});
export const INK='#23282d',INK2='#3a4147',PALE='#e9ecee',STEEL='#b9c0c6',GREEN='#1f7a5a',ORG='#f0803c',YEL='#f3b73e',BLUE='#3f6fd8',RED='#d9503f';
const G=()=>new T.Group();
const put=(g,geo,mat,p=[0,0,0],r=[0,0,0])=>{const m=new T.Mesh(geo,mat);m.position.set(...p);m.rotation.set(...(r||[0,0,0]));m.castShadow=m.receiveShadow=true;g.add(m);return m};
const box=(g,s,mat,p,r,rad=.04)=>put(g,new RB(...s,5,Math.min(rad,Math.min(...s)/2.01)),mat,p,r);
const cyl=(g,a,b,h,mat,p,r,n=48)=>put(g,new T.CylinderGeometry(a,b,h,n),mat,p,r);
const X=[0,0,Math.PI/2],Z=[Math.PI/2,0,0];
const ext=(g,pts,d,mat,p,r,b=.03)=>{const s=new T.Shape();pts.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));return put(g,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4}),mat,p,r)};
const tube=(g,pts,rad,mat,closed=false)=>put(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed),64,rad,14,closed),mat);
const glass=()=>M('#1a2740',.08,.2,{clearcoat:1});
export const O={
camera(){const g=G();box(g,[1.7,1.0,.55],M(INK,.75),[0,.5,0],0,.1);box(g,[1.7,.2,.57],M(STEEL,.35,.8),[0,.98,0],0,.07);
 box(g,[.6,.28,.5],M(STEEL,.35,.8),[0,1.14,0],0,.08);box(g,[.34,.95,.7],M(INK,.85),[-.72,.5,.05],0,.14);
 cyl(g,.43,.43,.16,M(STEEL,.3,.9),[.12,.5,.34],Z);cyl(g,.39,.41,.5,M(INK,.45),[.12,.5,.6],Z);for(let i=0;i<3;i++)cyl(g,.415,.415,.07,M(INK2,.9),[.12,.5,.5+i*.12],Z);
 put(g,new T.TorusGeometry(.35,.045,16,48),M(ORG,.4),[.12,.5,.85]);put(g,new T.SphereGeometry(.42,40,20,0,6.3,0,.85),glass(),[.12,.5,.5],Z);
 cyl(g,.13,.13,.12,M(INK,.4),[.6,1.12,0]);cyl(g,.09,.09,.1,M(RED,.35),[-.6,1.12,.08]);box(g,[.2,.12,.03],M('#fff',.3),[.55,.92,.28],0,.02);return g},
drill(){const g=G();cyl(g,.33,.33,1.0,M(YEL,.45),[-.1,1.35,0],X);cyl(g,.34,.3,.18,M(INK,.6),[-.68,1.35,0],X);cyl(g,.27,.33,.22,M(INK,.6),[.5,1.35,0],[0,0,-Math.PI/2]);
 cyl(g,.12,.22,.34,M(INK2,.35,.6),[.76,1.35,0],[0,0,-Math.PI/2]);cyl(g,.035,.045,.62,M(STEEL,.25,1),[1.2,1.35,0],[0,0,-Math.PI/2]);
 box(g,[.36,1.0,.34],M(INK,.7),[-.3,.78,0],[0,0,-.13],.13);box(g,[.12,.26,.18],M(RED,.4),[-.05,1.0,0],[0,0,-.1],.05);
 box(g,[.86,.34,.52],M(INK,.6),[-.32,.18,0],0,.08);box(g,[.88,.1,.54],M(YEL,.45),[-.32,.33,0],0,.04);for(let i=0;i<4;i++)box(g,[.05,.24,.02],M(INK,.7),[-.4+i*.12,1.36,.325],0,.01);return g},
tent(){const g=G();ext(g,[[-1.05,0],[1.05,0],[0,1.25]],1.5,M(GREEN,.8),[0,.03,-.8],0,.02);
 ext(g,[[-.42,0],[.42,0],[0,.9]],.03,M('#10382b',.95),[0,.03,.73],0,.01);
 ext(g,[[0,.9],[-.42,0],[-.66,0],[-.1,.98]],.03,M(YEL,.7),[0,.03,.76],0,.012);ext(g,[[0,.9],[.42,0],[.66,0],[.1,.98]],.03,M(YEL,.7),[0,.03,.76],0,.012);
 cyl(g,.03,.03,1.75,M(STEEL,.3,.9),[0,1.31,-.02],Z);for(const s of[-1,1]){tube(g,[[s*.62,.62,.7],[s*1.02,.3,1.0],[s*1.35,.02,1.25]],.012,M(PALE,.6));cyl(g,.03,.01,.16,M(ORG,.4),[s*1.35,.07,1.25])}return g},
books(){const g=G();[[BLUE,.26,0,.06],[ORG,.2,.26,-.12],[GREEN,.3,.46,.03]].forEach(([c,h,y,r])=>{const b=G();box(b,[1.5,h-.06,1.02],M('#f6f3ea',.9),[.03,h/2,0],0,.01);box(b,[1.56,.035,1.12],M(c,.55),[0,.02,0],0,.015);box(b,[1.56,.035,1.12],M(c,.55),[0,h-.02,0],0,.015);box(b,[.05,h,1.12],M(c,.55),[-.77,h/2,0],0,.02);b.position.y=y;b.rotation.y=r-Math.PI/2+.5;g.add(b)});return g},
mixer(){const g=G();const c=M(RED,.25,0,{clearcoat:.8});box(g,[1.7,.18,.85],c,[0,.09,0],0,.09);box(g,[.42,1.1,.55],c,[-.58,.68,0],0,.18);box(g,[1.55,.52,.56],c,[.02,1.4,0],0,.24);
 cyl(g,.2,.2,.06,M(STEEL,.2,1),[.79,1.4,0],X);const pts=[[0,.0],[.25,0],[.27,.06],[.42,.2],[.5,.48],[.53,.6]].map(p=>new T.Vector2(...p));put(g,new T.LatheGeometry(pts,48),M(STEEL,.22,1,{side:2}),[.34,.18,0]);
 cyl(g,.06,.06,.4,M(STEEL,.3,1),[.34,1.0,0]);put(g,new T.SphereGeometry(.06,20,20),M(INK,.4),[-.45,1.35,.3]);return g},
laptop(){const g=G();box(g,[1.8,.09,1.2],M(STEEL,.35,.7),[0,.05,.1],0,.045);box(g,[1.55,.01,.55],M(INK,.7),[0,.1,-.08],0,.004);for(let r=0;r<4;r++)for(let i=0;i<12;i++)box(g,[.105,.02,.1],M(INK2,.6),[-.68+i*.124,.108,-.28+r*.13],0,.008);
 box(g,[.55,.01,.34],M('#cfd5d9',.3,.5),[0,.1,.46],0,.004);const s=G();box(s,[1.8,1.2,.06],M(STEEL,.35,.7),[0,.6,0],0,.03);box(s,[1.7,1.08,.01],M('#101c2e',.2,0,{clearcoat:1}),[0,.61,.035],0,.004);
 box(s,[.62,.62,.01],M(BLUE,.4),[-.42,.66,.045],0,.004);box(s,[.62,.26,.01],M(YEL,.4),[.36,.84,.045],0,.004);box(s,[.62,.28,.01],M(PALE,.4),[.36,.49,.045],0,.004);s.position.set(0,.08,-.5);s.rotation.x=-.25;g.add(s);return g},
projector(){const g=G();box(g,[1.6,.52,1.15],M(PALE,.4),[0,.36,0],0,.14);box(g,[1.6,.05,1.16],M(BLUE,.4),[0,.3,0],0,.02);cyl(g,.25,.25,.2,M(INK,.4),[.38,.38,.6],Z);put(g,new T.SphereGeometry(.25,32,16,0,6.3,0,.8),glass(),[.38,.38,.52],Z);
 for(let i=0;i<6;i++)box(g,[.05,.24,.03],M(INK2,.7),[-.58+i*.1,.42,.57],0,.01);cyl(g,.12,.12,.04,M(INK2,.5),[-.4,.63,.1]);for(const x of[-.6,.6])cyl(g,.07,.07,.12,M(INK,.7),[x,.06,.4]);return g},
backpack(){const g=G();box(g,[1.1,1.45,.62],M(BLUE,.8),[0,.76,0],0,.26);box(g,[1.0,.5,.7],M('#2f56ad',.8),[0,1.3,.02],0,.22);box(g,[.82,.62,.3],M('#2f56ad',.8),[0,.42,.36],0,.12);box(g,[.6,.035,.02],M(YEL,.5),[0,.6,.515],0,.01);
 for(const x of[-.27,.27]){box(g,[.09,.62,.04],M(INK,.8),[x,1.08,.385],0,.02);box(g,[.15,.11,.06],M(YEL,.4),[x,.85,.41],0,.02)}
 tube(g,[[-.16,1.5,-.1],[-.12,1.72,-.1],[.12,1.72,-.1],[.16,1.5,-.1]],.04,M(INK,.8));cyl(g,.19,.19,1.2,M(ORG,.8),[0,1.68,.02],X);for(const x of[-.4,.4])cyl(g,.2,.2,.06,M(INK,.8),[x,1.68,.02],X);return g},
toolbox(){const g=G();box(g,[1.7,.66,.8],M(RED,.35),[0,.34,0],0,.07);box(g,[1.74,.24,.84],M(INK,.5),[0,.76,0],0,.08);for(const x of[-.5,.5]){box(g,[.2,.26,.05],M(STEEL,.3,.9),[x,.62,.43],0,.02)}
 for(const x of[-.42,.42])box(g,[.1,.26,.12],M(INK,.5),[x,.97,0],0,.03);cyl(g,.07,.07,.95,M(STEEL,.3,.9),[0,1.08,0],X);box(g,[.5,.18,.02],M(PALE,.5),[0,.3,.405],0,.01);return g},
box(){const g=G(),k=M('#cf9f68',.9),k2=M('#b98650',.9);box(g,[1.4,.05,1.1],k2,[0,.03,0],0,.01);for(const s of[-1,1]){box(g,[1.4,.9,.05],k,[0,.48,s*.55],0,.01);box(g,[.05,.9,1.1],k,[s*.7,.48,0],0,.01);box(g,[1.4,.04,.5],k,[0,.88+(s<0?.2:-.16),s*(s<0?.68:.76)],[s*(s<0?-1:1)*(s<0?1.15:.75),0,0].map((v,i)=>i?0:(s<0?1.05:.75)),.01);box(g,[.5,.04,1.1],k,[s*.9,.82,0],[0,0,-s*.6],.01)}
 box(g,[.3,.34,.012],M('#f6f3ea',.7),[.36,.5,.578],0,.004);box(g,[.2,.03,.014],M(INK,.7),[.36,.56,.58],0,.004);box(g,[.2,.03,.014],M(INK,.7),[.36,.49,.58],0,.004);return g},
key(){const g=G();const m=M(YEL,.25,.75);put(g,new T.TorusGeometry(.38,.12,20,48),m,[0,1.25,0]);box(g,[.16,1.0,.14],m,[0,.42,0],0,.04);box(g,[.32,.13,.14],m,[.18,.08,0],0,.03);box(g,[.24,.13,.14],m,[.14,.32,0],0,.03);return g},
phone(){const g=G(),p=G();box(p,[.86,1.7,.1],M(INK,.35,.4),[0,.85,0],0,.05);box(p,[.78,1.6,.02],M('#101c2e',.15,0,{clearcoat:1}),[0,.85,.046],0,.01);box(p,[.62,.42,.01],M(ORG,.4),[0,1.26,.06],0,.004);box(p,[.29,.36,.01],M(BLUE,.4),[-.165,.8,.06],0,.004);box(p,[.29,.36,.01],M(GREEN,.4),[.165,.8,.06],0,.004);box(p,[.62,.14,.01],M(PALE,.4),[0,.46,.06],0,.004);p.rotation.x=-.22;p.position.y=.05;g.add(p);box(g,[.9,.1,.6],M(YEL,.5),[0,.05,.02],0,.05);return g},
headphones(){const g=G();const a=[];for(let i=0;i<=20;i++){const t=Math.PI*i/20;a.push([Math.cos(t)*.72,.62+Math.sin(t)*.92,0])}tube(g,a,.085,M(INK,.5));tube(g,a.slice(5,16).map(([x,y,z])=>[x*.93,y-.05,z]),.09,M(ORG,.8));for(const s of[-1,1]){cyl(g,.36,.36,.16,M(INK,.45),[s*.72,.5,0],X);cyl(g,.33,.28,.2,M(INK2,.9),[s*.57,.5,0],[0,0,s*Math.PI/2]);cyl(g,.2,.2,.02,M(ORG,.4),[s*.81,.5,0],X)}return g},
guitar(){const g=G(),b=G();const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(.75,0,.78,.72,.42,.86);s.bezierCurveTo(.32,.92,.52,1.05,.46,1.28);s.bezierCurveTo(.4,1.5,.15,1.46,0,1.42);s.bezierCurveTo(-.15,1.46,-.4,1.5,-.46,1.28);s.bezierCurveTo(-.52,1.05,-.32,.92,-.42,.86);s.bezierCurveTo(-.78,.72,-.75,0,0,0);put(b,new T.ExtrudeGeometry(s,{depth:.22,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,curveSegments:24}),M('#c9772f',.3,0,{clearcoat:.7}),[0,.03,-.11]);cyl(b,.19,.19,.02,M(INK,.8),[0,.88,.15],Z);box(b,[.15,1.35,.08],M('#4a2d1c',.6),[0,1.75,.17],0,.02);box(b,[.24,.34,.07],M('#4a2d1c',.6),[0,2.55,.15],0,.03);box(b,[.42,.07,.05],M(INK,.6),[0,.4,.17],0,.02);for(let i=-1;i<2;i++)box(b,[.008,2.1,.008],M(PALE,.3,.8),[i*.035,1.45,.225],0,.002);for(const q of[-1,1])for(let i=0;i<3;i++)cyl(b,.025,.025,.08,M(STEEL,.3,.9),[q*.15,2.45+i*.1,.15],X);b.rotation.x=-.1;g.add(b);return g},
controller(){const g=G(),c=G();box(c,[1.5,.75,.34],M(PALE,.4),[0,.6,0],0,.17);for(const s of[-1,1]){const h=box(c,[.44,.85,.34],M(PALE,.4),[s*.58,.42,0],[0,0,s*.28],.17);cyl(c,.15,.15,.12,M(INK,.7),[s*.26,.45,.2],Z)}box(c,[.3,.1,.06],M(INK,.5),[-.5,.72,.17],0,.02);box(c,[.1,.3,.06],M(INK,.5),[-.5,.72,.17],0,.02);[[.5,.84,RED],[.5,.6,GREEN],[.38,.72,BLUE],[.62,.72,YEL]].forEach(([x,y,k])=>cyl(c,.055,.055,.06,M(k,.35),[x,y,.18],Z));c.rotation.x=-.45;c.position.y=.05;g.add(c);return g},
bottle(){const g=G();const P=[[0,0],[.33,0],[.36,.04],[.36,1.1],[.33,1.22],[.22,1.34],[.22,1.42]].map(p=>new T.Vector2(...p));put(g,new T.LatheGeometry(P,48),M(GREEN,.35,.2,{clearcoat:.5}),[0,0,0]);cyl(g,.26,.26,.26,M(INK,.6),[0,1.52,0]);put(g,new T.TorusGeometry(.13,.035,12,32),M(INK,.6),[0,1.74,0]);cyl(g,.365,.365,.08,M(YEL,.5),[0,.3,0]);return g}
};
