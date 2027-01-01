// Original scientific illustrations; all diagrams are conceptual, not facility drawings.
import {assets} from './embedded.js';
import {fanAffinity} from './models.mjs';
import {createMiniEnvironment,createFiberMechanisms,createOpticalCounter,createRoomStates,createPressureZones} from './room.js';
import {filterLab} from './labs.js';
import {pressureLab} from './diagrams.js';
import {opticalStudio,statesStudio} from './studio-diagrams.js';
const svg=(s,title)=>'<svg class="atlas-lab-svg" role="img" aria-label="'+title+'" viewBox="0 0 1000 640" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="shellGrad" x1="0" x2=".7" y1="0" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#d7e7f3"/></linearGradient><pattern id="tinyGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 0h24v24" stroke="#89adc1" stroke-opacity=".25" fill="none"/></pattern><marker id="atlasArrow" markerWidth="6" markerHeight="6" refX="5.4" refY="3" orient="auto"><path d="M0 0L6 3 0 6Z" fill="#16877e"/></marker><marker id="atlasArrowGold" markerWidth="6" markerHeight="6" refX="5.4" refY="3" orient="auto"><path d="M0 0L6 3 0 6Z" fill="#a7662a"/></marker></defs>'+s+'</svg>';
const box=(x,y,w,h,col,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" fill="'+col+'" '+extra+'/>';
const t=(x,y,v,size=28,color='#1b4158',weight=600,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+v+'</text>';
const ln=(x,y,a,b,color='#16877e',w=4,extra='')=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+color+'" stroke-width="'+w+'" fill="none" '+extra+'/>';
const circle=(x,y,r,col,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" '+extra+'/>';
const btn=(id,label,on)=>'<button data-atlas="'+id+'" class="pill '+(on?'active':'')+'" aria-pressed="'+!!on+'">'+label+'</button>';
const arrow=(x,y,a,b)=>ln(x,y,a,b,'#16877e',4,'marker-end="url(#atlasArrow)"');
const frame=(inner,content)=>{inner.classList.add('advanced','atlas-new-lab');inner.innerHTML=content};
function miniEnvironmentSchematic(host){
 let mode=0;const render=()=>{
 let v=box(20,20,960,600,'#eef4f6','stroke="#b6cdd7" stroke-width="2"')+box(38,38,924,564,'url(#tinyGrid)')+t(500,64,'اتاق تمیز: محیط پیرامونی و محفظهٔ موضعی',30,'#214d68',700);
 // Local clean enclosure: top fan/filter, airflow through process space, return path.
 v+=box(54,94,610,465,'url(#shellGrad)','stroke="#4b7896" stroke-width="3"')+box(76,112,566,67,'#9bbfda')+t(359,155,'فن + فیلتر موضعی (FFU)',31,'#173d56',700);
 v+=box(90,185,536,300,'#effbfa','stroke="#8fbebd" stroke-width="2"')+box(100,490,516,43,'#b0c9d6')+t(359,519,'پایانه / ابزار فرایند',26,'#214d68',700);
 for(const x of [130,190,250,448,510,580]){v+=arrow(x,251,x,279);if(x<220||x>490)v+=ln(x,290,x,444,'#5ba7a6',2,'stroke-dasharray="7 8"')}
 v+=box(195,345,326,85,'#a2c1d1')+box(220,331,276,25,'#c8dde6')+box(274,309,164,27,'#cf9c4c')+t(355,297,'ویفر و سطح کار',23,'#86551d',700);
 v+=ln(115,452,115,204,'#577f9c',2,'stroke-dasharray="8 7"')+t(358,231,'جریان کنترل‌شده در حجم کوچک‌تر',23,'#28766f',700);
 // FOUP is a separate sealed carrier, not the same thing as a mini-environment.
 v+=box(700,184,246,282,'#d6e5ee','stroke="#527e99" stroke-width="2"')+box(723,213,198,209,'#eff7fa')+t(820,151,'FOUP / حامل ویفر',27,'#173d56',700);
 for(let y=242;y<=385;y+=21)v+=ln(747,y,897,y,'#7799b9',3);
 v+=box(mode===0?710:680,mode===0?233:233,18,164,'#396a91')+t(822,449,mode?'مرز انتقال کنترل می‌شود':'حامل بسته',22,'#315a70',700);
 if(mode){v+=ln(708,316,633,316,'#a7662a',5,'marker-end="url(#atlasArrowGold)" stroke-dasharray="8 5"');v+=t(808,525,'نمونهٔ انتقال از رابط کنترل‌شده',23,'#965a24',700)}
 else{v+=t(821,525,'حمل و نگهداری ویفر',23,'#1c7972',700)}
 v+=t(500,592,'شماتیک بدون مقیاس؛ مسیر جریان واقعی وابسته به طراحی و اندازه‌گیری است.',22,'#426775',400);
 frame(host,'<div class="adv-head">از محیط بزرگ به حفاظت موضعی نزدیک ویفر</div><div class="atlas-diagram">'+svg(v,'مقایسه محفظه موضعی و حامل ویفر')+'</div><div class="pills">'+btn(0,'حامل بسته',mode===0)+btn(1,'رابط انتقال',mode===1)+'</div><div class="lab-caption">'+(mode?'باز شدن یا اتصال حامل به ابزار از مسیر کنترل‌شده صورت می‌گیرد. جزئیات رابط و توالی به طراحی سازنده وابسته است.':'FOUP حامل ویفر است؛ mini-environment ناحیهٔ کنترل‌شدهٔ موضعی در ابزار یا خط انتقال است.')+'</div>');host.querySelectorAll('[data-atlas]').forEach(b=>b.onclick=()=>{mode=+b.dataset.atlas;render()})};render();return()=>{};
}
export function miniEnvironmentLab(host){
 let view=0,scene=null,dispose=()=>{},mode=0,paused=(window.fabReduceMotion?.()??matchMedia('(prefers-reduced-motion: reduce)').matches);
 host.classList.add('atlas-new-lab','advanced','mini-lab');host.innerHTML='<div class="mini-view-tabs"><b>محفظهٔ موضعی در برابر حامل ویفر</b><div class="pills"><button data-mini-view="0" class="pill active" aria-pressed="true">نمای سه‌بعدی</button><button data-mini-view="1" class="pill" aria-pressed="false">شماتیک برشی</button></div></div><div class="mini-content"></div>';
 const main=host.querySelector('.mini-content');
 function activate(n){dispose();scene=null;view=n;host.querySelectorAll('[data-mini-view]').forEach((b,i)=>{b.classList.toggle('active',i===n);b.setAttribute('aria-pressed',String(i===n))});
  if(n===1){dispose=miniEnvironmentSchematic(main);return}
  main.innerHTML='<div class="mini-model"><div class="mini-canvas"></div><div class="mini-key"><b>01</b> محفظه + FFU <b>02</b> FOUP جداگانه</div><div class="mini-tag">نمای مفهومی غیرمقیاسی</div></div><div class="mini-actions"><div class="pills"><button class="pill active" data-mini-stage="0" aria-pressed="true">حامل بسته</button><button class="pill" data-mini-stage="1" aria-pressed="false">رابط انتقال</button></div><div class="room-tools"><button class="camera-zoom" data-camera-delta="-1" aria-label="بزرگ‌نمایی دوربین">＋</button><button class="camera-zoom" data-camera-delta="1" aria-label="کوچک‌نمایی دوربین">−</button><button class="camera-zoom" data-mini-reset aria-label="بازنشانی">↺</button><button class="pill" data-mini-pause aria-pressed="'+paused+'">حرکت هوا</button></div></div><div class="lab-caption" id="mini-caption">محفظهٔ پالایش موضعی و ظرف جداگانهٔ حمل ویفر؛ این چیدمان سازنده یا ترتیب عملیات واقعی نیست.</div>';
  try{scene=createMiniEnvironment(main.querySelector('.mini-canvas'),{reduced:paused});mode=0;dispose=()=>{scene?.destroy();scene=null};
   main.onclick=e=>{const b=e.target.closest('button');if(!b||!scene)return;
    if(b.hasAttribute('data-mini-stage')){mode=+b.dataset.miniStage;scene.stage(mode);main.querySelectorAll('[data-mini-stage]').forEach((x,i)=>{x.classList.toggle('active',i===mode);x.setAttribute('aria-pressed',String(i===mode))});main.querySelector('#mini-caption').textContent=mode?'رابط انتقال مفهومی دیده می‌شود؛ توالی واقعی وابسته به طراحی و رویهٔ ابزار است.':'محفظهٔ پالایش موضعی و ظرف جداگانهٔ حمل ویفر؛ چیدمان واقعی به سازنده وابسته است.'}
    else if(b.hasAttribute('data-camera-delta'))scene.zoom(+b.dataset.cameraDelta);
    else if(b.hasAttribute('data-mini-reset')){scene.reset();main.querySelector('[data-mini-stage="0"]').click()}
    else if(b.hasAttribute('data-mini-pause')){paused=!paused;scene.pause(paused);b.setAttribute('aria-pressed',String(paused));b.textContent=paused?'ادامه حرکت':'توقف حرکت';}
   }
  }catch{activate(1)}
 }
 host.querySelectorAll('[data-mini-view]').forEach(b=>b.onclick=()=>activate(+b.dataset.miniView));
 host._atlasRenderer={get state(){return scene?.state||{view}},pause(v){scene?.pause(v)}};activate(0);
 return()=>{dispose();host._atlasRenderer=null;main.onclick=null};
}
export function fanEnergyLab(host){let speed=80;
 const draw=()=>{
 let v=box(20,20,960,600,'#fafdfe','stroke="#afcad8" stroke-width="2"')+t(500,60,'توان نسبی فن در مدل قانون تشابه',32,'#214d68',700);
 const X=96,Y=103,W=572,H=430,xx=x=>X+x*W,yy=x=>Y+H*(1-x);
 for(let q=0;q<=4;q++){const val=q/4,x=xx(val),y=yy(val);v+=ln(X,y,X+W,y,'#d4e3e7',1.4,'stroke-dasharray="5 6"')+ln(x,Y,x,Y+H,'#d4e3e7',1.4,'stroke-dasharray="5 6"')+t(x,Y+H+31,Math.round(val*100)+'%',20,'#486977',400)+t(X-15,y+7,Math.round(val*100)+'%',20,'#486977',400,'end')}
 v+=ln(X,Y,X,Y+H,'#60899c',2)+ln(X,Y+H,X+W,Y+H,'#60899c',2)+t(X+W/2,Y+H+65,'N / N₀  ·  نسبت سرعت',23,'#315a70',700);
 const p=Array.from({length:51},(_,i)=>{let q=i/50;return (i?'L':'M')+xx(q).toFixed(2)+' '+yy(fanAffinity(q).powerRatio).toFixed(2)}).join(' ');
 v+='<path d="'+p+'" stroke="#107f80" stroke-width="6" pathLength="1" data-line-motion fill="none" stroke-linecap="round"/>';
 const n=speed/100,val=fanAffinity(n).powerRatio,px=xx(n),py=yy(val);
 v+=ln(px,py,px,yy(0),'#b87128',3,'stroke-dasharray="7 7"')+ln(X,py,px,py,'#b87128',3,'stroke-dasharray="7 7"')+circle(px,py,11,'#b87128','stroke="#fff" stroke-width="3"');
 v+=box(706,104,232,121,'#d7eee8')+t(822,147,'سرعت نسبی',24,'#22695f',700)+t(822,199,speed+'%',45,'#167468',700);
 v+=box(706,243,232,121,'#f5e4ca')+t(822,286,'توان نسبی',24,'#8b5521',700)+t(822,338,(100*val).toFixed(1)+'%',45,'#a7662a',700);
 v+=box(706,382,232,146,'#e1eaf7','stroke="#537b9e" stroke-dasharray="6 4"')+t(822,414,'مطالعهٔ LBNL • 1996',21,'#2a5b85',700)+t(822,459,'60–80%',34,'#2a5b85',700)+t(822,486,'کاهش انرژی فن بازگردش',19,'#2a5b85',700)+t(822,514,'نه کل HVAC',18,'#476879',400);
 v+=t(822,560,'P/P₀ = (N/N₀)³',23,'#2a5b85',700);
 frame(host,'<div class="adv-head">سرعت کمتر الزاماً به معنی عملکرد مناسب نیست</div><div class="atlas-diagram">'+svg(v,'منحنی توان نسبی بر حسب سرعت نسبی فن')+'</div><div class="pills">'+[60,70,80,90,100].map(n=>btn(n,n+'%',speed===n)).join('')+'</div><div class="lab-caption">فرض: یک فن، چگالی ثابت و تشابه عملکرد؛ توان تقریبی با مکعب سرعت تغییر می‌کند. عملکرد واقعی سامانه و الزامات پاکیزگی نیازمند اندازه‌گیری است.</div>');host.querySelectorAll('[data-atlas]').forEach(b=>b.onclick=()=>{speed=+b.dataset.atlas;draw()})};draw();return()=>{};
}
export function gownProtocolLab(host){let step=0,playing=false,timer=null,dead=false;
 const stages=[['آماده‌سازی','Preparation','پیش از ورود: رویهٔ مصوب مرکز و تجهیزات موردنیاز را بررسی کنید.'],['مرز انتقال','Transfer boundary','در مرز کنترل‌شده، تماس لباس با سطح آلوده را کاهش دهید.'],['پوشش تکمیلی','Final gowning','ترتیب و ترکیب پوشش طبق SOP همان مرکز و فعالیت تعیین می‌شود.'],['کنترل نهایی','Final check','بررسی کامل پوشش و مجوز؛ در صورت آلودگی طبق رویهٔ محل عمل کنید.']];
 function stop(){playing=false;clearTimeout(timer);timer=null}
 function schedule(){clearTimeout(timer);if(!playing||dead)return;timer=setTimeout(()=>{if(step>=3){stop();draw();return}step++;draw();schedule()},2400)}
 const draw=()=>{
 let v=box(9,9,982,622,'#f8fbfc','stroke="#bdd2db" stroke-width="2"')+t(500,46,'مسیر کنترل‌شده: چهار گلوگاه',34,'#315c79',750);
 const cols=['#f7e5ce','#e7e1f5','#d8eee4','#d9e8f3'],pos=[[733,169],[267,169],[267,449],[733,449]];
 v+=arrow(522,169,478,169)+arrow(267,288,267,329)+arrow(478,449,522,449);
 for(let i=0;i<4;i++){let [x,y]=pos[i],on=i===step;v+=box(x-212,y-107,424,232,cols[i],'stroke="'+(on?'#71529b':'#9db9ca')+'" stroke-width="'+(on?5:2)+'"')+circle(x+158,y-56,28,on?'#71529b':'#426f87')+t(x+158,y-46,String(i+1).padStart(2,'0'),29,'#fff',750);
  if(i===0){v+=box(x-91,y-65,106,100,'#fdfefe','stroke="#8ca2ae" stroke-width="2"')+box(x-62,y-78,48,20,'#b98042')+ln(x-76,y-32,x-8,y-32,'#aa6a30',4)+ln(x-76,y-8,x-8,y-8,'#aa6a30',4)+ln(x-76,y+15,x-8,y+15,'#aa6a30',4);}
  else if(i===1){v+=box(x-107,y+15,214,25,'#7896b4')+box(x-103,y-40,74,55,'#f5eee6')+box(x+29,y-40,74,55,'#c3e4d8')+ln(x,y-67,x,y+51,'#734e94',5,'stroke-dasharray="8 6"')+ln(x+90,y-4,x+14,y-4,'#71529b',3,'marker-end="url(#atlasArrow)"');}
  else if(i===2){v+='<path d="M'+(x-48)+' '+(y-48)+'Q'+x+' '+(y-85)+' '+(x+48)+' '+(y-48)+'L'+(x+39)+' '+(y-4)+'H'+(x-39)+'Z" fill="#c6dce5" stroke="#6d9bac" stroke-width="3"/>'+circle(x,y-37,20,'#e7c9b5')+box(x-30,y-32,60,25,'#9abcc8')+box(x-56,y-3,112,59,'#b0ccd6','stroke="#749dad"')+ln(x-50,y+6,x-80,y+48,'#779eb0',15,'stroke-linecap="round"')+ln(x+50,y+6,x+80,y+48,'#779eb0',15,'stroke-linecap="round"');}
  else{v+=circle(x,y-12,55,'#b8d9d6')+'<path d="M'+(x-28)+' '+(y-9)+'l19 23 45-53" fill="none" stroke="#167b71" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'}
  v+=t(x,y+79,stages[i][0],32,'#254d64',750)+t(x,y+108,stages[i][1],23,'#426779',550)
 }
 frame(host,'<div class="adv-head">گلوگاه‌های کنترل آلودگی در پوشش</div><div class="protocol-composite"><div class="atlas-diagram">'+svg(v,'نقشه مفهومی چهار مرحله پوشش و مرز انتقال')+'</div><figure class="protocol-photo"><img src="'+assets.photos['nist-operator']+'" alt="نمونهٔ مستند فعالیت با حفاظت شیمیایی ویژه"><figcaption>K. Dill / NIST (2018) · کاربر واقعی؛ حفاظت شیمیایی وابسته به فعالیت، نه الگوی همگانی پوشش تمیزی.</figcaption></figure></div><div class="pills protocol-actions">'+stages.map((x,i)=>btn(i,x[0],step===i)).join('')+'<button class="pill" data-protocol-play aria-pressed="'+playing+'">'+(playing?'توقف مرور':'مرور مراحل')+'</button></div><div class="lab-caption">'+stages[step][2]+' · ترتیب واقعی تابع SOP محل است.</div>');
 host.querySelectorAll('[data-atlas]').forEach(b=>b.onclick=()=>{stop();step=+b.dataset.atlas;draw()});host.querySelector('[data-protocol-play]').onclick=()=>{if(window.fabReduceMotion?.()){stop();step=(step+1)%4;draw();return}if(playing){stop();draw();return}playing=true;step=0;draw();schedule()};host.dataset.protocolState=JSON.stringify({step,playing})};
 draw();host._atlasRenderer={get state(){return {paused:!playing,step}},pause(p){if(p&&playing){stop();draw()}}};return()=>{dead=true;stop();host._atlasRenderer=null};
}
// Shared two-view engineering mechanism inspector. Switching views disposes the renderer.
function mechanismInspector(host,config){
 let view=0,scene=null,dispose=()=>{},stage=config.initial??0,seqPlaying=false,seqTimer=null,dead=false,paused=(window.fabReduceMotion?.()??matchMedia('(prefers-reduced-motion: reduce)').matches);
 host.classList.add('atlas-new-lab','advanced','mini-lab','mechanism-lab');
 host.innerHTML='<div class="mini-view-tabs"><b>'+config.title+'</b><div class="pills"><button data-mech-view="0" class="pill active" aria-pressed="true">نمای سه‌بعدی</button><button data-mech-view="1" class="pill" aria-pressed="false">'+config.altLabel+'</button></div></div><div class="mini-content"></div>';
 const main=host.querySelector('.mini-content');
 function stopSeq(){seqPlaying=false;clearTimeout(seqTimer);seqTimer=null;const b=main.querySelector('[data-mech-sequence]');if(b){b.textContent='مرور مراحل';b.setAttribute('aria-pressed','false')}}
 function activate(n){stopSeq();dispose();scene=null;view=n;host.querySelectorAll('[data-mech-view]').forEach((b,i)=>{b.classList.toggle('active',i===n);b.setAttribute('aria-pressed',String(i===n))});
 if(n===1){dispose=config.alternative(main,{reduced:paused});return;}
 main.innerHTML='<div class="mini-model"><div class="mini-canvas"></div><div class="mini-key">'+config.key+'</div><div class="mini-tag">'+config.tag+'</div>'+(config.pulse?'<div class="optical-pulse-inset"><b>خروجی نمادین آشکارساز</b><svg viewBox="0 0 190 76" role="img" aria-label="پالس نمادین، نه سیگنال اندازه گیری شده"><path d="M12 10v54h170" stroke="#8aafbf" stroke-width="2" fill="none"/><path d="M12 53h27l10 -36 11 36h33l10 -24 12 24h27l11 -40 12 40h17" stroke="#237f92" stroke-width="3" fill="none" stroke-linejoin="round"/></svg><small>شمارش پالس / حجم</small></div>':'')+'</div><div class="mini-actions"><div class="pills">'+config.stages.map(([id,label],i)=>'<button data-mech-stage="'+i+'" class="pill '+(i===stage?'active':'')+'" aria-pressed="'+(i===stage)+'">'+label+'</button>').join('')+'<button class="pill sequence-button" data-mech-sequence aria-pressed="false">مرور مراحل</button></div><div class="room-tools"><button class="camera-zoom" data-camera-delta="-1" aria-label="بزرگ‌نمایی">＋</button><button class="camera-zoom" data-camera-delta="1" aria-label="کوچک‌نمایی">−</button><button class="camera-zoom" data-mech-reset aria-label="بازنشانی">↺</button><button class="pill" data-mech-pause aria-pressed="'+paused+'">'+(paused?'ادامه حرکت':'توقف حرکت')+'</button></div></div><div class="lab-caption" id="mech-caption"></div>';
 try{scene=config.create(main.querySelector('.mini-canvas'),{reduced:paused});dispose=()=>{scene?.destroy();scene=null};
  const update=()=>{const [id,label,note]=config.stages[stage];main.dataset.stage=String(stage);config.select(scene,id);main.querySelectorAll('[data-mech-stage]').forEach((x,i)=>{x.classList.toggle('active',i===stage);x.setAttribute('aria-pressed',String(i===stage))});main.querySelector('#mech-caption').textContent=note;main.dataset.seq=String(seqPlaying)};update();
  function nextSeq(){clearTimeout(seqTimer);if(!seqPlaying||dead||!scene)return;seqTimer=setTimeout(()=>{if(stage>=config.stages.length-1){stopSeq();update();return}stage++;update();nextSeq()},2500)}
  main.onclick=e=>{const b=e.target.closest('button');if(!b||!scene)return;if(b.hasAttribute('data-mech-stage')){stopSeq();stage=+b.dataset.mechStage;update()}else if(b.hasAttribute('data-mech-sequence')){if(window.fabReduceMotion?.()){stopSeq();stage=(stage+1)%config.stages.length;update();return}if(seqPlaying){stopSeq();return}seqPlaying=true;b.textContent='توقف مرور';b.setAttribute('aria-pressed','true');paused=false;scene.pause(false);const p=main.querySelector('[data-mech-pause]');p.textContent='توقف حرکت';p.setAttribute('aria-pressed','false');stage=0;update();nextSeq()}else if(b.hasAttribute('data-camera-delta'))scene.zoom(+b.dataset.cameraDelta);else if(b.hasAttribute('data-mech-reset')){stopSeq();scene.reset();}else if(b.hasAttribute('data-mech-pause')){paused=!paused;if(paused)stopSeq();scene.pause(paused);b.setAttribute('aria-pressed',String(paused));b.textContent=paused?'ادامه حرکت':'توقف حرکت'}};
 }catch{activate(1)}
 }
 host.querySelectorAll('[data-mech-view]').forEach(b=>b.onclick=()=>activate(+b.dataset.mechView));host._atlasRenderer={get state(){return scene?.state||{view}},pause(v){if(v)stopSeq();paused=!!v;scene?.pause(v)}};activate(0);
 return()=>{dead=true;stopSeq();dispose();host._atlasRenderer=null;main.onclick=null};
}
export function fiberInspection(host){return mechanismInspector(host,{
 title:'ذره و الیاف در مقیاس مفهومی',altLabel:'نمای دوبعدی',initial:1,
 create:createFiberMechanisms,select:(s,id)=>s.select(id),
 stages:[['diffusion','پخش براونی','مسیر حرکت تصادفی ذرهٔ ریز، احتمال برخورد با الیاف را افزایش می‌دهد؛ این مسیر فقط کیفی است.'],['intercept','گیراندازی','ذره مسیر جریان را تقریباً دنبال می‌کند؛ اندازهٔ آن موجب تماس سطح با الیاف می‌شود.'],['impaction','برخورد لختی','ذره با لختی بیشتر از مسیر خمیدهٔ جریان انحراف دارد و به الیاف برخورد می‌کند.']],
 key:'<b>01</b> الیاف <b>02</b> مسیر نمونه ذره',tag:'مسیر کیفی؛ نه CFD و نه بازده فیلتر',alternative:filterLab
 })}

function opticalSchematic(host){
 let step=0;const labels=['نمونه‌گیری','پراکندگی نور','دریافت پالس'],notes=['هوای نمونه از حجم تعریف‌شده می‌گذرد.','پراکندگی نور با ذره رخ می‌دهد؛ پاسخ به اندازه و کالیبراسیون وابسته است.','پالس‌های شمارش‌شده بر حجم نمونه تقسیم می‌شوند.'];
 const draw=()=>{host.classList.add('advanced');host.innerHTML='<div class="adv-graphic" data-optical-stage="'+step+'">'+opticalStudio(step)+'</div><div class="pills">'+labels.map((x,i)=>'<button class="pill '+(i===step?'active':'')+'" data-optical="'+i+'" aria-pressed="'+(i===step)+'">'+x+'</button>').join('')+'</div><div class="lab-caption">'+notes[step]+'</div>';host.querySelectorAll('[data-optical]').forEach(b=>b.onclick=()=>{step=+b.dataset.optical;draw()})};draw();return()=>{};
}
export function opticalInspection(host){return mechanismInspector(host,{
 title:'برش سه‌بعدی شمارندهٔ نوری',pulse:true,altLabel:'شماتیک نوری و پالس',initial:0,
 create:createOpticalCounter,select:(s,id)=>s.stage(id),
 stages:[[0,'ورود نمونه','جریان نمونه از حجم تعریف‌شده وارد محفظه می‌شود. مسیر در مدل هندسی نمادین است.'],[1,'پراکندگی نور','در محل برخورد ذره با پرتو، نور پراکنده‌شده به آشکارساز می‌رسد. دامنهٔ واقعی وابسته به کالیبراسیون است.'],[2,'ثبت پالس','آشکارساز پاسخ نوری را به پالس قابل شمارش تبدیل می‌کند؛ تعداد و حجم نمونه برای غلظت لازم‌اند.']],
 key:'<b>1</b> ورود هوا <b>2</b> پرتو <b>3</b> آشکارساز',tag:'چیدمان مفهومی؛ نه ابزار کالیبره',alternative:opticalSchematic
 })}
export function roomStatesInspection(host){return mechanismInspector(host,{
 title:'یک اتاق، سه وضعیت سنجش',altLabel:'شماتیک مقایسه‌ای',initial:0,
 create:createRoomStates,select:(s,id)=>s.stage(id),
 stages:[[0,'ساخته‌شده','زیرساخت اتاق برقرار است؛ ابزار فرایندی و افراد در تعریف این وضعیت حضور ندارند.'],[1,'حالت سکون','ابزار نصب‌شده و وضعیت توافق‌شده، بدون افراد؛ معیار دقیق با تعریف پروژه است.'],[2,'بهره‌برداری','ابزار و افراد حاضرند و شرایط عملیات طبق توافق تعیین می‌شود.']],
 key:'<b>تجهیزات</b> و <b>افراد</b> با وضعیت عوض می‌شوند',tag:'یکی از نمونه‌های مفهومی؛ نه یک اتاق تأییدشده',
 alternative:(main)=>{main.classList.add('advanced');main.innerHTML='<div class="adv-graphic">'+statesStudio()+'</div><div class="lab-caption">وضعیت اندازه‌گیری باید در گزارش ثبت شود؛ این مقایسه مفهومی است.</div>';return()=>{}}
 })}
export function pressureInspection(host){return mechanismInspector(host,{
 title:'مرزبندی سه ناحیه و مسیر نشت',altLabel:'مدل دوبعدی فشار',initial:0,
 create:createPressureZones,select:(s,id)=>s.stage(id),
 stages:[[0,'درها بسته','اگر مسیر نشت وجود داشته باشد، اختلاف فشار جهت جریان را تعیین می‌کند. این نمایش مقدار فشار یا دبی واقعی نمی‌دهد.'],[1,'عبور کنترل‌شده','در نمونهٔ مفهومی یک مرز انتقال باز می‌شود. توالی واقعی و محدودیت‌ها طبق SOP مرکز است.'],[2,'اختلال مرز','هم‌زمانی یا اختلال مرز می‌تواند الگوی جریان را تغییر دهد؛ جهت و مقدار واقعی بدون اندازه‌گیری یا مدل معتبر معلوم نیست.']],
 key:'<b>P₃ &gt; P₂ &gt; P₁</b> فرض اولیهٔ مثال',tag:'فلش کیفی؛ نه CFD یا فشار اندازه‌گیری‌شده',alternative:(main,opts)=>pressureLab(main,opts)
 })}
export const atlasLabs={'mini-environment':miniEnvironmentLab,'fan-energy':fanEnergyLab,'gown-protocol':gownProtocolLab,'filter':fiberInspection,'monitor':opticalInspection,'states':roomStatesInspection,'pressure':pressureInspection};
