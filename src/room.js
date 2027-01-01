import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {assets} from './embedded.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

function orbitZoom(camera, orbit, delta){
 const offset=camera.position.clone().sub(orbit.target),d=offset.length();
 if(d<.0001)return;
 const wanted=THREE.MathUtils.clamp(d*Math.exp(delta*.34),orbit.minDistance,orbit.maxDistance);
 camera.position.copy(orbit.target).add(offset.multiplyScalar(wanted/d));orbit.update();
}
// Fit a perspective view to the actual projected box in both screen axes.
// Keep a stable oblique direction and leave space for labels; no hard-coded CSS aspect.
function fittedPose(camera,box,oldPos,oldTarget,occupancy=.82,minDistance=0){
 const target=box.getCenter(new THREE.Vector3()),dir=new THREE.Vector3().subVectors(oldPos,oldTarget).normalize();
 if(dir.lengthSq()<.01)dir.set(0,.3,1).normalize();
 const right=new THREE.Vector3(0,1,0).cross(dir).normalize();if(right.lengthSq()<.01)right.set(1,0,0);
 const up=new THREE.Vector3().crossVectors(dir,right).normalize();
 const tanV=Math.tan(THREE.MathUtils.degToRad(camera.fov)/2)*occupancy,tanH=tanV*Math.max(.2,camera.aspect);let distance=minDistance;
 for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
  const p=new THREE.Vector3(x,y,z).sub(target);const forward=p.dot(dir);distance=Math.max(distance,forward+Math.abs(p.dot(right))/tanH,forward+Math.abs(p.dot(up))/tanV);
 }
 return {target,position:target.clone().addScaledVector(dir,distance),distance};
}
function displaySize(renderer,root){const b=root.getBoundingClientRect();if(b.width>0&&b.height>0)renderer.setSize(Math.max(1,Math.round(b.width)),Math.max(1,Math.round(b.height)),false)}
function opticsState(camera,orbit){return {fov:Number(camera.fov.toFixed(3)),distance:Number(camera.position.distanceTo(orbit.target).toFixed(3)),target:orbit.target.toArray().map(x=>+x.toFixed(3))}}
const C={wall:0xbdd4de,white:0xe0ebef,steel:0xa7bcc8,ink:0x344552,teal:0x008a8f,blue:0x126d9c,gold:0xe6a44c,dark:0x192c40,floor:0xa0b8c2};
function mat(color,metalness=0,roughness=.58,other={}){return new THREE.MeshStandardMaterial({color,metalness,roughness,...other})}
const M={wall:mat(C.wall),white:mat(C.white,.12),steel:mat(C.steel,.64,.24),black:mat(C.ink,.19),blue:mat(C.blue,.18),teal:mat(C.teal,.18),amber:mat(C.gold,.28),rubber:mat(0x273847,.02,.87),glass:mat(0xb9eafa,.1,.12,{transparent:true,opacity:.46}),light:mat(0xf3fbff,0,.3,{emissive:0xc4efff,emissiveIntensity:.8}),screen:mat(0x173249,.07,.32,{emissive:0x144a59,emissiveIntensity:.6}),wafer:mat(0x7699ba,.85,.19),gold:mat(0xd8a75a,.7,.23)};
// A shared material remains reusable after dispose; release the destroyed renderer's listener/program cache.
function releaseSharedMaterials(){for(const m of Object.values(M))m.dispose()}
function cube(parent,w,h,d,x,y,z,m,r=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=r;o.castShadow=o.receiveShadow=true;parent.add(o);return o}
// Original procedural material maps. No generated image is presented as a photograph.
function textileMap(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#d9e0e3';g.fillRect(0,0,256,256);
 for(let i=0;i<256;i+=8){g.strokeStyle='rgba(95,117,126,.18)';g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.moveTo(0,i);g.lineTo(256,i);g.stroke();}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t;}
function surfaceMap(kind){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const img=g.createImageData(256,256);let seed=745;
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){seed=(1664525*seed+1013904223)>>>0;const n=(seed>>>25)-64;const val=kind==='steel'?212+Math.sin(y*.8)*10+n*.14:232+n*.13;let k=(y*256+x)*4;img.data[k]=val;img.data[k+1]=val;img.data[k+2]=val+1;img.data[k+3]=255;}g.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function round(parent,w,h,d,x,y,z,m,r=.04){const o=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.25,h*.25,d*.25)),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}
function profile(parent,points,x,y,z,m,aspect=1){let geom=new THREE.LatheGeometry(points.map(([r,h])=>new THREE.Vector2(r,h)),24);geom.scale(1,1,aspect);let o=new THREE.Mesh(geom,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}
function shadowMap(){const c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d'),r=g.createRadialGradient(64,64,3,64,64,64);r.addColorStop(0,'rgba(20,46,56,.46)');r.addColorStop(.55,'rgba(20,46,56,.22)');r.addColorStop(1,'rgba(20,46,56,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);}
function groundShadow(parent,texture,x,z,w,d){let o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));o.rotation.x=-Math.PI/2;o.position.set(x,.071,z);parent.add(o);return o;}
// Batch opaque static mesh geometry by material. Keep glass and all moving assemblies independent.
function batchStatic(root){root.updateWorldMatrix(true,true);let inv=root.matrixWorld.clone().invert(),sets=new Map();root.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material)||o.material.transparent||o.material.map)return;let a=o;while(a!==root){if(a.userData?.dynamic)return;a=a.parent;}const k=o.material.uuid+':'+o.castShadow+':'+o.receiveShadow;if(!sets.has(k))sets.set(k,[]);sets.get(k).push(o);});
 for(const items of sets.values()){if(items.length<3)continue;const geoms=items.map(o=>{let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(inv.clone().multiply(o.matrixWorld));return q;});let m=mergeGeometries(geoms,false);for(const g of geoms)g.dispose();if(!m)continue;let mesh=new THREE.Mesh(m,items[0].material);mesh.castShadow=items[0].castShadow;mesh.receiveShadow=items[0].receiveShadow;for(const o of items){o.removeFromParent();o.geometry.dispose();}root.add(mesh);}
}
function cyl(parent,rt,rb,h,x,y,z,m,segments=32){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
function sphere(parent,r,x,y,z,m,scale){let o=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),m);o.position.set(x,y,z);if(scale)o.scale.set(...scale);o.castShadow=true;parent.add(o);return o}
function group(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
function textTexture(label,sub,accent='#0c8593',width=512,height=180){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const x=canvas.getContext('2d');
 x.fillStyle='#eff6f8';x.fillRect(0,0,width,height);x.fillStyle=accent;x.fillRect(0,0,14,height);
 x.fillStyle='#203945';x.font='bold 40px Arial';x.textAlign='center';x.fillText(label,width/2,height*.43);
 x.fillStyle='#53707d';x.font='26px Arial';x.fillText(sub,width/2,height*.76);
 let t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;return t
}
function sign(parent,x,y,z,label,sub,w=1.8,r=0,accent){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,w*.35),new THREE.MeshBasicMaterial({map:textTexture(label,sub,accent),side:THREE.DoubleSide}));o.position.set(x,y,z);o.rotation.y=r;parent.add(o);return o}
function floorTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#9aaeb7';x.fillRect(0,0,256,256);x.strokeStyle='#667f8b';x.lineWidth=4;x.strokeRect(0,0,256,256);x.fillStyle='#617e8a';for(let j=16;j<256;j+=32)for(let k=16;k<256;k+=32){x.beginPath();x.arc(j,k,2.1,0,6.28);x.fill()}let t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(16,10);t.colorSpace=THREE.SRGBColorSpace;return t;}
function screen(parent,x,y,z,w,h){
 round(parent,w,h,.08,x,y,z,M.black,.035);const c=document.createElement('canvas');c.width=512;c.height=320;const g=c.getContext('2d');g.fillStyle='#13242e';g.fillRect(0,0,512,320);g.fillStyle='#294957';g.fillRect(0,0,512,42);g.fillStyle='#d1e2e5';g.font='bold 24px Arial';g.fillText('PROCESS MONITOR',20,29);g.font='16px Arial';g.fillStyle='#82c6cc';g.fillText('SIMULATED DISPLAY',270,292);g.strokeStyle='#30515d';for(let yy=82;yy<260;yy+=35){g.beginPath();g.moveTo(28,yy);g.lineTo(330,yy);g.stroke()}for(let xx=28;xx<340;xx+=50){g.beginPath();g.moveTo(xx,60);g.lineTo(xx,260);g.stroke()}g.strokeStyle='#6cd0cc';g.lineWidth=3;g.beginPath();for(let i=0;i<260;i++){let yy=160+28*Math.sin(i*.034)+11*Math.sin(i*.19);i?g.lineTo(28+i,yy):g.moveTo(28,yy)}g.stroke();g.fillStyle='#40616a';for(let i=0;i<4;i++)g.fillRect(355,64+i*46,130,34);g.fillStyle='#d8e1e7';g.font='17px Arial';['STATUS','CONTROL','REVIEW','LOG'].forEach((q,i)=>g.fillText(q,365,86+i*46));const p=new THREE.CanvasTexture(c);p.colorSpace=THREE.SRGBColorSpace;const panel=new THREE.Mesh(new THREE.PlaneGeometry(w*.92,h*.87),new THREE.MeshBasicMaterial({map:p}));panel.position.set(x,y,z+.047);parent.add(panel);cube(parent,.09,.23,.09,x,y-h*.66,z,M.steel);
}
function wafer(parent,x,y,z,r=.47){const w=cyl(parent,r,r,.04,x,y,z,M.wafer,96);const gr=new THREE.Group();gr.position.set(x,y+.023,z);parent.add(gr);for(let i=-5;i<=5;i++){const f=i*r/5.6,h=Math.sqrt(Math.max(0,r*r-f*f));cube(gr,.011,.006,h*2,f,0,0,M.gold);cube(gr,h*2,.006,.011,0,0,f,M.gold)}return w}
function equipment(parent,x,z,type,label,rot=0){const g=group(parent,x,0,z);g.rotation.y=rot;
 if(type==='wet'){
  round(g,3.15,.85,1.35,0,.48,0,M.white,.045);round(g,3.28,.09,1.46,0,.95,0,M.steel,.025);
  cube(g,3.15,1.25,.1,0,1.65,-.66,M.white);cube(g,.1,1.25,1.4,-1.55,1.65,0,M.white);cube(g,.1,1.25,1.4,1.55,1.65,0,M.white);
  cube(g,3.28,.18,1.42,0,2.3,0,M.blue);cube(g,2.8,.055,.7,0,2.17,.06,M.light);
  cube(g,3,1.04,.035,0,1.61,.64,M.glass);for(let j=-1;j<=1;j++){cube(g,.82,.025,.8,j*.93,1.02,-.08,M.black);cube(g,.75,.014,.7,j*.93,1.036,-.08,M.steel);cyl(g,.035,.035,.4,j*.93,1.2,-.48,M.steel);cube(g,.28,.05,.06,j*.93,1.41,-.37,M.steel)}
  for(let i=0;i<3;i++){round(g,.93,.57,.036,-.98+i*.98,.47,.69,M.wall,.012);round(g,.35,.055,.065,-.98+i*.98,.67,.73,M.black,.02);for(let j=0;j<5;j++)cube(g,.40,.018,.014,-.98+i*.98,.30+j*.045,.717,M.steel)}screen(g,1.22,1.44,.74,.36,.24);let e=cyl(g,.055,.055,.036,-1.35,1.24,.74,mat(0xa74838,.2));e.rotation.x=Math.PI/2;
  sign(g,0,2.38,.735,label,'WET PROCESS',2.1);
 }else if(type==='scope'){
  cube(g,2.22,.12,1.35,0,.89,0,M.steel);for(let a of [-.94,.94])for(let b of [-.52,.52])cube(g,.1,.83,.1,a,.43,b,M.steel);cube(g,1.65,.08,1.16,0,.25,0,M.white);cube(g,.65,.13,.85,-.35,1.02,.03,M.rubber);cyl(g,.23,.3,.19,-.35,1.17,.0,M.black);cyl(g,.14,.14,.58,-.35,1.55,.1,M.white);cube(g,.25,.54,.23,-.35,1.45,-.31,M.steel);cyl(g,.07,.1,.29,-.35,1.19,.11,M.black);screen(g,.66,1.43,-.25,.73,.47);sign(g,0,.58,.73,label,'INSPECTION',1.55);
 }else{
  round(g,1.8,1.92,1.55,0,1,0,M.white,.048);round(g,1.72,.12,1.53,0,1.99,0,M.blue,.025);for(let i=0;i<7;i++){cube(g,.012,.075,.93,.91,.25+i*.092,0,M.black)}cube(g,.07,1.76,1.4,-.88,1.01,0,M.steel);round(g,1.45,1.12,.06,0,1.25,.79,M.black,.025);cube(g,1.38,1.02,.04,0,1.25,.827,M.glass);for(let v of [-1,1]){cube(g,.058,.94,.09,v*.68,1.25,.845,M.steel);round(g,.06,.35,.12,v*.59,1.16,.875,M.steel,.025)}cube(g,.35,.63,.42,0,1.3,.36,M.steel);cyl(g,.34,.34,.06,0,1.01,.34,M.wafer);cube(g,.23,.03,.23,0,1.04,.35,M.gold);cube(g,1.58,.35,.045,0,.32,.79,M.wall);cube(g,.63,.08,.08,-.35,.44,.83,M.steel);screen(g,-.65,1.46,.9,.43,.33);for(let i=0;i<4;i++)cube(g,.21,.028,.018,.21,.24+i*.065,.821,M.steel);let stop=cyl(g,.046,.05,.035,-.62,.48,.825,mat(0xbe4d40,.12));stop.rotation.x=Math.PI/2;for(let i=0;i<3;i++){let led=cyl(g,.016,.016,.012,.46+i*.08,1.9,.80,i===0?M.teal:M.amber);led.rotation.x=Math.PI/2}cyl(g,.07,.07,.31,.72,2.17,-.46,M.steel);cyl(g,.12,.12,.19,.72,2.38,-.46,M.amber);sign(g,0,2.09,.835,label,type==='litho'?'PATTERNING':'VACUUM TOOL',1.65);
 }
 return g
}
function person(parent,x,z,rot=0,scale=1){const g=playableSuit(parent,false);g.position.set(x,0,z);g.rotation.y=rot;g.scale.setScalar(scale);return g;}
function playableSuit(parent,main=true){
 const g=group(parent);g.userData.dynamic=true;
 const tex=textileMap(),suit=mat(main?0xe7eeee:0xe2ebef,.01,.89,{map:tex}),seam=mat(0x788d96,.02,.86),boots=mat(0xc3d2d8,.04,.79),glove=mat(0x26899e,.05,.63),face=mat(0xa6846c,.0,.8),mask=mat(0xdce8eb,.0,.87);
 // Contoured coverall, narrowed collar, shoulders, hips, and visible seams, no respirator claims.
 const torso=group(g,0,0,0);profile(torso,[[0,.77],[.19,.79],[.245,.85],[.25,1.01],[.225,1.13],[.25,1.32],[.265,1.42],[.20,1.49],[.125,1.52],[0,1.54]],0,0,0,suit,.62);
 cube(torso,.014,.56,.023,0,1.17,.164,seam);round(torso,.105,.075,.016,.145,1.37,.151,M.blue,.007);
 // Some shallow seam bands and folds make the garment read as cloth rather than armor.
 for(let sign of [-1,1]){cube(torso,.16,.016,.014,sign*.12,.98,-.154,seam);cube(torso,.013,.23,.019,sign*.20,1.10,-.103,seam);}
 const head=group(g,0,1.63,0);profile(head,[[0,-.16],[.12,-.16],[.16,-.09],[.175,.03],[.16,.13],[.11,.19],[.045,.22],[0,.23]],0,0,0,suit,1.07);
 sphere(head,.12,0,.057,.136,face,[1.03,.7,.47]);round(head,.242,.077,.045,0,.076,.207,M.black,.018);round(head,.224,.058,.039,0,.076,.235,M.glass,.013);
 round(head,.215,.11,.045,0,-.032,.188,mask,.022);for(let i=0;i<3;i++)cube(head,.17,.01,.01,0,-.076+i*.025,.215,seam);cube(head,.26,.017,.031,0,.115,.177,seam);
 const arms=[],legs=[];
 for(const v of [-1,1]){
   const arm=group(g,v*.255,1.405,0);arm.rotation.z=-v*.12;profile(arm,[[0,.085],[.095,.072],[.112,.01],[.098,-.12],[.083,-.26],[.086,-.31],[.093,-.36],[.076,-.51],[.065,-.555],[0,-.56]],0,0,0,suit,.91);cyl(arm,.069,.07,.04,0,-.55,0,seam,18);sphere(arm,.081,0,-.615,.018,glove,[.74,1.1,.68]);sphere(arm,.036,v*-.043,-.59,.038,glove,[.7,1,.8]);arms.push(arm);
   const leg=group(g,v*.126,.83,0);profile(leg,[[0,.045],[.12,.035],[.129,-.02],[.114,-.2],[.09,-.36],[.098,-.4],[.088,-.51],[.092,-.64],[.079,-.70],[0,-.71]],0,0,0,suit,.88);round(leg,.19,.135,.30,0,-.727,.055,boots,.055);round(leg,.205,.032,.31,0,-.805,.057,M.rubber,.014);cyl(leg,.093,.095,.045,0,-.68,0,seam,18);legs.push(leg);
 }
 g.userData.gait=(phase,strength)=>{for(let i=0;i<2;i++){legs[i].rotation.x=Math.sin(phase+i*Math.PI)*.33*strength;arms[i].rotation.x=-Math.sin(phase+i*Math.PI)*.27*strength;}torso.position.y=Math.abs(Math.sin(phase))*.025*strength};
 return g;
}
function door(parent,x,z,label,open=.0,rot=0){const g=group(parent,x,0,z);g.rotation.y=rot;round(g,1.7,.13,.18,0,2.52,0,M.steel,.025);for(let side of [-1,1])round(g,.12,2.55,.16,.83*side,1.25,0,M.steel,.025);const leaf=group(g,open,0,0);leaf.userData.dynamic=true;cube(leaf,1.52,2.4,.07,0,1.23,0,M.glass);for(let v of [-1,1]){cube(leaf,.052,2.38,.085,v*.74,1.23,0,M.steel);cube(leaf,1.52,.06,.085,0,1.23+v*1.16,0,M.steel)}round(leaf,.06,.42,.09,.59,1.12,.05,M.black,.018);sign(g,0,2.71,.11,label,'',1.25);return {g,leaf} }
function pipe(parent,points,color,r=.07){const cs=points.map(v=>new THREE.Vector3(...v)),curve=new THREE.CatmullRomCurve3(cs,false,'centripetal');const o=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(12,points.length*12),r,10,false),mat(color,.42,.32));o.castShadow=true;parent.add(o);return curve}
function arrow(parent,x,y,z,color=0x139cab,scale=1){let o=new THREE.ArrowHelper(new THREE.Vector3(0,-1,0),new THREE.Vector3(x,y,z),scale,color,.19,.08);parent.add(o)}
export function createRoom(root,{reduced=false,game=false}={}){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.15));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=THREE.PCFShadowMap;root.appendChild(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xe2edf1);scene.fog=new THREE.Fog(0xe2edf1,50,85);
 const pm=new THREE.PMREMGenerator(renderer),roomEnv=new RoomEnvironment();const env=pm.fromScene(roomEnv,.04).texture;scene.environment=env;scene.environmentIntensity=.58;roomEnv.dispose();pm.dispose();
 let camera=new THREE.PerspectiveCamera(35,1,.04,85);const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.dampingFactor=.07;orbit.minDistance=2.5;orbit.maxDistance=43;orbit.maxPolarAngle=Math.PI*.49;orbit.enablePan=true;orbit.target.set(0,1,0);
 scene.add(new THREE.HemisphereLight(0xe7f4ff,0x405868,.85));let sun=new THREE.DirectionalLight(0xfff6eb,2.0);sun.position.set(8,18,13);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-14;sun.shadow.camera.right=14;sun.shadow.camera.top=13;sun.shadow.camera.bottom=-13;sun.shadow.bias=-.0004;scene.add(sun);
 let base=group(scene), building=group(base), ceiling=group(base), airflow=group(base), lower=group(base), people=group(base), garage=group(base);
 cube(base,22,.18,14,0,-.21,0,M.black);let tileM=mat(0xffffff,.16,.64,{map:floorTex()});cube(base,21.7,.15,13.7,0,-.08,0,tileM);
 // Cutaway preserves a readable line of sight from the front while representing partitions.
 cube(building,21.6,3.1,.15,0,1.55,-6.75,M.wall);cube(building,.15,1.25,13.55,-10.78,.625,0,M.wall);
 for(let x=-9.5;x<10.5;x+=1.65){cube(building,.025,2.8,.025,x,1.5,-6.64,M.steel)}
 cube(building,21.4,.13,.09,0,.12,-6.62,M.black);
 cube(building,10.4,.1,2.6,-5.5,.015,1.2,mat(0xadc5cd,.05,.83));cube(building,10.3,.035,3.1,5.3,.015,1.1,mat(0x8bbcc2,.07,.75));cube(building,21.5,.04,1.1,0,.014,5.85,mat(0x6b9cac,.1,.6));
 for(let i=0;i<12;i++){let x=-10+i*1.8;cube(building,1.0,.014,.09,x,.028,5.3,M.white)}
 // Gowning chamber: lockers, bench and mirror, sticky mat, staged entrance.
 for(let i=0;i<7;i++){let z=-4.85+i*.65;cube(building,.7,1.96,.59,-10.3,1.02,z,M.white);cube(building,.04,1.82,.55,-9.926,1.02,z,M.wall);cube(building,.09,.16,.05,-9.89,1.14,z+.18,M.steel)}
 cube(building,.63,.1,3.65,-8.92,.54,-2.1,M.steel);for(let z of [-3.6,-.6])cube(building,.08,.51,.08,-8.92,.27,z,M.steel);
 cube(building,1.36,.018,1.8,-8.9,.05,4.1,M.teal);for(let z=3.32;z<4.96;z+=.22)cube(building,1.26,.01,.025,-8.9,.06,z,M.white);
 sign(building,-8.8,2.6,-6.67,'GOWN','01 / ENTRY',2.3);
 // Partition between entry and clean bay with glazed airlock and pass-through.
 cube(building,.12,2.9,6.4,-6.65,1.45,-3.55,M.wall);cube(building,.12,1.1,3.2,-6.65,.55,5.05,M.wall);
 const access=door(building,-6.65,1.4,'AIRLOCK',0,Math.PI/2);
 // Enclosed walkable view selectively restores architectural walls absent from the teaching cutaway.
 // All furnishings are original illustrative meshes, not dimensions of an actual facility.
 const immersive=group(base);immersive.visible=false;
 const panel=mat(0xe4ebee,.06,.61,{map:surfaceMap('panel')}),trim=mat(0x718691,.48,.35),bluePanel=mat(0x8da5b1,.23,.58);
 cube(immersive,.13,1.93,13.5,-10.78,2.22,0,panel);
 cube(immersive,.14,3.16,13.6,10.79,1.58,0,panel);cube(immersive,21.6,3.1,.12,0,1.55,6.78,panel);
 cube(immersive,.13,1.97,3.2,-6.65,2.1,5.05,panel);
 for(let z=-6;z<=6;z+=1.25){cube(immersive,.025,3.04,.026,-10.69,1.55,z,trim);cube(immersive,.022,3.04,.025,10.7,1.55,z,trim)}
 for(let x=-10;x<=10;x+=1.35)cube(immersive,.025,3.04,.026,x,1.55,6.70,trim);
 for(let xx of [-10.65,10.65])cube(immersive,.08,.16,13.55,xx,.1,0,trim);
 cube(immersive,21.4,.14,.06,0,.13,6.7,trim);
 // Ceiling with panels, lighting strips and visible supply grilles. Underlying FFUs remain visible in cutaway mode.
 cube(immersive,21.6,.095,13.6,0,3.18,0,panel);
 for(let x=-10.5;x<=10.5;x+=1.75)cube(immersive,.035,.04,13.5,x,3.105,0,trim);
 for(let z=-6.4;z<=6.5;z+=1.8)cube(immersive,21.45,.04,.035,0,3.105,z,trim);
 for(let x=-9.2;x<=9.6;x+=3.0)for(let z=-5.6;z<=5.6;z+=3.65){cube(immersive,1.22,.044,.57,x,3.064,z,M.light);cube(immersive,1.31,.042,.65,x,3.09,z,M.steel)}
 // Additional believable entrance fittings: stainless pass-through, gown storage, work instructions and handrail.
 cube(immersive,.06,1.1,.91,-10.68,1.58,1.7,M.glass);cube(immersive,.04,1.17,.96,-10.72,1.58,1.7,trim);
 sign(immersive,-10.6,2.42,1.7,'GOWNING','CLEAN / DIRTY BOUNDARY',1.65,Math.PI/2);
 sign(immersive,-8.95,2.55,6.61,'ENTRY','CONTROLLED ACCESS',1.8,Math.PI);
 for(let zz of [-.1,2.6]){cube(immersive,.6,.8,.5,-10.13,.42,zz,bluePanel);cube(immersive,.63,.06,.52,-10.13,.84,zz,M.steel);cube(immersive,.04,.57,.37,-9.811,.42,zz,M.wall);}
 for(let x of [-4.2,.65,3.6,7.4]){cube(immersive,1.2,.16,.08,x,2.73,-3.84,bluePanel);for(let i=0;i<5;i++)cube(immersive,.14,.023,.09,x-.44+i*.22,2.74,-3.78,M.black)}
 
 cube(building,.6,1.45,1.28,-6.65,.95,-.45,M.steel);cube(building,.635,1.07,1.05,-6.65,1.02,-.45,M.glass);cube(building,.67,.08,1.35,-6.65,1.7,-.45,M.blue);
 sign(building,-6.55,2.09,-.45,'PASS BOX','MATERIAL',1.1,Math.PI/2);
 // Round-trip paths remain separate: bay, wet benches, metrology, equipment service chase.
 cube(building,14.8,2.85,.085,.75,1.43,-3.95,M.wall);cube(building,.86,2.85,.085,10.35,1.43,-3.95,M.wall);const serviceDoor=door(building,9.05,-3.95,'SERVICE',0,0);
 for(let x of [-4.5,-1.9,.7,3.3,5.9]){cube(building,2.15,1.36,.105,x,1.72,-3.94,M.glass);cube(building,2.2,.065,.16,x,2.45,-3.94,M.steel);cube(building,2.2,.065,.16,x,1.0,-3.94,M.steel);cube(building,.075,1.45,.12,x-1.08,1.72,-3.94,M.steel)}
 equipment(building,-3.8,-1.6,'wet','WET BENCH',0);equipment(building,.6,-2,'litho','LITHO',0);equipment(building,3.55,-2,'vac','VACUUM',0);equipment(building,7.55,-1.8,'scope','METROLOGY',0);
 for(let x of [-3.8,.6,3.55,7.55]){cube(building,1.15,.014,1.25,x,.062,.34,mat(0xd4dfe2));cube(building,1.15,.01,.075,x,.07,.95,M.amber)}
 // Transfer cart and wafer carrier with visible discs.
 let cart=group(building,2.25,0,3.33);cube(cart,1.18,.08,.67,0,.78,0,M.steel);cube(cart,1.18,.09,.67,0,.39,0,M.white);for(let x of [-.48,.48])for(let z of [-.24,.24]){cube(cart,.045,.67,.045,x,.48,z,M.steel);let w=cyl(cart,.095,.095,.058,x,.11,z,M.rubber);w.rotation.x=Math.PI/2}
 cube(cart,.72,.49,.55,0,1.08,0,M.glass);for(let j=0;j<6;j++)wafer(cart,0,.86+j*.075,0,.25);cube(cart,.78,.04,.61,0,1.37,0,M.blue);
 // Service chase: racks, duct runs, and color-coded services, not actual facility engineering.
 for(let x of [-4.5,-.7,3.1,7.1]){let g=group(building,x,0,-5.5);cube(g,1.22,2.2,.78,0,1.1,0,M.steel);for(let j=0;j<7;j++){cube(g,1.08,.19,.065,0,.25+j*.25,.43,M.black);cube(g,.46,.022,.075,-.13,.28+j*.25,.47,M.teal)}}
 pipe(building,[[-6,2.5,-5.7],[0,2.5,-5.7],[9.8,2.5,-5.7]],0x4e8da0,.105);pipe(building,[[-6,2.74,-5.23],[0,2.74,-5.23],[9.8,2.74,-5.23]],0xd2a45e,.085);
 sign(building,1.75,2.71,-3.84,'SERVICE CHASE','MAINTENANCE / UTILITIES',3.1);
 const npcList=[person(people,-8.05,.55,Math.PI*.22),person(people,-3.75,.07,Math.PI),person(people,7.1,.02,Math.PI)];
 // Broad ceiling illuminants and baked contact shadows improve depth without costly post processing.
 const lampGroup=group(scene);lampGroup.visible=false;
 for(const [x,z,co] of [[-9,0.7,0xe9f3ff],[-4.2,1,0xf1f7ff],[.7,1,0xffe7bc],[4.2,1,0xf3f8ff],[8.4,1,0xe8f5ff],[1,-5.1,0xe0f0ff]]){const l=new THREE.PointLight(co,8.5,8,2);l.position.set(x,2.96,z);lampGroup.add(l)}
 const contact=shadowMap();for(const [x,z,w,d] of [[-3.8,-1.4,3.9,2.15],[.6,-2,2.6,2.1],[3.55,-2,2.6,2.1],[7.55,-1.8,2.9,1.9],[2.25,3.33,1.5,1.25],[-8.05,.55,.8,.7],[-3.75,.07,.8,.7],[7.1,.02,.8,.7]])groundShadow(base,contact,x,z,w,d);
 const playerShadow=groundShadow(scene,contact,-9,4.08,.92,.84);playerShadow.visible=false;
 for(let x=-5.3;x<=9.7;x+=2.45){for(let z=-2.4;z<=4.8;z+=3.4){cube(immersive,1.28,.027,1.18,x,3.037,z,trim);for(let k=0;k<10;k++)cube(immersive,.029,.026,1.12,x-.54+k*.12,3.021,z,M.white)}}
 // Vent faces and duct connections in the service chase.
 for(let x of [-4.5,-.7,3.1,7.1]){for(let k=0;k<9;k++)cube(building,1.02,.032,.02,x,.94+k*.074,-5.085,M.steel);cube(building,.32,.19,.055,x,1.85,-5.064,M.black);for(let k=0;k<3;k++)cube(building,.035,.034,.064,x-.085+k*.085,1.85,-5.036,k===0?M.teal:M.amber);}
 // Architecture-specific guidance graphics: aisle centerline and visual service boundary, illustrative only.
 const floorGold=mat(0xb18a47,.05,.65),floorBlue=mat(0x155c70,.07,.58);
 for(let x=-5.85;x<9.85;x+=1.2)cube(immersive,.65,.012,.045,x,.079,2.15,floorBlue);
 for(let j=0;j<7;j++)cube(immersive,.075,.013,.22,8.68+j*.13,.071,-3.45,floorGold);
 for(let x of [-3.8,.6,3.55,7.55]){
   cube(immersive,.78,.085,.08,x,2.49,-3.83,M.steel);
   for(let k=0;k<3;k++)cube(immersive,.075,.066,.09,x-.22+k*.22,2.49,-3.779,k===0?M.teal:M.amber);
 }
 sign(immersive,7.55,2.48,-3.84,'METROLOGY','INSPECTION / LOG',1.6);
 sign(immersive,9.05,2.64,-3.84,'SERVICE','AUTHORIZED ACCESS ONLY',1.7);
 // Keep the room models efficiently renderable even on software WebGL; animated doors, avatar and transparent glass retain separate geometry.
 batchStatic(building);batchStatic(immersive);
 const player=playableSuit(scene);player.visible=false;player.position.set(-9.0,0,4.08);player.rotation.y=Math.PI;
 const places=[
   {id:'gown',x:-9.0,z:3.6,title:'فضای پوشش',detail:'مرز ورود افراد؛ پوشش و کنترل انتقال ذره'},
   {id:'airlock',x:-6.65,z:1.4,title:'محفظهٔ واسط',detail:'مرز کنترل‌شدهٔ دو محیط با پاکیزگی متفاوت'},
   {id:'wet',x:-3.8,z:1.3,title:'میز فرایند تر',detail:'کار در محیط کنترل‌شده؛ حفاظت فردی و SOP مستقل'},
   {id:'litho',x:.6,z:1.4,title:'الگودهی',detail:'حساسیت الگو به ذره و آلودگی سطحی'},
   {id:'vac',x:3.55,z:1.4,title:'ابزار خلأ',detail:'تفکیک فضای کار و خدمات دستگاه'},
   {id:'metro',x:7.55,z:1.4,title:'اندازه‌گیری',detail:'بررسی نمونه و کنترل کیفیت بدون آلوده‌کردن سطح'},
   {id:'service',x:9.1,z:-3.05,title:'مرز راهروی سرویس',detail:'مجوز آموزشی لازم است؛ ابتدا تصمیم ایمنی بگیرید'}
 ];
 const markers=group(base);markers.visible=false;
 for(const q of places){const ring=new THREE.Mesh(new THREE.RingGeometry(.34,.43,42),new THREE.MeshBasicMaterial({color:0x13a7b7,transparent:true,opacity:.68,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(q.x,.09,q.z);markers.add(ring);q.ring=ring}

 // Raised floor and overhead FFU cutaway show the same path of supply and return.
 cube(lower,21.4,.14,13.4,0,-1.78,0,M.white);for(let x=-10;x<=10;x+=1.75)for(let z=-6;z<=6;z+=1.75)cube(lower,.12,1.62,.12,x,-.91,z,M.steel);
 pipe(lower,[[-9.7,-1.3,4.9],[-9.7,-1.3,-5.5],[9.7,-1.3,-5.5],[9.7,3.45,-5.5]],0x4f9fa9,.16);
 for(let x=-5.8;x<=9.5;x+=2.1)for(let z=-3.1;z<=4.5;z+=2.55){
  cube(ceiling,1.85,.22,1.77,x,3.27,z,M.steel);cube(ceiling,1.7,.06,1.63,x,3.13,z,M.light);cyl(ceiling,.41,.41,.2,x,3.46,z,M.rubber);for(let j=0;j<6;j++)cube(ceiling,.03,.025,1.57,x-.62+j*.25,3.09,z,M.white);for(let j=0;j<3;j++)arrow(airflow,x-.45+j*.45,2.99,z,0x0e98b1,.7)
 }
 for(let x=-5.7;x<10;x+=2.1)cube(ceiling,.05,.045,8.5,x,3.05,.45,M.white);
 cube(ceiling,16.1,.065,.15,1.8,3.07,4.8,M.white);batchStatic(ceiling);batchStatic(lower);
 // Dynamic particles trace the conceptual vertical circulation loop. Instanced geometry avoids frame churn.
 const n=520, pgeo=new THREE.SphereGeometry(.023,5,4),pmat=new THREE.MeshBasicMaterial({color:0x08a3b9,transparent:true,opacity:.72}),drops=new THREE.InstancedMesh(pgeo,pmat,n);airflow.add(drops);
 const rand=i=>{let v=Math.sin(i*174.777+98.7)*43758.5453;return v-Math.floor(v)};
 const seeds=Array.from({length:n},(_,i)=>({x:-5.5+15*rand(i+20),z:-3.25+7.75*rand(i+1200),phase:rand(i+500)*6.3}));
 const dummy=new THREE.Object3D(),frames={overview:{pos:[14,10.7,16.4],target:[0,.3,0]},entry:{pos:[-8.8,5.4,8.6],target:[-8.8,1.05,0.3]},airlock:{pos:[-3.9,4.7,5.9],target:[-6.65,1.1,1.15]},work:{pos:[5.7,4.9,9.4],target:[.8,1,0]},service:{pos:[13,7.6,3.5],target:[3,1.25,-4.7]},flow:{pos:[18,8.4,19],target:[0,1.35,0]},detail:{pos:[9.7,3.9,4.2],target:[7.15,1.1,-1.2]},inside:{pos:[-.95,1.72,4.65],target:[.65,1.5,-2.0]},game:{pos:[-9.2,2.65,7.6],target:[-9.2,1.12,4.8]}};
 let rigged=false,rigAnimations=[],playerRig=null;let lastShadow=0;let selected='overview',paused=!!reduced,disposed=false,last=performance.now(),elapsed=0,anim=null,raf=0,flow=false,upper=false,renderDirty=true,defaultPose=true,lastAspect=0;
 // In the inside stop, allow genuine eye-level exploration without orbiting around a distant pivot.
 // Constrain walking to public aisle space; the scene is illustrative, not a real facility floor plan.
 const canvas=renderer.domElement,keys=new Set();let yaw=0,pitch=0,drag=null,gameYaw=0,gameElev=.32,gamePitch=0,gameDistance=3.0,firstPerson=false,gait=0,motion=0,near=null,visited=new Set(),serviceAuthorized=false,touchDX=0,touchDZ=0;
 canvas.tabIndex=0;canvas.setAttribute('aria-label','نمای سه‌بعدی قابل کاوش');
 const direction=new THREE.Vector3(),right=new THREE.Vector3(),move=new THREE.Vector3();
 function syncLook(){camera.getWorldDirection(direction);yaw=Math.atan2(-direction.x,-direction.z);pitch=Math.asin(THREE.MathUtils.clamp(direction.y,-1,1));}
 function look(){camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);camera.getWorldDirection(direction);orbit.target.copy(camera.position).addScaledVector(direction,5)}
 function allowed(x,z){return x>-5.95&&x<10.05&&z>-.45&&z<6.25&&!(x>1.4&&x<3.1&&z>2.75&&z<3.95)&&!([-3.8,.6,3.55,7.55].some(px=>Math.abs(x-px)<1.25&&z<.75))}
 function gameAllowed(x,z){
 if(x<-10.25||x>10.15||z<-6.15||z>6.35)return false;
 if(x<-6.95){if(x<-9.4&&z<.3)return false;if(x>-9.25&&x<-8.58&&z>-4.1&&z<-.1)return false;}
 if(Math.abs(x+6.65)<.45&&Math.abs(z-1.4)>.62)return false;
 if(x>-6.1&&z>-3.8&&z<.52&&[-3.8,.6,3.55,7.55].some((px,i)=>Math.abs(x-px)<[1.93,1.15,1.15,1.4][i]))return false;
 if(z<-3.52&&!serviceAuthorized)return false;
 if(Math.abs(z+3.95)<.41&&Math.abs(x-9.05)>.55)return false;
 if(z<-4.65&&[-4.5,-.7,3.1,7.1].some(px=>Math.abs(x-px)<.92)&&z>-6.2)return false;
 if(x>1.4&&x<3.1&&z>2.68&&z<4.02)return false;
 return true;
 }
 const followTarget=new THREE.Vector3(),followGoal=new THREE.Vector3(),forwardCam=new THREE.Vector3(),lookTarget=new THREE.Vector3();
 function gameCamera(instant=false,dt=.016){const p=player.position,target=followTarget.set(p.x,1.21,p.z);
   if(firstPerson){const f=forwardCam.set(-Math.sin(gameYaw)*Math.cos(gamePitch),Math.sin(gamePitch),-Math.cos(gameYaw)*Math.cos(gamePitch));camera.position.set(p.x,1.63,p.z);camera.lookAt(lookTarget.copy(camera.position).add(f));orbit.target.copy(camera.position).addScaledVector(f,5);return;}

   const dist=gameDistance,goal=followGoal.set(THREE.MathUtils.clamp(p.x+Math.sin(gameYaw)*dist,-10.45,10.48),Math.min(3.02,Math.max(2.22,2.2+gameElev)),THREE.MathUtils.clamp(p.z+Math.cos(gameYaw)*dist,-6.42,6.45));
   // Keep the camera outside solid partition panels when possible. Cutaway walls don't occlude the educational route.
   if(((goal.x>-6.65)!==(p.x>-6.65))&&Math.abs(p.z-1.4)>.8)goal.x=p.x>-6.65?-6.09:-7.16;if(((goal.z>-3.95)!==(p.z>-3.95))&&Math.abs(p.x-9.05)>.8)goal.z=p.z>-3.95?-3.49:-4.45;
   if(instant)camera.position.copy(goal);else camera.position.lerp(goal,1-Math.exp(-dt*10));camera.lookAt(target);orbit.target.copy(target);
 }
 function gameMove(dx,dz,step){move.set(dx*Math.cos(gameYaw)-dz*Math.sin(gameYaw),0,-dx*Math.sin(gameYaw)-dz*Math.cos(gameYaw));if(!move.lengthSq())return;move.normalize().multiplyScalar(step);let pos=player.position,nx=pos.x+move.x,nz=pos.z+move.z,ox=pos.x,oz=pos.z;
 if(gameAllowed(nx,pos.z))pos.x=nx;if(gameAllowed(pos.x,nz))pos.z=nz;
 if(Math.hypot(ox-pos.x,oz-pos.z)>.001){motion=1;let angle=Math.atan2(pos.x-ox,pos.z-oz);player.rotation.y+=Math.atan2(Math.sin(angle-player.rotation.y),Math.cos(angle-player.rotation.y))*.55;gait+=step*8;}
 
 }
 function walk(dx,dz,step=.55){if(selected==='game'&&!anim){gameMove(dx,dz,step);return}if(selected!=='inside'||anim)return;camera.getWorldDirection(direction);direction.y=0;direction.normalize();right.crossVectors(direction,camera.up).normalize();move.copy(right).multiplyScalar(dx).addScaledVector(direction,dz);if(move.lengthSq()===0)return;move.normalize().multiplyScalar(step);const nx=camera.position.x+move.x,nz=camera.position.z+move.z;if(allowed(nx,camera.position.z))camera.position.x=nx;if(allowed(camera.position.x,nz))camera.position.z=nz;camera.position.y=1.72;look()}
 function onKey(e){if(!['inside','game'].includes(selected)||e.metaKey||e.ctrlKey||e.altKey)return;
 const key={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}[e.code]||e.key?.toLowerCase();
 if(!['w','a','s','d'].includes(key))return;
 if(e.type==='keydown'&&(['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)||root.querySelector('.game-inspect:not([hidden])')||document.querySelector('#modal:not([hidden])')))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.type==='keydown')keys.add(key);else keys.delete(key);
 }
 const touchPoints=new Map();let pinchSpan=0;
 function zoomScene(delta){defaultPose=false;
  if(selected==='game'){gameDistance=THREE.MathUtils.clamp(gameDistance+delta*.46,1.7,5.2);camera.fov=THREE.MathUtils.clamp(camera.fov+delta*7,40,90);camera.updateProjectionMatrix();gameCamera(true);renderDirty=true;return}
  if(selected==='inside'){camera.fov=THREE.MathUtils.clamp(camera.fov+delta*7,38,89);camera.updateProjectionMatrix();renderDirty=true;return}
  anim=null;orbitZoom(camera,orbit,delta);renderDirty=true;
 }
 function wheelZoom(e){if(!['inside','game'].includes(selected))return;e.preventDefault();zoomScene(Math.sign(e.deltaY)*Math.min(1.3,Math.max(.35,Math.abs(e.deltaY)/100)))}
 function pointerDown(e){if(!['inside','game'].includes(selected)||anim||e.button!==0)return;canvas.focus({preventScroll:true});if(e.pointerType==='touch'){touchPoints.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touchPoints.size===2){const [a,b]=[...touchPoints.values()];pinchSpan=Math.hypot(a.x-b.x,a.y-b.y);drag=null;canvas.setPointerCapture(e.pointerId);return;}}drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}
 function pointerMove(e){if(touchPoints.has(e.pointerId)){touchPoints.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touchPoints.size===2){const [a,b]=[...touchPoints.values()];let span=Math.hypot(a.x-b.x,a.y-b.y);if(pinchSpan>0&&span>0){zoomScene(THREE.MathUtils.clamp(-Math.log(span/pinchSpan)*4,-1.4,1.4));}pinchSpan=span;return;}}if(!drag||e.pointerId!==drag.id||!['inside','game'].includes(selected))return;if(selected==='game'){gameYaw-=(e.clientX-drag.x)*.006;if(firstPerson)gamePitch=THREE.MathUtils.clamp(gamePitch-(e.clientY-drag.y)*.006,-1.02,.95);else gameElev=THREE.MathUtils.clamp(gameElev+(e.clientY-drag.y)*.012,.12,1.6);drag.x=e.clientX;drag.y=e.clientY;gameCamera(false);return;}yaw-=(e.clientX-drag.x)*.005;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-drag.y)*.005,-1.1,1.1);drag.x=e.clientX;drag.y=e.clientY;look()}
 function pointerEnd(e){touchPoints.delete(e.pointerId);pinchSpan=0;if(drag?.id===e.pointerId||touchPoints.size)drag=null;}
 function blur(){keys.clear();drag=null;touchPoints.clear();pinchSpan=0;touchDX=touchDZ=0}
 window.addEventListener('keydown',onKey,true);window.addEventListener('keyup',onKey,true);window.addEventListener('blur',blur);canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerEnd);canvas.addEventListener('pointercancel',pointerEnd);canvas.addEventListener('wheel',wheelZoom,{passive:false});

 function fitRoomFov(){const aspect=Number.isFinite(camera.aspect)&&camera.aspect>0?camera.aspect:1.5;return THREE.MathUtils.clamp(35*Math.max(1,1.20/aspect),35,57)}
 function roomPose(key){
  const v=frames[key]||frames.overview,pos=new THREE.Vector3(...v.pos),tar=new THREE.Vector3(...v.target);
  if(!['overview','flow','service'].includes(key))return {position:pos,target:tar};
  const box=key==='service'?new THREE.Box3(new THREE.Vector3(-5.8,-.15,-6.8),new THREE.Vector3(10.72,3.16,-1.6)):new THREE.Box3(new THREE.Vector3(-11,key==='flow'?-1.85:-.32,-7),new THREE.Vector3(11,key==='flow'?4.65:3.12,7));
  const fit=fittedPose(camera,box,pos,tar,key==='flow'?.98:key==='service'?.90:.86,orbit.minDistance*1.10);
  orbit.maxDistance=Math.max(43,fit.distance*1.4);return fit;
 }
 function go(key,instant=false){renderDirty=true;const v=frames[key]||frames.overview;selected=key;defaultPose=true;keys.clear();drag=null;touchPoints.clear();pinchSpan=0;orbit.enabled=!['inside','game'].includes(key);canvas.style.cursor=['inside','game'].includes(key)?'grab':'';camera.fov=key==='game'?63:key==='inside'?56:fitRoomFov();camera.updateProjectionMatrix();player.visible=markers.visible=playerShadow.visible=key==='game';immersive.visible=['game','inside'].includes(key);lampGroup.visible=immersive.visible;renderer.shadowMap.enabled=!immersive.visible;renderer.toneMappingExposure=immersive.visible?.74:.91;scene.environmentIntensity=immersive.visible?.5:.58;sun.intensity=immersive.visible?.18:2.0;access.leaf.position.x=0;serviceDoor.leaf.position.x=0;if(key==='game'){anim=null;player.position.set(-9.0,0,4.08);player.rotation.y=Math.PI;gameYaw=0;gameElev=.32;gamePitch=0;gameDistance=3;firstPerson=false;gait=motion=0;visited.clear();serviceAuthorized=false;touchDX=touchDZ=0;gameCamera(true);showFlow(false);showRoof(false);ceiling.visible=true;ceiling.position.y=0;renderer.shadowMap.needsUpdate=true;return;}const pose=roomPose(key);let pos=pose.position,tar=pose.target;if(instant||reduced){camera.position.copy(pos);orbit.target.copy(tar);orbit.update();anim=null;if(key==='inside')syncLook()}else{anim={begin:performance.now(),from:camera.position.clone(),fromTarget:orbit.target.clone(),pos,tar};}showFlow(key==='flow');showRoof(key==='flow');if(key==='inside'){ceiling.visible=true;ceiling.position.y=0;lower.visible=false;renderer.shadowMap.needsUpdate=true;}}
 function showFlow(v){renderDirty=true;flow=!!v;airflow.visible=flow}
 function showRoof(v){renderDirty=true;upper=!!v;ceiling.visible=upper;lower.visible=upper;ceiling.position.y=upper?1.35:0;renderer.shadowMap.needsUpdate=true;}
 function resize(){let w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;renderDirty=true;const b=root.getBoundingClientRect();renderer.setSize(Math.max(1,Math.round(b.width)),Math.max(1,Math.round(b.height)),false);camera.aspect=w/h;if(!['game','inside'].includes(selected)){if(defaultPose)camera.fov=fitRoomFov();if(defaultPose&&Math.abs(camera.aspect-lastAspect)>.025&&['overview','flow','service'].includes(selected)){const p=roomPose(selected);camera.position.copy(p.position);orbit.target.copy(p.target);orbit.update();anim=null}}lastAspect=camera.aspect;camera.updateProjectionMatrix()}
 const observer=new ResizeObserver(resize);observer.observe(root);window.addEventListener('resize',resize);resize();go('overview',true);let samples=[],ratio=renderer.getPixelRatio(),lastAdapt=0;
 // Licensed, offline skinned character: a verified CC BY 4.0 asset, with original Idle/Walk clips.
 // Retain the procedural fallback until load succeeds; preserve game collision and motion logic.
 if(game&&assets.models?.worker){try{const b64=assets.models.worker.split(',')[1],raw=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer;
  new GLTFLoader().parse(raw,'',gltf=>{if(disposed)return;const model=gltf.scene;
   // The source model's exposed hand colors are recolored to represent gloves, and boots are neutralized.
   // Adapt educational visual (not a claim about certified protective clothing).
   const gloves=new THREE.Color(0x377f98),boots=new THREE.Color(0xd3e0e6);
   model.traverse(m=>{if(!m.isMesh)return;const pos=m.geometry.attributes.position,col=m.geometry.attributes.color;if(!pos||!col)return;const n=m.name.toLowerCase();for(let i=0;i<pos.count;i++){if(n==='body'&&Math.abs(pos.getX(i))>.66)col.setXYZ(i,gloves.r,gloves.g,gloves.b);if(n.includes('garment-boots')&&pos.getY(i)>.032)col.setXYZ(i,boots.r,boots.g,boots.b);}col.needsUpdate=true});
   const box=new THREE.Box3().setFromObject(model);const h=box.max.y-box.min.y;const scale=1.78/Math.max(.01,h);
   const buildRig=(target,animate)=>{for(const c of target.children)c.visible=false;const modelCopy=cloneSkeleton(model),holder=new THREE.Group();holder.scale.setScalar(scale);holder.position.y=-box.min.y*scale;holder.add(modelCopy);target.add(holder);modelCopy.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.frustumCulled=true}});let mix=new THREE.AnimationMixer(modelCopy),idle=gltf.animations.find(q=>q.name.toLowerCase()==='idle'),walk=gltf.animations.find(q=>q.name.toLowerCase()==='walk');if(!idle||!walk)return null;
    const ia=mix.clipAction(idle),wa=mix.clipAction(walk);ia.play();wa.play();ia.setEffectiveWeight(1);wa.setEffectiveWeight(0);wa.setEffectiveTimeScale(.95);const v={mix,ia,wa,animate,blend:0};rigAnimations.push(v);return v};
   playerRig=buildRig(player,true);rigged=!!playerRig;renderer.shadowMap.needsUpdate=true;
  },()=>{ /* keep local procedural fallback if decoding unavailable */ });
 }catch(e){ /* offline fallback remains available */}}

 const interrupt=()=>{anim=null;defaultPose=false};orbit.addEventListener('start',interrupt);orbit.addEventListener('change',()=>{renderDirty=true});
 function loop(t){if(disposed)return;raf=requestAnimationFrame(loop);let delta=t-last,dt=Math.min(.065,Math.max(0,delta/1000));last=t;
  if(selected==='game'&&delta>0){samples.push(Math.min(delta,250));if(samples.length>18)samples.shift();if(samples.length===18&&t-lastAdapt>2200){const avg=samples.reduce((a,b)=>a+b,0)/samples.length;if(avg>40&&ratio>.60){ratio=Math.max(.60,ratio*.83);renderer.setPixelRatio(ratio);resize();lastAdapt=t;samples=[]}else if(avg<23&&ratio<Math.min(devicePixelRatio,1.15)){ratio=Math.min(Math.min(devicePixelRatio,1.15),ratio*1.1);renderer.setPixelRatio(ratio);resize();lastAdapt=t;samples=[]}}}
if(!paused)elapsed+=dt;
  if(anim){renderDirty=true;let p=Math.min(1,(t-anim.begin)/850),k=p*p*(3-2*p);camera.position.lerpVectors(anim.from,anim.pos,k);orbit.target.lerpVectors(anim.fromTarget,anim.tar,k);if(p===1){anim=null;orbit.update();if(selected==='inside')syncLook()}}
  if(flow&&(!paused||renderDirty)){renderDirty=true;for(let i=0;i<n;i++){let s=seeds[i],phase=(s.phase+elapsed*1.4)%6.3;const y=phase<4.6?3-phase:-1.6;let x=s.x,z=s.z;if(phase>=4.6){let q=(phase-4.6)/1.7;x=THREE.MathUtils.lerp(s.x,9.5,q)}dummy.position.set(x,y,z);dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix)}drops.instanceMatrix.needsUpdate=true}
  if(selected==='game'&&!anim){
   const dx=(keys.has('d')?1:0)-(keys.has('a')?1:0)+touchDX,dz=(keys.has('w')?1:0)-(keys.has('s')?1:0)+touchDZ;if(dx||dz){if(!paused||reduced){const step=dt*2.7;const n=Math.max(1,Math.ceil(step/.065));for(let j=0;j<n;j++)gameMove(dx,dz,step/n)}}else motion*=Math.exp(-dt*10);
   if(!rigged)player.userData.gait(gait,motion);playerShadow.position.x=player.position.x;playerShadow.position.z=player.position.z;gameCamera(false,dt);near=null;let nearest=1.24;
   for(const q of places){const d=Math.hypot(q.x-player.position.x,q.z-player.position.z);if(d<nearest){near=q;nearest=d}q.ring.material.opacity=visited.has(q.id)?.32:.75;}
   if(near)visited.add(near.id);
   access.leaf.position.x=THREE.MathUtils.lerp(access.leaf.position.x,Math.hypot(player.position.x+6.65,player.position.z-1.4)<1.8?1.48:0,.12);
   serviceDoor.leaf.position.x=THREE.MathUtils.lerp(serviceDoor.leaf.position.x,serviceAuthorized&&Math.hypot(player.position.x-9.05,player.position.z+3.95)<1.6?1.48:0,.12);
   if(renderer.shadowMap.enabled&&motion>.05&&t-lastShadow>200){renderer.shadowMap.needsUpdate=true;lastShadow=t;}
 }else if(selected==='inside'&&!anim){const dx=(keys.has('d')?1:0)-(keys.has('a')?1:0),dz=(keys.has('w')?1:0)-(keys.has('s')?1:0);if(dx||dz)walk(dx,dz,dt*2);else look()}else if(orbit.update())renderDirty=true;if(rigged){for(const r of rigAnimations){const goal=r.animate&&selected==='game'?Math.min(1,motion):0;r.blend=THREE.MathUtils.lerp(r.blend,goal,.21);r.ia.setEffectiveWeight(1-r.blend);r.wa.setEffectiveWeight(r.blend);r.mix.update(dt);}}if(renderDirty||selected==='inside'||selected==='game'||anim||(flow&&!paused)){renderer.render(scene,camera);renderDirty=false}
 }
 raf=requestAnimationFrame(loop);
 return {go,showFlow,showRoof,walk,stopInput(){blur()},moveInput(dx,dz){touchDX=dx;touchDZ=dz},authorizeService(v){serviceAuthorized=!!v},zoom:zoomScene,gameZoom(d){if(selected==='game')zoomScene(d/.45)},gameFlow(v){if(selected==='game'){showFlow(v);if(v)paused=false;}},gameView(v){if(selected==='game'){firstPerson=!!v;player.visible=!firstPerson;camera.fov=firstPerson?70:63;camera.updateProjectionMatrix();gameCamera(true)}},pause(v){paused=!!v},reset(){go(selected,true);elapsed=0},get state(){return {selected,paused,flow,firstPerson,rigged,serviceAuthorized,roof:upper,gameDistance,...opticsState(camera,orbit),position:camera.position.toArray().map(x=>Number(x.toFixed(3))),view:[yaw,pitch],player:player.position.toArray().map(x=>Number(x.toFixed(3))),landmark:near?.id??null,visited:[...visited],places:places.map(q=>({id:q.id,x:q.x,z:q.z,title:q.title,detail:q.detail}))}},destroy(){disposed=true;window.removeEventListener('keydown',onKey,true);window.removeEventListener('keyup',onKey,true);window.removeEventListener('blur',blur);window.removeEventListener('resize',resize);for(const r of rigAnimations)r.mix.stopAllAction();cancelAnimationFrame(raf);orbit.dispose();observer.disconnect();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!Object.values(M).includes(o.material)){if(o.material.map)o.material.map.dispose();o.material.dispose?.()}});env.dispose();releaseSharedMaterials();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()}};
}
// Dedicated cutaway of a fan-filter unit. Parts are conceptual geometry, not equipment dimensions.
export function createFFU(root,{reduced=false}={}){
 let r=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.95;r.outputColorSpace=THREE.SRGBColorSpace;root.appendChild(r.domElement);
 const s=new THREE.Scene();s.background=new THREE.Color(0xe6f1f5);const c=new THREE.PerspectiveCamera(37,1,.03,60);c.position.set(4.8,4.1,6.3);let o=new OrbitControls(c,r.domElement);o.target.set(0,1.25,0);o.enableDamping=true;o.minDistance=4;o.maxDistance=14;o.maxPolarAngle=Math.PI*.49;
 let p=new THREE.PMREMGenerator(r),rel=new RoomEnvironment(),en=p.fromScene(rel,.04).texture;s.environment=en;s.environmentIntensity=.7;rel.dispose();p.dispose();s.add(new THREE.HemisphereLight(0xffffff,0x567383,1.1));const l=new THREE.DirectionalLight(0xfff7de,2.15);l.position.set(5,8,4);s.add(l);
 const base=group(s),filter=group(base),blower=group(base),caseG=group(base),grille=group(base),stream=group(base);
 const metal=mat(0xb5c9d4,.7,.27),edge=mat(0x36586f,.35,.48),pleat=mat(0xc2dbe2,.1,.65),paper=mat(0xf3f1df,.0,.84),clear=M.glass;
 // Lower grille and pleated pack, open front permits an honest cutaway.
 cube(grille,4.18,.13,3.12,0,.09,0,edge);for(let i=0;i<17;i++)cube(grille,.065,.13,2.88,-1.8+i*.225,.095,0,metal);
 for(let side of [-1,1]){cube(filter,.14,.4,3.14,side*2.065,.42,0,edge);cube(filter,4.26,.4,.13,0,.42,side*1.55,edge)}
 for(let i=0;i<29;i++){let x=-1.91+i*.136;let m=new THREE.Mesh(new THREE.BoxGeometry(.055,.31,2.86),i%2?paper:pleat);m.position.set(x,.41,0);m.rotation.z=(i%2?1:-1)*.35;filter.add(m)}
 for(let side of [-1,1]){cube(caseG,.12,1.5,3.15,side*2.06,1.2,0,metal);cube(caseG,4.16,.12,.12,0,1.95,side*1.48,metal);cube(caseG,4.16,.12,.12,0,.48,side*1.48,edge)}
 cube(caseG,4.15,1.5,.09,0,1.2,-1.56,metal);cube(caseG,4.15,1.5,.06,0,1.2,1.56,clear);
 cube(blower,4.22,.16,3.16,0,2.0,0,metal);cyl(blower,.82,.82,.23,0,2.13,0,edge,50);cyl(blower,.69,.69,.265,0,2.17,0,metal,64);const imp=group(blower,0,2.33,0);
 cyl(imp,.2,.2,.18,0,0,0,M.black,48);
 for(let i=0;i<9;i++){let a=i*2*Math.PI/9,b=group(imp,Math.sin(a)*.43,0,Math.cos(a)*.43);b.rotation.y=a+.45;cube(b,.13,.11,.6,0,0,0,M.blue,.25);cube(b,.10,.1,.34,Math.sin(.6)*.12,.025,.2,metal,.35)}
 // Open airflow paths; no particles are quantitative measurements.
 for(let x of [-1.6,-.8,0,.8,1.6])for(let z of [-.9,0,.9])arrow(stream,x,.03,z,0x08a0b0,.8);
 let particles=new THREE.InstancedMesh(new THREE.SphereGeometry(.035,6,4),new THREE.MeshBasicMaterial({color:0x1599b4}),200);stream.add(particles);let d=new THREE.Object3D(),phase=0,paused=reduced,exploded=false,raf=0,last=performance.now(),disposed=false,zoomGoal=null;
 function resize(){if(!root.clientWidth||!root.clientHeight)return;displaySize(r,root);c.aspect=root.clientWidth/root.clientHeight;c.updateProjectionMatrix()}
 // Labels are projected from actual moving assemblies, never from a fixed screen illustration.
 // Keep the numbered legend outside the geometry and allow free orbit without stale callouts.
 const ns='http://www.w3.org/2000/svg',overlay=document.createElementNS(ns,'svg');
 overlay.setAttribute('class','ffu-callout-overlay');overlay.setAttribute('aria-hidden','true');root.appendChild(overlay);
 const specs=[
   {group:blower,local:new THREE.Vector3(.6,2.33,0),num:'1',side:1},
   {group:caseG,local:new THREE.Vector3(-2.03,1.25,.25),num:'2',side:-1},
   {group:filter,local:new THREE.Vector3(1.94,.41,1.35),num:'3',side:1},
   {group:grille,local:new THREE.Vector3(-1.8,.09,.75),num:'4',side:-1}
 ];
 for(const q of specs){q.line=document.createElementNS(ns,'polyline');q.dot=document.createElementNS(ns,'circle');q.badge=document.createElementNS(ns,'circle');q.text=document.createElementNS(ns,'text');q.text.textContent=q.num;q.text.setAttribute('text-anchor','middle');q.text.setAttribute('dominant-baseline','central');q.dot.setAttribute('r','3');q.badge.setAttribute('r','13');overlay.append(q.line,q.dot,q.badge,q.text)}
 const tmp=new THREE.Vector3();
 function callouts(){const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;overlay.setAttribute('viewBox',`0 0 ${w} ${h}`);overlay.style.opacity=exploded?'1':'0';
   if(!exploded)return;
   for(const q of specs){q.group.updateWorldMatrix(true,false);tmp.copy(q.local);q.group.localToWorld(tmp);tmp.project(c);
     const x=(tmp.x+1)*w/2,y=(1-tmp.y)*h/2;q.x=x;q.y=y;q.vis=tmp.z>-1&&tmp.z<1&&x>0&&x<w&&y>0&&y<h;
   }
   for(const side of [-1,1]){const list=specs.filter(q=>q.side===side).sort((a,b)=>a.y-b.y);let prev=88;
     for(const q of list){const yy=Math.min(h-28,Math.max(prev+34,Math.max(95,Math.min(h-33,q.y))));prev=yy;const bx=side<0?31:w-31,mx=side<0?Math.max(bx+20,q.x-45):Math.min(bx-20,q.x+45);
       for(const el of [q.line,q.dot,q.badge,q.text])el.style.display=q.vis?'':'none';
       q.line.setAttribute('points',`${q.x},${q.y} ${mx},${q.y} ${bx},${yy}`);
       q.dot.setAttribute('cx',q.x);q.dot.setAttribute('cy',q.y);q.badge.setAttribute('cx',bx);q.badge.setAttribute('cy',yy);q.text.setAttribute('x',bx);q.text.setAttribute('y',yy);
     }
   }
 }
 o.addEventListener('start',()=>{zoomGoal=null});
 const ro=new ResizeObserver(resize);ro.observe(root);resize();
 function draw(now){if(disposed)return;raf=requestAnimationFrame(draw);let delta=Math.min(.045,(now-last)/1000);last=now;if(!paused)phase+=delta;if(zoomGoal){c.position.lerp(zoomGoal,.1);if(c.position.distanceTo(zoomGoal)<.02)zoomGoal=null}imp.rotation.y=-phase*6;
   blower.position.y=THREE.MathUtils.lerp(blower.position.y,exploded?1.35:0,.12);caseG.position.y=THREE.MathUtils.lerp(caseG.position.y,exploded?.61:0,.12);filter.position.y=THREE.MathUtils.lerp(filter.position.y,exploded?.1:0,.12);grille.position.y=THREE.MathUtils.lerp(grille.position.y,exploded?-.48:0,.12);
   for(let i=0;i<200;i++){let u=(i*0.6180339)%1,v=(i*.381966)%1,z=(i*.782+phase*.24)%1;d.position.set((u-.5)*3.7,exploded?-.64-z*1.5:.02-z*1.45,(v-.5)*2.55);d.updateMatrix();particles.setMatrixAt(i,d.matrix)}particles.instanceMatrix.needsUpdate=true;o.update();c.updateMatrixWorld();r.render(s,c);callouts()
 }raf=requestAnimationFrame(draw);return {get state(){return {paused,exploded,...opticsState(c,o)}},zoom(d){zoomGoal=null;orbitZoom(c,o,d)},explode(v){exploded=!!v;const dir=c.position.clone().sub(o.target).normalize();zoomGoal=o.target.clone().add(dir.multiplyScalar(exploded?11.5:8.1))},pause(v){paused=!!v},reset(){phase=0;exploded=false;zoomGoal=null;c.position.set(4.8,4.1,6.3);o.target.set(0,1.25,0)},destroy(){disposed=true;cancelAnimationFrame(raf);ro.disconnect();o.dispose();s.traverse(x=>{x.geometry?.dispose();if(x.material&&!Object.values(M).includes(x.material))x.material.dispose?.()});en.dispose();releaseSharedMaterials();r.dispose();r.forceContextLoss();r.domElement.remove();overlay.remove()}}
}

// Air shower concept: independently controllable 3D cutaway, door/flow stages, qualitative jets.
export function createShower(root,{reduced=false}={}){
 const r=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio,1.25));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.95;r.outputColorSpace=THREE.SRGBColorSpace;root.appendChild(r.domElement);
 const s=new THREE.Scene();s.background=new THREE.Color(0xe0edf0);const c=new THREE.PerspectiveCamera(37,1,.04,50);c.position.set(5.8,3.8,5.7);let o=new OrbitControls(c,r.domElement);o.target.set(0,1.25,0);o.enableDamping=true;o.minDistance=3;o.maxDistance=15;o.maxPolarAngle=Math.PI*.49;let pm=new THREE.PMREMGenerator(r),ren=new RoomEnvironment(),env=pm.fromScene(ren,.04).texture;s.environment=env;s.environmentIntensity=.75;ren.dispose();pm.dispose();
 s.add(new THREE.HemisphereLight(0xf7fdff,0x587b86,1.0));const l=new THREE.DirectionalLight(0xfff5e8,2.1);l.position.set(5,8,6);s.add(l);
 const base=group(s),fallback=group(base),figure=playableSuit(base,true),jetGroup=group(base);
 cube(fallback,2.7,.12,4.05,0,-.04,0,M.steel);cube(fallback,.13,2.7,4.0,-1.3,1.36,0,M.wall);cube(fallback,.13,.9,4.0,1.3,.46,0,M.glass);
 cube(fallback,2.7,.18,4.0,0,2.71,0,M.steel);for(let z=-1.5;z<=1.5;z+=.75){cube(fallback,1.8,.045,.5,0,2.595,z,M.light)}
 const fa=door(fallback,0,1.9,'ENTRY'),fb=door(fallback,0,-1.9,'EXIT');const nozzleM=mat(0x3c6176,.5,.3);
 for(const side of [-1,1])for(let j=0;j<5;j++)for(let z of [-.72,0,.72]){let noz=cyl(fallback,.055,.075,.064,side*1.14,.42+j*.40,z,nozzleM,18);noz.rotation.z=Math.PI/2}
 const plates=[];for(let k=0;k<20;k++){let g=new THREE.ArrowHelper(new THREE.Vector3(k%2?-1:1,0,0),new THREE.Vector3(k%2?1.03:-1.03,.38+Math.floor(k/2)%5*.39,Math.floor(k/10)*1.02-.51),.68,0x078aa4,.12,.055);jetGroup.add(g);plates.push(g)}
 const count=160,inst=new THREE.InstancedMesh(new THREE.SphereGeometry(.024,7,5),new THREE.MeshBasicMaterial({color:0x087fba,transparent:true,opacity:.72}),count),tmp=new THREE.Object3D();jetGroup.add(inst);
 let stage=0,paused=reduced,elapsed=0,last=performance.now(),raf=0,disposed=false,model=null,front=null,back=null,frontX=0,backX=0,loader=null,loaded=false;jetGroup.visible=false;figure.position.z=1.34;
 if(assets.models?.airlock&&assets.models?.basisjs){try{const man=new THREE.LoadingManager();man.setURLModifier(url=>url.endsWith('basis_transcoder.js')?assets.models.basisjs:url.endsWith('basis_transcoder.wasm')?assets.models.basiswasm:url);loader=new KTX2Loader(man).setTranscoderPath('offline-basis/').detectSupport(r);let gltf=new GLTFLoader(man).setKTX2Loader(loader).setMeshoptDecoder(MeshoptDecoder);
 const data=Uint8Array.from(atob(assets.models.airlock.split(',')[1]),x=>x.charCodeAt(0)).buffer;
 gltf.parse(data,'',g=>{if(disposed)return;model=g.scene;const b=new THREE.Box3().setFromObject(model);model.position.y=-b.min.y;model.position.z=-(b.min.z+b.max.z)/2;base.add(model);fallback.visible=false;for(const n of ['wall_right','wall_front','ceiling']){const part=model.getObjectByName(n);if(part)part.visible=false;}front=model.getObjectByName('door_front');back=model.getObjectByName('door_back');frontX=front?.position.x||0;backX=back?.position.x||0;loaded=true;},()=>{});}catch(e){/* simple original cutaway remains operational */}}
 function resize(){if(!root.clientWidth||!root.clientHeight)return;displaySize(r,root);c.aspect=root.clientWidth/root.clientHeight;c.updateProjectionMatrix()}const ro=new ResizeObserver(resize);ro.observe(root);resize();
 function draw(now){if(disposed)return;raf=requestAnimationFrame(draw);let d=Math.min(.05,(now-last)/1000);last=now;if(!paused)elapsed+=d;const zGoal=[1.34,0,-1.34][stage];figure.position.z=THREE.MathUtils.lerp(figure.position.z,zGoal,.10);const enter=stage===0?1.30:0,exit=stage===2?1.30:0;fa.leaf.position.x=THREE.MathUtils.lerp(fa.leaf.position.x,enter,.12);fb.leaf.position.x=THREE.MathUtils.lerp(fb.leaf.position.x,exit,.12);if(front)front.position.x=THREE.MathUtils.lerp(front.position.x,frontX+(stage===0?.98:0),.12);if(back)back.position.x=THREE.MathUtils.lerp(back.position.x,backX+(stage===2?.98:0),.12);jetGroup.visible=stage===1;
 if(stage===1){for(let i=0;i<count;i++){let sign=i%2?1:-1,t=(i*.6180339+elapsed*.57)%1;tmp.position.set(sign*(1.08-.79*t),.40+((i*37)%150)/100,Math.sin(i*1.97)*.74+Math.sin(t*5+i)*.04);tmp.updateMatrix();inst.setMatrixAt(i,tmp.matrix)}inst.instanceMatrix.needsUpdate=true;}
 o.update();r.render(s,c)}
 raf=requestAnimationFrame(draw);return {stage(n){stage=n},pause(v){paused=!!v},reset(){stage=0;elapsed=0;c.position.set(5.8,3.8,5.7);o.target.set(0,1.25,0)},zoom(d){orbitZoom(c,o,d)},get state(){return {stage,paused,loaded,...opticsState(c,o)}},destroy(){disposed=true;cancelAnimationFrame(raf);ro.disconnect();o.dispose();loader?.dispose();s.traverse(x=>{x.geometry?.dispose();if(x.material&&!Object.values(M).includes(x.material))x.material.dispose?.()});env.dispose();releaseSharedMaterials();r.dispose();r.forceContextLoss();r.domElement.remove()}}
}

// Garment inspection trainer: complete suit remains visible throughout.
// Selection indicates what to inspect, not an assertion of universal gowning sequence.
export function createGown(root,{reduced=false}={}){
 const r=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio,1.4));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.93;root.appendChild(r.domElement);r.domElement.style.touchAction='none';
 const s=new THREE.Scene();s.background=new THREE.Color(0xbfd7df);
 const c=new THREE.PerspectiveCamera(32,1,.025,30),o=new OrbitControls(c,r.domElement);o.enableDamping=true;o.minDistance=1.7;o.maxDistance=6.0;o.maxPolarAngle=Math.PI*.52;o.minPolarAngle=.3;o.enablePan=true;o.target.set(0,.91,0);c.position.set(.12,1.11,3.58);o.update();
 const pm=new THREE.PMREMGenerator(r),ren=new RoomEnvironment(),env=pm.fromScene(ren,.045).texture;s.environment=env;s.environmentIntensity=.62;ren.dispose();pm.dispose();
 s.add(new THREE.HemisphereLight(0xf4f8ff,0x51666f,1.05));const key=new THREE.DirectionalLight(0xfff5ea,2.0);key.position.set(3,5,5);s.add(key);const fill=new THREE.DirectionalLight(0xbce4ff,.65);fill.position.set(-3,2,-3);s.add(fill);
 const base=group(s);const pedestal=cyl(base,.67,.70,.045,0,-.035,0,mat(0xbdd1dd,.15,.65),80);
 const ringGeom=new THREE.RingGeometry(.68,.69,96);const ring=new THREE.Mesh(ringGeom,new THREE.MeshBasicMaterial({color:0x7a98a8,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=-.009;base.add(ring);
 const fallback=playableSuit(base,true),holder=group(base),marker=group(s);
 let selected=0,loaded=false,disposed=false,raf=0,dirty=true,stageItems=[];
 // Discrete material highlights use the pre-existing licensed worker mesh and geometry bounds.
 // Only selected garment is tinted; all remaining components retain their actual authored geometry.
 function select(n){selected=n;for(const {mesh,original,highlight,part} of stageItems){
  const active=n===1?part.includes('hood'):n===2?(/hood|mask|goggle/.test(part)):n===3?part.includes('coverall'):n===4?part.includes('boots'):false;
  mesh.material=active?highlight:original;
 }
 for(const child of [...marker.children]){child.geometry?.dispose();child.material?.dispose();marker.remove(child)}
 const regions=[[],[[0,1.68,0,.22]],[[0,1.53,.12,.25]],[[0,.98,0,.38]],[[0,.10,.08,.29]],[[-.34,.77,0,.12],[.34,.77,0,.12]]][n]||[];
 const color=0xe6882c;for(const [x,y,z,rad] of regions){const geo=new THREE.TorusGeometry(rad,.011,8,60),mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.93,depthTest:false}));mesh.position.set(x,y,z);marker.add(mesh)}dirty=true;
 }
 if(assets.models?.worker){try{const raw=Uint8Array.from(atob(assets.models.worker.split(',')[1]),x=>x.charCodeAt(0)).buffer;new GLTFLoader().parse(raw,'',g=>{if(disposed)return;const model=g.scene;
 const gloves=new THREE.Color(0x29748d),boots=new THREE.Color(0xc7d9df);
 model.traverse(m=>{if(!m.isMesh)return;const pos=m.geometry.attributes.position,col=m.geometry.attributes.color,n=m.name.toLowerCase();if(pos&&col){for(let i=0;i<pos.count;i++){if(n==='body'&&Math.abs(pos.getX(i))>.66)col.setXYZ(i,gloves.r,gloves.g,gloves.b);if(n.includes('garment-boots')&&pos.getY(i)>.032)col.setXYZ(i,boots.r,boots.g,boots.b);}col.needsUpdate=true}
 const original=m.material;const hi=Array.isArray(original)?original.map(q=>q.clone()):original.clone();for(const mat of Array.isArray(hi)?hi:[hi]){mat.color?.set(0xe9a356);mat.emissive?.set(0x492408);mat.emissiveIntensity=.20}stageItems.push({mesh:m,original,highlight:hi,part:n});
 });
 const box=new THREE.Box3().setFromObject(model),scale=1.78/(box.max.y-box.min.y);holder.scale.setScalar(scale);holder.position.set(-(box.min.x+box.max.x)*scale/2,-box.min.y*scale,-(box.min.z+box.max.z)*scale/2);holder.add(model);const idle=g.animations.find(a=>a.name.toLowerCase()==='idle');if(idle){const mix=new THREE.AnimationMixer(model);mix.clipAction(idle).play();mix.setTime(.42);}fallback.visible=false;loaded=true;select(selected);},()=>{});}catch{}
 }
 function resize(){if(!root.clientWidth||!root.clientHeight)return;displaySize(r,root);c.aspect=root.clientWidth/root.clientHeight;c.updateProjectionMatrix();dirty=true}
 const ro=new ResizeObserver(resize);ro.observe(root);resize();o.addEventListener('change',()=>{dirty=true});
 function draw(){if(disposed)return;raf=requestAnimationFrame(draw);if(o.update())dirty=true;if(dirty){r.render(s,c);dirty=false}}raf=requestAnimationFrame(draw);select(0);
 return {stage(n){select(n)},zoom(d){orbitZoom(c,o,d);dirty=true},pause(){},reset(){c.position.set(.12,1.11,3.58);o.target.set(0,.91,0);o.update();dirty=true},get state(){return {stage:selected,loaded,...opticsState(c,o)}},destroy(){disposed=true;cancelAnimationFrame(raf);ro.disconnect();o.dispose();for(const x of stageItems){for(const m of Array.isArray(x.highlight)?x.highlight:[x.highlight])m.dispose?.()}s.traverse(x=>{x.geometry?.dispose();if(x.material&&!Object.values(M).includes(x.material))x.material.dispose?.()});env.dispose();releaseSharedMaterials();r.dispose();r.forceContextLoss();r.domElement.remove()}}
}

// Conceptual local clean enclosure / wafer carrier cutaway: not actual tool/BIM,
// and not an equipment-operation sequence. All geometric dimensions are arbitrary.
export function createMiniEnvironment(root,{reduced=false}={}){
 const r=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio,1.35));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.94;root.appendChild(r.domElement);r.domElement.style.touchAction='none';
 const s=new THREE.Scene();s.background=new THREE.Color(0xcde5e9);const c=new THREE.PerspectiveCamera(36,1,.04,60),o=new OrbitControls(c,r.domElement);o.enableDamping=true;o.minDistance=3.4;o.maxDistance=14;o.maxPolarAngle=Math.PI*.49;o.enablePan=true;o.target.set(.05,1.15,0);c.position.set(4.65,3.35,5.95);o.update();
 const pm=new THREE.PMREMGenerator(r),ren=new RoomEnvironment(),env=pm.fromScene(ren,.04).texture;s.environment=env;s.environmentIntensity=.72;ren.dispose();pm.dispose();s.add(new THREE.HemisphereLight(0xe7f4ff,0x496c80,1.08));const light=new THREE.DirectionalLight(0xfff3df,2.35);light.position.set(4.7,8,6);s.add(light);
 const base=group(s),frame=group(base),inside=group(base),carrier=group(base,.98,0,0),air=group(base);
 const silver=mat(0x9db8c5,.5,.34),white=mat(0xf1f6f7,.12,.42),blue=mat(0x3b7b9d,.18,.38),glass=mat(0x8ecbd6,.05,.18,{transparent:true,opacity:.23,depthWrite:false,side:THREE.DoubleSide}),dark=mat(0x496778,.16,.48),gold=mat(0xc7954c,.55,.25),teal=mat(0x188a90,.13,.46);
 round(base,5.25,.16,3.15,0,-.11,0,dark,.07);round(base,5.04,.085,2.94,0,.015,0,silver,.025);
 // Local enclosure: visible column sections and upper plenum, deliberately cut away.
 const cx=-.68,w=2.82,z=.0;
 round(frame,w,.24,2.1,cx,.28,z,white,.045);
 for(const X of [cx-1.34,cx+1.34])for(const Z of [-.96,.96])round(frame,.13,2.20,.13,X,1.48,Z,silver,.014);
 cube(frame,w-.2,2.05,.045,cx,1.45,-.94,glass);cube(frame,.045,2.05,1.88,cx-1.31,1.45,0,glass);
 cube(frame,.045,1.13,1.85,cx+1.31,1.95,0,glass);
 round(frame,w,.23,2.1,cx,2.65,z,white,.048);round(frame,w-.14,.07,1.94,cx,2.50,z,blue,.03);
 // FFU and louver slots. Arrows shown below the filter, qualitative only.
 for(let x=cx-.91;x<=cx+.93;x+=.46){round(frame,.39,.07,1.70,x,2.47,0,silver,.015);for(let z=-.72;z<=.74;z+=.24)cube(frame,.22,.016,.036,x,2.427,z,dark)}
 for(let x of [cx-.7,cx+.7]){const d=cyl(frame,.31,.31,.09,x,2.80,0,dark,40);cyl(frame,.25,.25,.05,x,2.865,0,silver,40);for(let a=0;a<4;a++){let f=cube(frame,.07,.025,.48,x,2.901,0,blue,a*Math.PI/2+.65)}}
 // Work surface and simplified wafer rest.
 round(inside,1.58,.16,1.11,cx,1.11,0,silver,.045);round(inside,1.42,.55,.94,cx,.75,0,white,.04); // replaced by geometrically explicit wafer below
 // The wafer function creates horizontal mesh at fixed y=.04, so build the local wafer separately.
 const plate=cyl(inside,.39,.39,.028,cx,1.225,0,gold,80);const waferTop=cyl(inside,.367,.367,.025,cx,1.256,0,mat(0x78a9cf,.65,.27),80);
 for(let a=-3;a<=3;a++){const t=a*.085,d=Math.sqrt(Math.max(0,.35*.35-t*t));cube(inside,.007,.006,d*2,cx+t,1.274,0,gold);cube(inside,d*2,.006,.007,cx,1.274,t,gold)}
 // FOUP represented by the separate carrier and load interface, with visible horizontal wafers.
 carrier.position.x=1.15;
 round(carrier,1.22,.16,1.36,0,.56,0,silver,.045);round(carrier,1.10,1.20,1.22,.16,1.22,0,glass,.12);round(carrier,.13,1.10,1.1,-.39,1.22,0,blue,.045);round(carrier,.95,.12,1.03,.20,1.86,0,blue,.045);
 cube(carrier,.05,.9,1.05,-.39,1.2,0,glass);
 const door=round(carrier,.10,.95,1.06,-.47,1.2,0,dark,.04);
 for(let y=.78;y<1.62;y+=.12){cyl(carrier,.43,.43,.018,.12,y,0,mat(0xa9bfd0,.62,.31),48)}
 const bridge=round(base,.62,.05,.76,.78,1.24,0,silver,.025),transfer=cyl(base,.31,.31,.021,1.27,1.286,0,mat(0x7ea8c4,.58,.26),64);transfer.visible=false;
 // Schematic inward flow in the local enclosed volume.
 const particles=new THREE.InstancedMesh(new THREE.SphereGeometry(.027,6,5),new THREE.MeshBasicMaterial({color:0x168e9b,transparent:true,opacity:.65}),96),tmp=new THREE.Object3D();air.add(particles);
 for(let x=cx-1.03;x<=cx+1.02;x+=.52)for(let z of [-.55,.55])air.add(new THREE.ArrowHelper(new THREE.Vector3(0,-1,0),new THREE.Vector3(x,2.35,z),.63,0x168e9b,.12,.07));
 let mode=0,paused=reduced,dirty=true,disposed=false,raf=0,last=performance.now(),elapsed=0,doorY=1.2,waferX=1.27,manual=false,lastAspect=0;const fitBox=new THREE.Box3(new THREE.Vector3(-2.7,-.2,-1.65),new THREE.Vector3(2.7,3.05,1.65));
 function fit(){const p=fittedPose(c,fitBox,new THREE.Vector3(4.65,3.35,5.95),new THREE.Vector3(.05,1.15,0),.94,o.minDistance*1.12);o.maxDistance=Math.max(14,p.distance*1.4);c.position.copy(p.position);o.target.copy(p.target);o.update();dirty=true}
 function resize(){if(!root.clientWidth||!root.clientHeight)return;displaySize(r,root);c.aspect=root.clientWidth/root.clientHeight;c.updateProjectionMatrix();if(!manual&&Math.abs(lastAspect-c.aspect)>.025)fit();lastAspect=c.aspect;dirty=true}
 const ro=new ResizeObserver(resize);ro.observe(root);resize();o.addEventListener('change',()=>{dirty=true});o.addEventListener('start',()=>manual=true);fit();
 function select(n){mode=+!!n;doorY=mode?2.1:1.2;waferX=mode?.67:1.27;transfer.visible=!!mode;if(reduced){door.position.y=doorY;transfer.position.x=waferX}dirty=true}
 function draw(now){if(disposed)return;raf=requestAnimationFrame(draw);const dt=Math.min(.05,(now-last)/1000);last=now;
 if(!paused){elapsed+=dt;dirty=true}const q=1-Math.exp(-dt*8);if(Math.abs(door.position.y-doorY)>.002){door.position.y=THREE.MathUtils.lerp(door.position.y,doorY,q);dirty=true}if(Math.abs(transfer.position.x-waferX)>.002){transfer.position.x=THREE.MathUtils.lerp(transfer.position.x,waferX,q);dirty=true}
 if(dirty){for(let j=0;j<96;j++){const x=cx-1.05+((j*13)%83)/83*2.06,z=-.72+((j*29)%71)/71*1.45,y=2.39-1.38*((j*.618+elapsed*.31)%1);tmp.position.set(x,y,z);tmp.updateMatrix();particles.setMatrixAt(j,tmp.matrix)}particles.instanceMatrix.needsUpdate=true}
 if(o.update())dirty=true;if(dirty){r.render(s,c);dirty=false}}
 raf=requestAnimationFrame(draw);select(0);
 return {stage:select,zoom(d){manual=true;orbitZoom(c,o,d);dirty=true},pause(v){paused=!!v;dirty=true},reset(){select(0);manual=false;fit();dirty=true},get state(){return {mode,paused,...opticsState(c,o)}},destroy(){disposed=true;cancelAnimationFrame(raf);ro.disconnect();o.dispose();s.traverse(x=>{x.geometry?.dispose();if(x.material&&!Object.values(M).includes(x.material))x.material.dispose?.()});env.dispose();releaseSharedMaterials();r.dispose();r.forceContextLoss();r.domElement.remove()}}
}

/* Lightweight shared inspection renderer for small educational 3D mechanisms. */
function inspectionScene(root,{cameraAt,target=[0,1,0],background=0xe6f1f4,minDistance=2.7,maxDistance=13}={}){
 const r=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio,1.4));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.91;root.appendChild(r.domElement);r.domElement.style.touchAction='none';
 const s=new THREE.Scene();s.background=new THREE.Color(background);
 const c=new THREE.PerspectiveCamera(36,1,.03,45),o=new OrbitControls(c,r.domElement);o.enableDamping=true;o.minDistance=minDistance;o.maxDistance=maxDistance;o.maxPolarAngle=Math.PI*.5;o.target.set(...target);c.position.set(...cameraAt);o.update();
 const pm=new THREE.PMREMGenerator(r),ren=new RoomEnvironment(),env=pm.fromScene(ren,.045).texture;s.environment=env;s.environmentIntensity=.55;ren.dispose();pm.dispose();s.add(new THREE.HemisphereLight(0xecf8ff,0x3c5667,.78));let light=new THREE.DirectionalLight(0xfff0dc,1.8);light.position.set(4,7,5);s.add(light);
 let dirty=true,disposed=false,raf=0,last=performance.now(),fitBox=null,manual=false,lastAspect=0;const mark=()=>{dirty=true};
 function fit(){if(!fitBox||fitBox.isEmpty())return;const p=fittedPose(c,fitBox,new THREE.Vector3(...cameraAt),new THREE.Vector3(...target),.94,minDistance*1.10);o.maxDistance=Math.max(maxDistance,p.distance*1.35);c.position.copy(p.position);o.target.copy(p.target);o.update();mark()}
 function resize(){if(!root.clientWidth||!root.clientHeight)return;displaySize(r,root);c.aspect=root.clientWidth/root.clientHeight;c.updateProjectionMatrix();if(!manual&&Math.abs(lastAspect-c.aspect)>.025)fit();lastAspect=c.aspect;dirty=true}
 const ro=new ResizeObserver(resize);ro.observe(root);resize();o.addEventListener('change',mark);o.addEventListener('start',()=>manual=true);
 return {s,c,o,mark,zoom(d){manual=true;orbitZoom(c,o,d);mark()},reset(){manual=false;fit();mark()},state(){return opticsState(c,o)},start(update){fitBox=new THREE.Box3().setFromObject(s,true);fit();const tick=now=>{if(disposed)return;raf=requestAnimationFrame(tick);const dt=Math.min(.055,(now-last)/1000);last=now;if(update(dt))dirty=true;if(o.update())dirty=true;if(dirty){r.render(s,c);dirty=false}};raf=requestAnimationFrame(tick)},destroy(){disposed=true;cancelAnimationFrame(raf);ro.disconnect();o.dispose();s.traverse(x=>{x.geometry?.dispose();if(x.material&&!Object.values(M).includes(x.material))x.material.dispose?.()});env.dispose();releaseSharedMaterials();r.dispose();r.forceContextLoss();r.domElement.remove()}};
}

// Qualitative particle capture at individual fibers. No CFD, particle size, rate or efficiency is asserted.
export function createFiberMechanisms(root,{reduced=false}={}){
 const v=inspectionScene(root,{cameraAt:[1.35,2.9,5.7],target:[0,1.04,0],minDistance:3.1,maxDistance:12,background:0xd0e5e9}),{s}=v;
 const base=group(s),fib=group(base),stream=group(base);round(base,5.65,.12,3.28,0,-.09,0,mat(0xaac5cf,.22,.56),.06);
 const mainMat=mat(0x3e7f98,.24,.46),sideMat=mat(0x8aabbc,.12,.62);
 for(const [x,z,radius] of [[-.54,-.95,.29],[1.63,.95,.31],[1.48,-.76,.26],[-1.67,-.43,.23]]){cyl(fib,radius,radius,2.12,x,1.06,z,sideMat,36)}
 const central=cyl(fib,.43,.43,2.32,.02,1.16,.0,mainMat,48);
 for(let k=0;k<16;k++){const a=k*Math.PI/8;let edge=cyl(fib,.009,.009,2.28,.02+.432*Math.cos(a),1.16,.432*Math.sin(a),mat(0x7299a7,.12,.79),8);edge.material.transparent=true;edge.material.opacity=.55}
 // Visible fiber cross-section edges and decorative axial striation; no filter geometry is claimed.
 const rimMat=mat(0x456f81,.18,.6);for(const y of [.025,2.30])cyl(fib,.445,.445,.025,.02,y,0,rimMat,48);
 for(const z of [-1.28,.68,1.36])stream.add(new THREE.ArrowHelper(new THREE.Vector3(1,0,0),new THREE.Vector3(-2.45,.22,z),1.26,0x3c8c9f,.20,.09));
 // Thin conceptual streamlines bypass the selected fiber; colored path is a single example only.
 for(const dz of [-1,1])for(let y of [.64,1.04,1.62]){let pts=[[-2.45,y,dz*.49],[-1.12,y,dz*.52],[-.42,y,dz*.72],[.36,y,dz*.75],[1.12,y,dz*.55],[2.42,y,dz*.49]].map(q=>new THREE.Vector3(...q));let curve=new THREE.CatmullRomCurve3(pts);stream.add(new THREE.Mesh(new THREE.TubeGeometry(curve,36,.011,6,false),new THREE.MeshBasicMaterial({color:0x579aab,transparent:true,opacity:.34})))}
 sign(base,-1.75,.16,1.42,'FLOW','QUALITATIVE',.88);sign(base,.10,.16,1.42,'FIBRE','SELECTED',.88);
 const trajectories={
  intercept:[[-2.35,1.30,.62],[-1.75,1.29,.64],[-1.14,1.28,.63],[-.61,1.27,.54],[-.10,1.26,.48]],
  impaction:[[-2.35,1.30,.04],[-1.60,1.30,.04],[-1.10,1.30,.04],[-.54,1.30,.04]],
  diffusion:[[-2.30,1.38,-.72],[-1.98,1.10,-.49],[-1.75,1.41,-.68],[-1.35,1.08,-.36],[-1.16,1.30,-.55],[-.85,1.15,-.24],[-.75,1.31,.20],[-.43,1.21,.19]]
 };
 const colors={intercept:0xda912e,impaction:0xb65c49,diffusion:0x3e79b4};
 const paths={};for(const [key,pts] of Object.entries(trajectories)){const curve=new THREE.CatmullRomCurve3(pts.map(t=>new THREE.Vector3(...t)),false,'centripetal');paths[key]=curve;}
 let mode='intercept',paused=reduced,elapsed=0,track=null;
 const particle=new THREE.Mesh(new THREE.SphereGeometry(.10,24,18),mat(colors.intercept,.12,.33));base.add(particle);const contact=new THREE.Mesh(new THREE.TorusGeometry(.20,.018,8,48),new THREE.MeshBasicMaterial({color:colors.intercept,transparent:true,opacity:.92,depthTest:false}));base.add(contact);
 function select(k){if(!paths[k])return;mode=k;elapsed=paused?1:0;if(track){base.remove(track);track.geometry.dispose();track.material.dispose()}track=new THREE.Mesh(new THREE.TubeGeometry(paths[k],40,.018,8,false),new THREE.MeshBasicMaterial({color:colors[k]}));base.add(track);particle.material.color.set(colors[k]);particle.scale.setScalar(k==='diffusion'?.44:k==='impaction'?1.18:.88);contact.material.color.set(colors[k]);contact.position.copy(paths[k].getPoint(1));contact.rotation.y=.32;particle.position.copy(paths[k].getPoint(paused?1:0));v.mark()}
 v.start(dt=>{if(paused)return false;elapsed=(elapsed+dt*.42)%1.15;particle.position.copy(paths[mode].getPoint(Math.min(elapsed,1)));contact.visible=elapsed>=.86;return true});select(mode);
 return {select,zoom:v.zoom,reset(){v.reset();select(mode)},pause(p){paused=!!p;contact.visible=true;v.mark()},get state(){return {mode,paused,...v.state()}},destroy:v.destroy};
}

// Optical particle counter, qualitative cutaway: beam / scattered light / detector.
// Signal pulse and particle trajectories are illustrative, not calibrated measurements.
export function createOpticalCounter(root,{reduced=false}={}){
 const v=inspectionScene(root,{cameraAt:[3.8,3.15,5.5],target:[0,1.12,0],minDistance:3,maxDistance:12,background:0xd8e8ef}),{s}=v;
 const base=group(s),boxM=mat(0xe6f1f6,.18,.38),metal=mat(0x91acbe,.45,.32),dark=mat(0x385b73,.2,.45),glass=mat(0xb5dce7,.03,.25,{transparent:true,opacity:.21,depthWrite:false,side:THREE.DoubleSide}),blue=mat(0x3888a3,.16,.45),orange=mat(0xb38043,.4,.28);
 round(base,5.75,.13,3.35,0,-.09,0,metal,.065);
 // Sample flow chamber with transparent tube wall and cutaway.
 round(base,3.82,.18,.91,0,.85,0,boxM,.04);round(base,.48,.78,.88,-2.05,1.23,0,dark,.04);round(base,.48,.78,.88,2.05,1.23,0,dark,.04);
 for(const x of [-2.42,2.42]){const pipe=cyl(base,.27,.27,.35,x,1.27,0,metal,48);pipe.rotation.z=Math.PI/2;const flange=cyl(base,.37,.37,.06,x+(x>0?-.14:.14),1.27,0,blue,48);flange.rotation.z=Math.PI/2}
 // Transparent sample conduit outlined by metal support flanges.
 const conduit=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,3.6,48,1,true),glass);conduit.rotation.z=Math.PI/2;conduit.position.set(0,1.28,0);base.add(conduit);
 for(let x of [-1.75,1.75]){let ring=new THREE.Mesh(new THREE.TorusGeometry(.34,.04,12,48),metal);ring.rotation.y=Math.PI/2;ring.position.set(x,1.28,0);base.add(ring)}
 cube(base,3.7,.70,.035,0,1.28,-.43,glass);cube(base,3.70,.035,.85,0,1.65,0,glass);
 for(const x of [-1.87,1.74]){cube(base,.035,.66,.86,x,1.28,0,glass)}
 // laser assembly (front) and detector assembly (above and side), no actual optical instrument geometry.
 round(base,.92,.55,.70,0,1.28,1.25,dark,.05);round(base,.53,.39,.15,0,1.28,.84,blue,.035);const lens=cyl(base,.17,.17,.065,0,1.28,.73,orange,36);lens.rotation.x=Math.PI/2;
 for(let z of [.76,.84,.95]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.195,.024,12,40),metal);ring.position.set(0,1.28,z);base.add(ring)}
 for(let x of [-.35,.35]){cube(base,.042,.23,.022,x,1.30,1.61,metal);cube(base,.042,.23,.022,x,1.30,1.57,metal)}
 sign(base,-1.95,.46,1.11,'01 INLET','SAMPLE FLOW',.86);sign(base,0,.46,1.49,'02 LASER','ILLUMINATION',1.03);
 round(base,.79,.50,.62,0,2.03,0,dark,.05);round(base,.50,.08,.43,0,1.74,0,orange,.04);
 const sensor=cyl(base,.15,.15,.075,0,1.68,0,metal,32);
 sign(base,0,2.39,.35,'03 DETECTOR','SCATTERED LIGHT',1.13);
 const wireCurve=new THREE.CatmullRomCurve3([[.36,2.05,.2],[.75,2.12,.2],[1.10,1.92,.33],[1.44,1.63,.62]].map(q=>new THREE.Vector3(...q)));base.add(new THREE.Mesh(new THREE.TubeGeometry(wireCurve,24,.026,8,false),dark));
 const beamMat=new THREE.MeshBasicMaterial({color:0xf0a22a,transparent:true,opacity:.88});const beam=cyl(base,.028,.028,1.42,0,1.28,.0,beamMat,8);beam.rotation.x=Math.PI/2;
 const scatter=group(base);for(let i=-2;i<=2;i++){const a=new THREE.Vector3(0,1.28,0),b=new THREE.Vector3(i*.075,1.78,(i%2)*.09);let curve=new THREE.LineCurve3(a,b);let g=new THREE.TubeGeometry(curve,6,.014,6,false);scatter.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xe6b43a,transparent:true,opacity:.85})))}
 const sample=group(base);for(let i=0;i<10;i++){let dot=new THREE.Mesh(new THREE.SphereGeometry(.064+(i%3)*.019,10,8),mat(i%2?0x589eac:0x397494,.08,.55));dot.position.set(-2.0+i*.47,1.28+(i%3-.9)*.09,((i*7)%5-2)*.10);sample.add(dot)}
 const tracer=new THREE.Mesh(new THREE.SphereGeometry(.11,20,16),mat(0xb66e3c,.1,.4));base.add(tracer);
 const arrow=new THREE.ArrowHelper(new THREE.Vector3(1,0,0),new THREE.Vector3(-2.62,1.28,0),1.24,0x277e9a,.2,.10);s.add(arrow); // inlet flow
 let step=0,paused=reduced,elapsed=0;
 function select(n){step=Math.max(0,Math.min(2,n));beam.visible=step>=1;scatter.visible=step>=1;tracer.position.set(step>=1?0:-1.53,1.28,0);v.mark()}
 v.start(dt=>{if(paused)return false;elapsed+=dt;const phase=(elapsed*.34)%1;
 tracer.position.x=step===0?-1.85+phase*3.7:-.48+phase*.96;
 for(let i=0;i<sample.children.length;i++)sample.children[i].position.x=-1.94+((i*.47+elapsed*.31)%3.88);
 scatter.visible=step>=1&&Math.abs(tracer.position.x)<.19;return true});select(0);
 return {stage:select,zoom:v.zoom,reset(){elapsed=0;v.reset();select(step)},pause(p){paused=!!p;if(p){tracer.position.x=step?0:-1.53;scatter.visible=step>=1}v.mark()},get state(){return {step,paused,...v.state()}},destroy:v.destroy};
}

// Operational state definitions shown in one unchanged room geometry.
// Not a representation of any certified room or universal operating sequence.
export function createRoomStates(root,{reduced=false}={}){
 const v=inspectionScene(root,{cameraAt:[4.7,3.85,5.2],target:[0,1.1,0],minDistance:3.4,maxDistance:13,background:0xd4e7ef}),{s}=v;
 const base=group(s),room=group(base),tools=group(base),staff=group(base);
 const shell=mat(0xc6dce4,.12,.5),glass=mat(0x75b8c6,.04,.2,{transparent:true,opacity:.35,depthWrite:false}),metal=mat(0x789eaf,.32,.38),blue=mat(0x3d86a7,.21,.35);
 round(base,5.15,.14,3.75,0,-.12,0,metal,.06);cube(base,5.0,.08,3.6,0,-.03,0,shell);
 for(let x=-2.45;x<=2.45;x+=.38)cube(base,.014,.01,3.55,x,.019,0,metal);for(let z=-1.75;z<=1.75;z+=.38)cube(base,4.95,.012,.014,0,.02,z,metal);
 cube(room,5.0,2.55,.10,0,1.28,-1.77,shell);cube(room,.10,1.65,3.55,-2.48,.825,0,glass);cube(room,.10,.65,3.55,2.48,.325,0,shell);
 // Cutaway plenum frame indicates installed basic room infrastructure.
 round(room,5.0,.13,.28,0,2.58,-1.69,metal,.025);
 for(let x=-1.9;x<2.2;x+=.92){round(room,.78,.16,1.02,x,2.58,-.97,blue,.04);for(let z=-1.36;z<=-.55;z+=.15)cube(room,.60,.024,.045,x,2.49,z,metal)}
 // Installed tools appear at-rest and operational. Reuse detailed educational equipment geometry
 // at consistent smaller scale, rather than featureless rectangular blocks.
 const wet=equipment(tools,-1.60,-.69,'wet','WET',0);wet.scale.setScalar(.41);
 const vac=equipment(tools,.0,-.69,'vac','VACUUM',0);vac.scale.setScalar(.68);
 const met=equipment(tools,1.56,-.69,'scope','METROLOGY',0);met.scale.setScalar(.60);
 const people=[person(staff,-1.40,.57,Math.PI*.95,.82),person(staff,1.4,.75,Math.PI*.9,.82)];
 let step=0,paused=reduced,elapsed=0;
 function select(n){step=Math.max(0,Math.min(2,n));tools.visible=step>=1;staff.visible=step===2;v.mark()}
 v.start(dt=>{if(paused||step!==2)return false;elapsed+=dt;for(let i=0;i<people.length;i++){people[i].rotation.y=Math.PI*.92+Math.sin(elapsed*.8+i)*.08}return true});select(0);
 return {stage:select,zoom:v.zoom,pause(p){paused=!!p;v.mark()},reset(){v.reset();select(step)},get state(){return {step,paused,equipmentVisible:tools.visible,staffVisible:staff.visible,...v.state()}},destroy:v.destroy};
}

// Qualitative pressure cascade and controlled boundary states.
// Arrows indicate direction if an open leakage/transfer path exists; not pressure/flow measurement.
export function createPressureZones(root,{reduced=false}={}){
 const v=inspectionScene(root,{cameraAt:[3.5,3.65,6.6],target:[0,1.05,0],minDistance:3.3,maxDistance:13.5,background:0xd2e8ec}),{s}=v;
 const base=group(s),doors=group(base),air=group(base);
 const floor=[mat(0x9bb4ca,.08,.61),mat(0x75bca7,.08,.57),mat(0x64a6d1,.08,.58)],frame=mat(0x527f99,.37,.38),wall=mat(0xbcd6e0,.12,.52),glass=mat(0x77b7ca,.03,.25,{transparent:true,opacity:.36,depthWrite:false,side:THREE.DoubleSide});
 round(base,6.24,.13,2.67,0,-.11,0,frame,.045);
 for(let i=0;i<3;i++){const x=-2+i*2;cube(base,1.96,.08,2.53,x,-.005,0,floor[i]);cube(base,1.98,2.25,.10,x,1.13,-1.26,wall);sign(base,x,1.91,-1.18,['P1','P2','P3'][i],['CORRIDOR','AIRLOCK','CLEANROOM'][i],1.55,0,['#66869b','#297f75','#226c9b'][i]);
 sign(base,x,.27,1.28,['P1','P2','P3'][i],['CORRIDOR','AIRLOCK','CLEANROOM'][i],1.1,0,['#66869b','#297f75','#226c9b'][i]);}
 // Each wall includes a single glazed transition panel, front cutaway.
 let leaves=[];for(const x of [-1,1]){cube(base,.11,2.24,1.26,x,1.12,-.66,wall);cube(base,.11,2.24,.34,x,1.12,1.04,wall);cube(base,.14,.17,1.05,x,2.17,.43,frame);const panel=cube(doors,.085,1.97,1.02,x,1.05,.45,glass);cube(base,.13,2.1,.075,x,1.07,-.12,frame);leaves.push(panel)}
 const arrowGroups=[];for(const x of [-1,1]){const g=group(air);for(let y of [.50,.94,1.38])g.add(new THREE.ArrowHelper(new THREE.Vector3(-1,0,0),new THREE.Vector3(x+.68,y,.42),1.35,0x198b8f,.16,.08));arrowGroups.push(g)}
 let step=0,paused=reduced,elapsed=0;
 function select(n){step=Math.max(0,Math.min(2,n)); // Disturbed boundary: remove directional arrow claims.
 for(let i=0;i<2;i++){leaves[i].position.z=(step===1&&i===0)||(step===2)?.98:.45;arrowGroups[i].visible=step!==2;arrowGroups[i].children.forEach(a=>a.setLength(step===0?.64:1.24,.15,.08))}
 v.mark()}
 v.start(dt=>{if(paused||step===2)return false;elapsed+=dt;for(const g of arrowGroups)g.children.forEach((a,i)=>{const factor=.9+.10*Math.sin(elapsed*2+i);a.scale.set(factor,factor,factor)});return true});select(0);
 return {stage:select,zoom:v.zoom,pause(p){paused=!!p;v.mark()},reset(){v.reset();select(step)},get state(){return {step,paused,doorPositions:leaves.map(q=>q.position.z),directionClaim:step!==2,...v.state()}},destroy:v.destroy};
}
