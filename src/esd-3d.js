// Conceptual electrostatic discharge interaction. This is not an electric-field
// solver, a physical test procedure, a device breakdown model, or measured data.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const c=(id,label,active=false,tip='')=>'<button type="button" class="pill micro-button '+(active?'active':'')+'" data-esd3d="'+id+'" aria-pressed="'+active+'" aria-label="'+(tip||label)+'" title="'+(tip||label)+'">'+label+'</button>';
export function esd3DLab(host,{reduced=false,onFallback}={}){
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'});}
 catch(e){if(onFallback)return onFallback();host.textContent='نمای سه‌بعدی در این دستگاه در دسترس نیست؛ توضیح اثر تخلیهٔ بار در متن اسلاید آمده است.';return()=>{};}
 host.classList.add('micro-lab','esd3d-lab');
 host.innerHTML='<div class="micro-head"><div><strong>تخلیهٔ بار و کنترل الکترواستاتیک</strong><small dir=ltr>CHARGE TRANSFER · qualitative model</small></div><span class="micro-tag">سه‌بعدی مفهومی</span></div><div class="micro-stage"><div class="micro-canvas"></div><div class="micro-label"></div><div class="micro-view-controls" dir=ltr>'+c('closer','+',false,'بزرگ‌نمایی')+c('farther','−',false,'کوچک‌نمایی')+c('reset','↻',false,'بازنشانی دوربین')+'</div><div class="micro-layer-legend"><span><i style="background:#db743b"></i>بار یا مسیر انتقال نمادین</span><span><i style="background:#1b8096"></i>سطح رسانای ابزار</span><span><i style="background:#8c73bf"></i>افزارهٔ حساس</span></div></div><div class="micro-controls"><div class="micro-mode-row">'+c('charged','انباشته‌شدن بار',true)+c('control','کنترل بار')+c('pulse','نمایش رویداد')+'</div><div class="micro-option-row">'+c('oblique','نمای سه‌بعدی',true)+c('top','نمای بالا')+'</div></div><div class="micro-explanation" aria-live="polite"></div>';
 const pane=host.querySelector('.micro-canvas'),label=host.querySelector('.micro-label'),explain=host.querySelector('.micro-explanation');
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xe5eef4);
 const camera=new THREE.PerspectiveCamera(40,1,.1,100);
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.45));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.87;renderer.outputColorSpace=THREE.SRGBColorSpace;pane.appendChild(renderer.domElement);renderer.domElement.style.touchAction='none';renderer.domElement.setAttribute('aria-label','مدل مفهومی بار و افزارهٔ حساس');
 const ctrl=new OrbitControls(camera,renderer.domElement);ctrl.enablePan=false;ctrl.enableDamping=true;ctrl.dampingFactor=.08;ctrl.minDistance=5.7;ctrl.maxDistance=16;ctrl.minPolarAngle=.03;ctrl.maxPolarAngle=Math.PI*.485;ctrl.rotateSpeed=.6;
 const env=new RoomEnvironment(renderer),pm=new THREE.PMREMGenerator(renderer),map=pm.fromScene(env,.1);scene.environment=map.texture;env.dispose();pm.dispose();
 scene.add(new THREE.HemisphereLight(0xfcfdff,0x8cacc0,1.5));let a=new THREE.DirectionalLight(0xfff6e5,2.25);a.position.set(-4,7,5);scene.add(a);let rim=new THREE.DirectionalLight(0x9ad8ff,1.1);rim.position.set(4,6,-5);scene.add(rim);
 const group=new THREE.Group();scene.add(group);const mat=(color,metal=.1,rough=.35,extra={})=>new THREE.MeshStandardMaterial({color,metalness:metal,roughness:rough,...extra});
 const mats={base:mat(0x577d9e,.25,.42),board:mat(0x216d87,.18,.42),chip:mat(0x42316d,.25,.28),chipTop:mat(0x7861b0,.25,.3),pin:mat(0xdca12b,.72,.3),conductor:mat(0x3797a9,.57,.3),cap:mat(0xb7d7de,.2,.3),charge:mat(0xcd602d,.15,.4),arc:mat(0xffac3b,.05,.22,{emissive:0xff8111,emissiveIntensity:.9}),ground:mat(0x148b73,.2,.38)};
 const meshes=[];
 function box(w,h,d,x,y,z,m,r=.03,g=group){let o=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/4,h/4,d/4)),m);o.position.set(x,y,z);g.add(o);meshes.push(o);return o}
 function sphere(r,x,y,z,m,g=group){let o=new THREE.Mesh(new THREE.SphereGeometry(r,18,12),m);o.position.set(x,y,z);g.add(o);meshes.push(o);return o}
 function tube(pts,r,m,g=group){let o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),Math.max(14,(pts.length-1)*5),r,9,false),m);g.add(o);meshes.push(o);return o}
 function badge(txt,color,x,y,z,g=group){
   const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
   const ctx=canvas.getContext('2d');ctx.clearRect(0,0,128,128);ctx.fillStyle='#fffdf7';ctx.strokeStyle=color;ctx.lineWidth=5;ctx.beginPath();ctx.arc(64,64,50,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=color;ctx.font='bold 75px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,64,69);
   const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false});const o=new THREE.Sprite(m);o.position.set(x,y,z);o.scale.set(.39,.39,1);o.renderOrder=9;g.add(o);meshes.push(o);return o;
 }
 box(6.0,.35,4.1,0,-.16,0,mats.base,.08);
 box(5.82,.12,3.93,0,.065,0,mats.board,.06);
 // Gold tracks and package: purely illustrative electrical connections.
 for(let j=0;j<6;j++){const z=-1.4+j*.52;box(.9,.06,.12,1.84,.145,z,mats.pin,.012);box(.55,.08,.16,.52,.17,z,mats.pin,.012)}
 box(2.22,.47,2.30,1.1,.40,0,mats.chip,.08);box(2.08,.055,2.15,1.1,.67,0,mats.chipTop,.04);
 for(let i=0;i<7;i++){let z=-.86+i*.285;box(.42,.10,.09,-.17,.32,z,mats.pin,.012);box(.42,.1,.09,2.38,.32,z,mats.pin,.012);}
 // Symbolic insulated body/conductive tool; no specific equipment or method.
 box(1.83,.53,1.55,-1.82,.43,0,mats.cap,.12);
 box(1.64,.34,1.42,-1.82,.83,0,mats.conductor,.08);
 box(.68,.24,.38,-.88,.85,0,mats.conductor,.055);
 sphere(.14,-.54,.85,0,mats.conductor);
 const charged=new THREE.Group();group.add(charged);
 const plusPositions=[[-2.45,1.35,-.59],[-1.78,1.44,-.58],[-1.08,1.34,-.46],[-2.26,1.23,.56],[-1.56,1.43,.62],[-.78,1.32,.25]];
 plusPositions.forEach(p=>badge('+','#b6552a',...p,charged));
 const neg=badge('−','#446e8e',1.5,1.09,0,charged);
 // Stylized transient arc (not field lines, path or waveform measurement).
 const arcGroup=new THREE.Group();charged.add(arcGroup);
 const pts=[[-.44,.88,0],[-.26,1.02,.06],[-.18,.74,-.04],[.03,.92,0],[.12,.64,.04],[.35,.64,0]];
 const arc=tube(pts,.055,mats.arc,arcGroup);
 const secondary=tube(pts.map((p,i)=>[p[0],p[1]+.045*Math.sin(i),p[2]+.04]),.022,mats.charge,arcGroup);
 const sparks=[];for(let i=0;i<8;i++){let q=sphere(.038,-.2,.88,0,mats.arc,arcGroup);sparks.push(q)}
 const control=new THREE.Group();group.add(control);
 // Lower-potential/common reference is schematic, not a ground wiring instruction.
 tube([[-2.2,.52,.65],[-2.2,.16,1.4],[-1.3,.16,1.68],[-.38,.16,1.68]],.04,mats.ground,control);
 box(.09,.024,.58,-.39,.20,1.68,mats.ground,.008,control);box(.07,.024,.40,-.25,.20,1.68,mats.ground,.008,control);box(.06,.024,.25,-.13,.20,1.68,mats.ground,.008,control);
 const check=badge('✓','#148b73',-1.5,1.48,.2,control);
 let mode='charged',view='oblique',raf=0,disposed=false,playing=false,start=0,eventShown=true;
 function setView(v){view=v;ctrl.target.set(.08,v==='top'?.35:-.35,0);if(v==='top')camera.position.set(0,9.8,.001);else camera.position.set(4.52,5.39,5.74);ctrl.update();refresh()}
 function zoom(k){const z=camera.position.clone().sub(ctrl.target),d=z.length();camera.position.copy(ctrl.target).add(z.multiplyScalar(THREE.MathUtils.clamp(d*k,ctrl.minDistance,ctrl.maxDistance)/d));ctrl.update()}
 let dirty=true;const sync=()=>{host.dataset.esd3dState=JSON.stringify({mode,view,distance:+camera.position.distanceTo(ctrl.target).toFixed(3),arc:arcGroup.visible,paused:!playing});dirty=true};
 function refresh(){
  charged.visible=mode==='charged';control.visible=mode==='control';arcGroup.visible=mode==='charged'&&eventShown;
  const t=mode==='charged'?'اختلاف پتانسیل و مسیر تخلیهٔ نمادین':'کنترل بار روی جسم رسانا';
  label.innerHTML='<span class="micro-state-dot" style="background:'+(mode==='charged'?'#b6552a':'#148b73')+'"></span><div><strong>'+t+'</strong><small dir=ltr>'+(mode==='charged'?'POTENTIAL DIFFERENCE':'CONTROLLED CHARGE')+'</small></div>';
  explain.textContent=mode==='charged'?'انتقال ناگهانی بار می‌تواند به افزارهٔ حساس تنش وارد کند. نشانه‌های بار و جرقه صرفاً نمادند؛ شدت و مسیر واقعی محاسبه نشده است.':'در مثال رسانا، هم‌پتانسیل‌سازیِ تأییدشده می‌تواند خطر تجمع بار را کاهش دهد. کنترل نارسانا و ایمنی تجهیزات تابع برنامهٔ واقعی مرکز است.';
  host.querySelectorAll('[data-esd3d]').forEach(el=>{let active=el.dataset.esd3d===mode||el.dataset.esd3d===view;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active))});sync()
 }
 const onClick=e=>{const b=e.target.closest('[data-esd3d]');if(!b)return;let v=b.dataset.esd3d;
  if(v==='charged'||v==='control'){mode=v;eventShown=v==='charged';playing=false;refresh();}
  else if(v==='closer')zoom(.79);else if(v==='farther')zoom(1.26582);else if(v==='reset')setView(view);else if(v==='top'||v==='oblique')setView(v);
  else if(v==='pulse'){const was=mode==='charged'&&eventShown;mode='charged';const motionOff=window.fabReduceMotion?.()??reduced;eventShown=motionOff?!was:true;refresh();if(!motionOff){playing=true;start=performance.now()}}
 sync();
 };
 host.addEventListener('click',onClick);
 host._motionController={get state(){return {paused:!playing,mode,view}},pause(v){if(v&&playing){playing=false;arcGroup.visible=eventShown;sync()}}};
 function resize(){let w=pane.clientWidth,h=pane.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();const b=pane.getBoundingClientRect();renderer.setSize(Math.max(1,Math.round(b.width)),Math.max(1,Math.round(b.height)),false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';dirty=true}
 const ro=new ResizeObserver(resize);ro.observe(pane);setView('oblique');refresh();resize();
 function frame(t){if(disposed)return;raf=requestAnimationFrame(frame);if(ctrl.update())dirty=true;
  if(playing){let u=Math.max(0,Math.min(1,(t-start)/1500));dirty=true;arcGroup.visible=u>.18&&u<.86;for(let j=0;j<sparks.length;j++){let f=Math.min(1,(u*1.6+j*.11)%1);sparks[j].position.set(-.44+f*.78,.9+.10*Math.sin(f*Math.PI*4)+j*.01,.07*Math.sin(j));sparks[j].scale.setScalar(1+.7*Math.sin(f*Math.PI));}if(u>=1){playing=false;arcGroup.visible=true}}
  else if(dirty)for(let j=0;j<sparks.length;j++){let f=(j+1)/9;sparks[j].position.set(-.44+f*.78,.88+.12*Math.sin(f*Math.PI*3),.05*Math.sin(j));}
  if(dirty){renderer.render(scene,camera);sync();dirty=false;}}
 raf=requestAnimationFrame(frame);
 return()=>{disposed=true;host._motionController=null;cancelAnimationFrame(raf);ro.disconnect();ctrl.dispose();host.removeEventListener('click',onClick);meshes.forEach(o=>{o.geometry?.dispose();if(o.isSprite){o.material.map?.dispose();o.material.dispose()}});Object.values(mats).forEach(m=>m.dispose());map.dispose();renderer.dispose();renderer.forceContextLoss();host.classList.remove('micro-lab','esd3d-lab');}
}
