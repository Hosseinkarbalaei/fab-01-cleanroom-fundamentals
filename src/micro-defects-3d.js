// Original conceptual wafer micro-topology explorer. No actual process dimensions, optical solution,
// product data, or production recipe are implied.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const STATES={
 short:{title:'اتصال کوتاه',en:'Short circuit',detail:'آلودگی رسانا می‌تواند میان دو مسیرِ جدا پل ناخواسته بسازد. جنس و محل ذره تعیین‌کننده‌اند.',tag:'پل رسانای ناخواسته',color:'#a94725'},
 open:{title:'قطع مسیر',en:'Open circuit',detail:'جداشدن یا تشکیل‌نشدن بخشی از یک مسیر رسانا، اتصال آن را قطع می‌کند. این نمای آموزشی، یک گسست را نشان می‌دهد.',tag:'گسست در مسیر رسانا',color:'#a94725'},
 shadow:{title:'نقص انتقال الگو',en:'Pattern transfer defect',detail:'یک آلودگی می‌تواند انتقال تصویر روی مادهٔ حساس را مختل کند. نمایش نور، مانع و ناحیهٔ تحت تأثیر، صرفاً شماتیک است.',tag:'ناحیهٔ تحت تأثیر الگو',color:'#65549d'}
};
const h=(v)=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const ctrl=(id,label,on=false,title='')=>'<button type="button" class="pill micro-button '+(on?'active':'')+'" data-micro="'+id+'" aria-pressed="'+on+'" aria-label="'+(title||label)+'" title="'+(title||label)+'">'+label+'</button>';
const MAT={
 substrate:[0x55759e,.25,.44], oxide:[0x2d99a9,.12,.42], passiv:[0x99c9c3,.08,.44],
 metal:[0xdb9418,.53,.29], defect:[0xb63716,.30,.38], purple:[0x6c3bba,.22,.32]
};
export function microDefects3D(host,{reduced=false,onFallback}={}){
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});}
 catch(e){if(onFallback)return onFallback();host.innerHTML='<p>نمای سه‌بعدی در این دستگاه در دسترس نیست؛ سه نقص ممکن در متن اسلاید توضیح داده شده‌اند.</p>';return()=>{}}
 host.classList.add('micro-lab');
 host.innerHTML='<div class="micro-head"><div><strong>آزمایشگاه ریزساخت</strong><small dir="ltr">MICRO DEFECT EXPLORER · concept model</small></div><span class="micro-tag">مدل سه‌بعدی آموزشی</span></div><div class="micro-stage"><div class="micro-canvas"></div><div class="micro-label" aria-live="polite"></div><div class="micro-view-controls" dir="ltr">'+ctrl('closer','+','','بزرگ‌نمایی')+ctrl('farther','−','','کوچک‌نمایی')+ctrl('reset','↻','','بازنشانی دوربین')+'</div><div class="micro-layer-legend"><span><i style="background:#8596b9"></i>زیرلایه</span><span><i style="background:#8bc8d0"></i>لایهٔ عایق</span><span><i style="background:#e7ad48"></i>مسیر رسانا / الگوی هدف</span></div></div><div class="micro-controls"><div class="micro-mode-row" role="group" aria-label="نوع نقص">'+Object.entries(STATES).map(([id,s])=>ctrl(id,s.title,id==='short')).join('')+'</div><div class="micro-option-row" role="group" aria-label="حالت و نما">'+ctrl('reference','الگوی مرجع')+ctrl('oblique','نمای سه‌بعدی',true)+ctrl('top','نمای بالا')+ctrl('replay','پخش پدیدارشدن نقص')+'</div></div><div class="micro-explanation" aria-live="polite"></div>';
 const pane=host.querySelector('.micro-canvas'),label=host.querySelector('.micro-label'),explanation=host.querySelector('.micro-explanation');
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xe5eff4);
 const camera=new THREE.PerspectiveCamera(39,1,.1,100);
 renderer.setPixelRatio(1);renderer.setClearColor(0xe5eff4);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;
 pane.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','مدل شماتیک سه‌بعدی مسیرهای رسانا');renderer.domElement.style.touchAction='none';
 const orbit=new OrbitControls(camera,renderer.domElement);orbit.enablePan=false;orbit.enableDamping=true;orbit.dampingFactor=.08;orbit.rotateSpeed=.62;orbit.zoomSpeed=.8;orbit.minDistance=4.9;orbit.maxDistance=17;orbit.minPolarAngle=.025;orbit.maxPolarAngle=Math.PI*.49;orbit.target.set(0,.07,0);
 const env=new RoomEnvironment(renderer), pmrem=new THREE.PMREMGenerator(renderer), envMap=pmrem.fromScene(env,.08);scene.environment=envMap.texture;env.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight(0xf8fbff,0x7497ab,1.65));
 const key=new THREE.DirectionalLight(0xfff4dd,2.1);key.position.set(-4,8,6);scene.add(key);
 const rim=new THREE.DirectionalLight(0xb3ddff,1.25);rim.position.set(5,4,-6);scene.add(rim);
 const model=new THREE.Group();scene.add(model);
 const materials={};for(const [n,[color,metalness,roughness]] of Object.entries(MAT)){materials[n]=new THREE.MeshStandardMaterial({color,metalness,roughness})}
 let mode='short',reference=false,view='oblique',defect=null,effect=null,animationStart=0,raf=0,disposed=false,dirty=true;
 const objects=[];
 const sync=()=>{host.dataset.microState=JSON.stringify({mode,reference,view,distance:+camera.position.distanceTo(orbit.target).toFixed(3),fov:camera.fov,paused:!animationStart});dirty=true};
 function rounded(w,height,d,x,y,z,material,r=.03){const g=new RoundedBoxGeometry(w,height,d,3,Math.min(r,w/4,height/4,d/4));const m=new THREE.Mesh(g,material);m.position.set(x,y,z);model.add(m);objects.push(m);return m;}
 function sphere(r,x,y,z,material){const g=new THREE.IcosahedronGeometry(r,2);const m=new THREE.Mesh(g,material);m.position.set(x,y,z);model.add(m);objects.push(m);return m;}
 function specialMaterial(params){const m=new THREE.MeshStandardMaterial(params);m.userData.microDisposable=true;return m;}
 function clear(){for(const o of objects.splice(0)){model.remove(o);o.geometry?.dispose();if(o.material?.userData?.microDisposable)o.material.dispose()}defect=effect=null;}
 function grid(){
   const mat=new THREE.LineBasicMaterial({color:0x91afbb,transparent:true,opacity:.26});mat.userData.microDisposable=true;
   const pts=[];for(let x=-3;x<=3;x+=.6)pts.push(x,.331,-2.1,x,.331,2.1);for(let z=-2.1;z<=2.11;z+=.6)pts.push(-3,.331,z,3,.331,z);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));const line=new THREE.LineSegments(g,mat);model.add(line);objects.push(line);
 }
 function lens(r,x,y,z,material){const g=new THREE.CylinderGeometry(r,r,.018,48);const o=new THREE.Mesh(g,material);o.position.set(x,y,z);model.add(o);objects.push(o);return o}
 function trace(x,z0=-1.75,z1=1.75){return rounded(.41,.15,z1-z0,x,.435,(z0+z1)/2,materials.metal,.035)}
 function build(){
  clear();
  rounded(6.25,.6,4.55,0,-.19,0,materials.substrate,.09);
  rounded(6.17,.15,4.47,0,.19,0,materials.oxide,.025);
  rounded(6.03,.072,4.32,0,.30,0,materials.passiv,.02);
  grid();
  for(let i=0;i<6;i++){const x=-2.2+i*.88;
   if(!reference&&mode==='open'&&i===2){trace(x,-1.75,-.28);trace(x,.28,1.75)}
   else if(!reference&&mode==='shadow'&&i===2){trace(x,-1.75,-.38);trace(x,.38,1.75)}else trace(x);
  }
  if(!reference){
   if(mode==='short'){
    const bridge=rounded(1.29,.18,.49,.02,.56,0,materials.defect,.075);
    defect=sphere(.245,.02,.65,0,materials.defect);defect.scale.set(1,.72,.85);
    effect=bridge; // gold paths remain visible underneath the distinct orange bridge.
   }else if(mode==='open'){
    const m=specialMaterial({color:0xc45f3b,transparent:true,opacity:.27,roughness:.8,depthWrite:false});
    effect=rounded(.52,.035,.56,-.44,.369,0,m,.012);
    defect=sphere(.19,-.44,.8,0,materials.defect);
    defect.scale.set(1,.8,.86);
   }else{
    // Schematic obstacle in an optical/mask transfer path; not a computed exposure field.
    const m=specialMaterial({color:0x9c81ee,transparent:true,opacity:.35,roughness:.78,depthWrite:false});
    rounded(5.3,.1,3.8,0,1.85,0,m,.025);
    const obs=sphere(.35,-.44,1.96,0,materials.purple);obs.scale.set(1,.63,.98);defect=obs;
    const shadow=specialMaterial({color:0x6242b2,transparent:true,opacity:.6,depthWrite:false});
    effect=lens(.489,-.44,.369,0,shadow);
    const beam=specialMaterial({color:0x9178e2,transparent:true,opacity:.65,depthWrite:false});
    for(let x of [-1.46,-.98,.1,.6])for(let z of [-.52,.52]){
      const ray=rounded(.06,1.16,.06,x,1.245,z,beam,.006);ray.rotation.z=0;
    }
   }
  }
  const s=STATES[mode];
  label.innerHTML='<span class="micro-state-dot" style="background:'+(reference?'#148374':s.color)+'"></span><div><strong>'+h(reference?'الگوی سالم مرجع':s.tag)+'</strong><small dir="ltr">'+h(reference?'REFERENCE PATTERN':s.en)+'</small></div>';
  explanation.textContent=reference?'در الگوی مرجع، هر شش مسیر مجزا و پیوسته‌اند. این هندسه در هر سه حالت یکسان است.':s.detail;
  host.querySelectorAll('[data-micro]').forEach(b=>{let id=b.dataset.micro;const active=id===mode||id===view||(id==='reference'&&reference);b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  animationStart=0;scene.updateMatrixWorld(true);sync();
 }
 function setView(v){view=v;orbit.target.set(0,.07,0);if(v==='top'){camera.position.set(0,9.6,.001)}else{camera.position.set(5.35,5.7,6.5)};orbit.update();build();}
 function zoom(factor){const d=camera.position.clone().sub(orbit.target),len=d.length();camera.position.copy(orbit.target).add(d.multiplyScalar(THREE.MathUtils.clamp(len*factor,orbit.minDistance,orbit.maxDistance)/len));orbit.update()}
 function resize(){const w=pane.clientWidth,he=pane.clientHeight;if(!w||!he)return;const b=pane.getBoundingClientRect();renderer.setSize(Math.max(1,Math.round(b.width)),Math.max(1,Math.round(b.height)),false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';camera.aspect=w/he;camera.updateProjectionMatrix();dirty=true}
 const ro=new ResizeObserver(resize);ro.observe(pane);setView('oblique');resize();
 const handlers=(e)=>{const b=e.target.closest('[data-micro]');if(!b)return;const key=b.dataset.micro;
 if(STATES[key]){mode=key;reference=false;build()}
 else if(key==='reference'){reference=!reference;build()}
 else if(key==='closer')zoom(.79);
 else if(key==='farther')zoom(1.26582);
 else if(key==='reset'){setView(view)}
 else if(key==='oblique'||key==='top'){setView(key)}
 else if(key==='replay'){if(reference){reference=false;build()}if(!(window.fabReduceMotion?.()??reduced)&&defect){animationStart=performance.now();defect.userData.finalY=defect.position.y;} }
 sync();
 };
 host.addEventListener('click',handlers);
 host._motionController={get state(){return {paused:!animationStart,mode,reference,view}},pause(v){if(v&&animationStart){animationStart=0;if(defect){defect.position.y=defect.userData.finalY;if(effect)effect.visible=true}sync()}}};
 function render(t){if(disposed)return;raf=requestAnimationFrame(render);if(orbit.update())dirty=true;
   if(animationStart&&defect){const p=Math.max(0,Math.min(1,(t-animationStart)/1050)),ease=1-Math.pow(1-p,3),base=defect.userData.finalY;defect.position.y=base+(1-ease)*.99;
      dirty=true;if(effect)effect.visible=p>.65;if(p===1){animationStart=0;effect&&(effect.visible=true)}}
   if(dirty){renderer.render(scene,camera);sync();dirty=false;}
 }
 raf=requestAnimationFrame(render);
 return()=>{disposed=true;host._motionController=null;cancelAnimationFrame(raf);ro.disconnect();host.removeEventListener('click',handlers);orbit.dispose();clear();for(const m of Object.values(materials))m.dispose();envMap.dispose();renderer.dispose();renderer.forceContextLoss();host.classList.remove('micro-lab');};
}
