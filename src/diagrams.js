import {assets} from './embedded.js';
const defs='<defs><linearGradient id="soft" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#d3e4ef"/><stop offset="1" stop-color="#80b1c4"/></linearGradient><linearGradient id="coat"><stop stop-color="#eff4f7"/><stop offset="1" stop-color="#b8cdd7"/></linearGradient><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5 0 7Z" fill="#0e8b99"/></marker><marker id="badarrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5 0 7Z" fill="#c36144"/></marker></defs>';
const S=(x,w=880,h=550)=>'<svg class="viz-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'">'+defs+x+'</svg>';
const rect=(x,y,w,h,color,opt='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" fill="'+color+'" '+opt+'/>';
const line=(x1,y1,x2,y2,opt='')=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke-width="3" stroke="#7493a2" fill="none" '+opt+'/>';
const text=(x,y,v,opts='')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#294f63" class="graphic-text" '+opts+'>'+v+'</text>';
const circ=(x,y,r,fill,opt='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+opt+'/>';
const arrow=(x1,y1,x2,y2,bad=false)=>line(x1,y1,x2,y2,'stroke="'+(bad?'#c36144':'#0e8b99')+'" stroke-width="4" marker-end="url(#'+(bad?'badarrow':'arrow')+')"');
const card=(x,y,w,h,title,en,icon,color='#e3eef3')=>rect(x,y,w,h,color)+icon+text(x+w/2,y+h-42,title,'font-size="30" font-weight="700"')+text(x+w/2,y+h-12,en,'font-size="19"');
export function sizeDiagram(){
 let s=rect(42,35,796,455,'#f2f7fa');let vals=[[-2,'0.01 µm','10 nm'],[-1,'0.1 µm','100 nm'],[0,'1 µm','1000 nm'],[1,'10 µm',''],[2,'100 µm','']],X=95,W=690;
 s+=line(X,338,X+W,338);
 for(let [lg,a,b] of vals){let x=X+(lg+2)/4*W;s+=line(x,328,x,352)+text(x,380,a,'font-size="23" font-weight="700"')+(b?text(x,409,b,'font-size="18"'):'')}
 let x=(v)=>X+(Math.log10(v)+2)/4*W;s+=line(x(.5),125,x(.5),330,'stroke="#b76843" stroke-dasharray="6 4"')+circ(x(.5),125,38,'#d48b6c')+text(x(.5),70,'0.5 µm','font-size="26" font-weight="700"')+text(x(.5),190,'ذرهٔ معیار','font-size="24"')+text(x(.5),215,'Particle threshold','font-size="17"');s+=line(x(.01),265,x(.5),265,'stroke="#0a8f98" marker-end="url(#arrow)"')+text((x(.01)+x(.5))/2,244,'50×','font-size="30" font-weight="700"')+text(440,459,'محور لگاریتمی؛ شکل ذره در مقیاس واقعی نیست','font-size="19"');
 return S(s)
}
export function contaminantDiagram(){
 let s='';s+=card(25,54,260,423,'آلودگی ذره‌ای','Particles',Array.from({length:12},(_,i)=>circ(90+(i*57)%130,120+(i*37)%135,10+i%3*6,i%2?'#c58162':'#6993ad')).join('')+rect(86,300,140,25,'#a8c1d3'),'#e1f0f4');
 s+=card(310,54,260,423,'آلودگی شیمیایی','AMC',Array.from({length:7},(_,i)=>circ(372+(i*83)%126,125+(i*61)%164,9,'#ce888b')+line(370+(i*83)%126,125+(i*61)%164,392+(i*83)%126,132+(i*61)%164)+circ(392+(i*83)%126,132+(i*61)%164,6,'#9ab5d1')).join('')+rect(371,300,140,25,'#aec4d5'),'#f5ebee');
 s+=card(595,54,260,423,'تخلیهٔ الکترواستاتیک','ESD',rect(650,165,150,92,'#7696b1')+'<path d="M735 99l-42 96h44l-35 98 77-123h-49Z" fill="#d8a14a"/>'+text(725,330,'+  −  +  −','font-size="24" font-weight="700"'),'#f8f0db');return S(s)
}
export function statesDiagram(){
 const states=[['ساخته‌شده','As-built','اتاق نصب‌شده، بدون تجهیزات فرایندی و افراد'],['در حالت سکون','At-rest','تجهیزات نصب و در حالت توافق‌شده، بدون افراد'],['در حال بهره‌برداری','Operational','تجهیزات و افراد طبق شرایط توافق‌شده']];
 let s='';states.forEach(([fa,en,desc],i)=>{let x=30+i*288,xx=x+135;s+=rect(x,68,268,380,'#e7f1f5')+rect(x+27,115,214,182,'#d3e3eb','stroke="#99b5c3" stroke-width="2"')+line(x+30,275,x+238,275);if(i>0)s+=rect(x+49,198,61,77,'#6796af')+rect(x+137,183,74,92,'#b1c8d8')+rect(x+149,197,49,30,'#325d70');if(i===2)s+=circ(x+119,215,12,'#ffffff','stroke="#9bb3c2"')+rect(x+108,226,24,47,'#edf5f5')+line(x+114,271,x+111,293)+line(x+128,271,x+130,293);s+=text(xx,341,fa,'font-size="24" font-weight="700"')+text(xx,377,en,'font-size="20"')+text(xx,411,i===0?'بدون ابزار و افراد':i===1?'بدون افراد':'طبق بهره‌برداری','font-size="18"')});return S(s)
}
function personGown(stage){
 let s='<path d="M390 130Q440 90 490 130L520 218 511 350 476 350 477 460H444L440 355 434 460H399L399 350 367 350 361 218Z" fill="'+(stage>=3?'url(#coat)':'#b1c8d9')+'" stroke="#8ca8b6" stroke-width="3"/><path d="M391 158L323 273 346 288 390 222M488 158L553 273 531 289 489 222" fill="'+(stage>=3?'#d6e3e9':'#b1c8d9')+'" stroke="#8ca8b6" stroke-width="3"/>'+circ(440,95,54,'#dbc2a8','stroke="#999" stroke-width="1"');
 if(stage>=1)s+='<path d="M389 97Q381 28 440 31Q499 27 493 94Q480 53 440 56Q400 55 389 97Z" fill="#aac6d3" stroke="#7096a9" stroke-dasharray="5 3"/>';
 if(stage>=2)s+='<path d="M388 94Q385 22 440 25Q495 22 492 94L490 157 461 170H419L391 156Z" fill="url(#coat)" stroke="#91abb9" stroke-width="2"/>'+rect(408,72,64,38,'#c6ac90')+rect(405,106,70,39,'#f3f7f8')+rect(400,70,80,25,'#c2e9f2','stroke="#709bac"');
 if(stage>=3)s+=line(440,169,440,340,'stroke="#8ba8ba" stroke-width="2"')+line(403,252,421,252)+line(460,252,478,252);
 if(stage>=4)s+=rect(394,437,51,30,'#dee9ee')+rect(440,437,51,30,'#dee9ee');
 if(stage>=5)s+=circ(331,283,18,'#2f9eac')+circ(548,283,18,'#2f9eac');
 return s;
}
export function gowningLab(host){let stage=0;const fa=['آماده‌سازی','پوشش مو','هود و حفاظت صورت','لباس یک‌تکه','پوشش پا','دستکش و بررسی نهایی'];const captions=['وسایل شخصی، لباس و کفش مطابق دستور محل.','پوشاندن کامل مو و ریش طبق دستور محل.','هود و عینک یا پوشش متناسب با محل.','پارچهٔ تمیز با کف و محیط آلوده تماس پیدا نکند.','عبور از مرز تمیز با حفظ پاکیزگی پوشش کفش.','دستکش و بررسی پوشش؛ ترتیب دقیق با SOP محل.'];host.innerHTML='<div class="gown-atlas"><div class="gown-view" id="gown-view"></div><figure><img src="'+assets.photos['nist-operator']+'" alt="عکس مستند کاربر مجهز به لباس و پوشش حفاظتی"><figcaption>کاربر واقعی NanoFab · K. Dill / NIST (2018)<br>نوع پوشش و ترتیب با مقررات مرکز تعیین می‌شود.</figcaption></figure></div><div class="step-buttons" id="gown-step"></div><div id="gown-caption" class="lab-caption"></div>';;
 function draw(){let s=rect(32,20,816,480,'#edf4f7')+personGown(stage);for(let i=0;i<fa.length;i++){let y=67+i*69;let x=i%2?660:215;s+=line(i%2?500:380,y,i%2?620:260,y,'stroke-dasharray="5 4"')+rect(x-108,y-22,216,44,i<=stage?'#c5e3e4':'#e0e7eb')+text(x,y+6,fa[i],'font-size="20" font-weight="'+(i===stage?'700':'400')+'"');}host.querySelector('#gown-view').innerHTML=S(s,880,525);host.querySelector('#gown-step').innerHTML=fa.map((v,i)=>'<button class="step '+(stage===i?'active':'')+'" data-step="'+i+'" aria-label="'+v+'" title="'+v+'">'+(i+1)+'</button>').join('');host.querySelector('#gown-caption').textContent=captions[stage]+' (نمای آموزشی، دستور عمومی جای SOP را نمی‌گیرد.)'}
 host.addEventListener('click',e=>{let b=e.target.closest('[data-step]');if(b){stage=+b.dataset.step;draw()}});draw();return ()=>{}
}
export function pressureLab(host){let mode=0;host.innerHTML='<div id="press-view"></div><div class="pills"><button class="pill active" data-p="0">درها بسته</button><button class="pill" data-p="1">عبور کنترل‌شده</button><button class="pill" data-p="2">اختلال مرز</button></div><div class="lab-caption" id="press-cap"></div>';
 function draw(){let s='';const names=[['راهرو','Corridor'],['فضای واسط','Airlock'],['اتاق تمیز','Cleanroom']];names.forEach(([fa,en],i)=>{let x=30+i*285;s+=rect(x,115,260,260,['#edf0f3','#dceaf1','#b8dfe0'][i],'stroke="#8eaab6" stroke-width="2"')+text(x+130,173,fa,'font-size="28" font-weight="700"')+text(x+130,205,en,'font-size="19"')+text(x+130,319,['P₁','P₂','P₃'][i],'font-size="44" font-weight="700"')});
 for(let i=0;i<2;i++){let x=298+285*i;s+=rect(x-5,140,18,216,mode===2?'#d69d80':mode===1&&i===0?'#e6eef3':'#718c9b')+arrow(x+51,250,x-46,250,mode===2)}
 s+=text(440,54,'P₃ > P₂ > P₁','font-size="37" font-weight="700"')+text(440,441,'جهت ترجیحی جریان هوا در مثال فشار مثبت','font-size="25"')+text(440,477,'فشارها نسبی و بدون مقدار عددی‌اند؛ اتاق واقعی طبق طراحی و SOP','font-size="19"');
 host.querySelector('#press-view').innerHTML=S(s);host.querySelector('#press-cap').textContent=['نشت هوا تمایل دارد از فضای پرفشارتر به فضای کم‌فشارتر باشد.','فضای واسط کمک می‌کند مرزهای فشار و تمیزی در انتقال افراد یا مواد مدیریت شوند.','بازشدن نامناسب مرزها جریان را مختل می‌کند. این نمایش دستور عملیاتی نیست.'][mode];host.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('active',+b.dataset.p===mode))}
 host.addEventListener('click',e=>{let b=e.target.closest('[data-p]');if(b){mode=+b.dataset.p;draw()}});draw();return ()=>{}
}
export function monitorDiagram(){
 const y=245;let s=rect(40,56,800,400,'#eef5f8')+rect(68,164,179,176,'#c6dbe5')+text(157,202,'نمونه هوا','font-size="25" font-weight="700"')+text(157,234,'Sample inlet','font-size="20"')+circ(157,280,19,'#4d8ea4')+arrow(247,y,341,y)+rect(355,145,169,211,'#d0e3e7')+line(360,y,518,y,'stroke="#ed8451" stroke-width="5"')+circ(438,y,11,'#2d5a74')+line(438,y,438,177,'stroke="#ed8451" stroke-dasharray="5 4"')+circ(438,177,15,'#639cac')+text(438,322,'پراکندگی نور','font-size="22"')+arrow(524,y,615,y)+rect(625,164,187,176,'#2e5266')+text(718,199,'COUNT','font-size="22" fill="#cfeaf4"')+text(718,252,'≥ 0.5 µm','font-size="23" fill="#e9f8fb"')+text(718,293,'n / V','font-size="36" font-weight="700" fill="#f5fcfb"')+text(440,421,'Light-scattering airborne particle counter','font-size="22"');return S(s)
}
export function esdLab(host){
 let grounded=false;host.innerHTML='<div id="esd-view"></div><div class="pills"><button class="pill active" data-g="0">بار انباشته</button><button class="pill" data-g="1">کنترل بار</button></div><div id="esd-info" class="lab-caption"></div>';
 function draw(){let s=rect(42,64,798,420,'#edf5f8')+rect(85,352,700,21,'#97b9c9')+rect(532,287,214,64,'#84a5bb')+rect(565,266,147,25,'#416d82');for(let i=0;i<5;i++){s+=line(567+i*31,270,567+i*31,353);s+=line(550+i*37,350,550+i*37,371)}
 s+=circ(265,140,44,'#d8c2ac')+rect(218,187,96,136,'#c9dce5')+line(300,214,468,277,'stroke="#95aebc" stroke-width="33" stroke-linecap="round"')+circ(473,280,17,'#2f9fae');
 if(!grounded){for(let i=0;i<7;i++)s+=text(229+(i*43)%75,183+(i*53)%137,'+','font-size="29" fill="#c45a47" font-weight="700"');s+='<path d="M483 278l31 -27 -8 25 31 -10 -14 20" fill="none" stroke="#d38039" stroke-width="5"/>'+text(640,220,'تخلیهٔ ناخواسته','font-size="26" fill="#ad4f39"')}
 else{s+=line(313,245,386,372,'stroke="#168a91" stroke-dasharray="6 5"')+line(386,372,386,405,'stroke="#168a91" stroke-width="4"')+line(352,405,420,405,'stroke="#168a91"')+line(365,418,407,418,'stroke="#168a91"')+line(378,431,394,431,'stroke="#168a91"')+text(640,220,'ناحیهٔ حفاظت‌شده','font-size="26" fill="#167f82"')}
 s+=text(440,456,'مدل کیفی؛ کنترل ESD بر اساس برنامهٔ تأییدشدهٔ محل','font-size="18"');host.querySelector('#esd-view').innerHTML=S(s);host.querySelector('#esd-info').textContent=grounded?'هم‌پتانسیل‌سازی، اتصال زمین مناسب و کنترل بار از اقدامات برنامهٔ ESD هستند. نوع تجهیزات و روش مطابق دستور محل.':'جابجایی بار می‌تواند عیب پنهان یا آسیب آنی ایجاد کند؛ آسیب لزوماً با چشم دیده نمی‌شود.';host.querySelectorAll('[data-g]').forEach(b=>b.classList.toggle('active',+b.dataset.g===+grounded))}
 host.addEventListener('click',e=>{let b=e.target.closest('[data-g]');if(b){grounded=b.dataset.g==='1';draw()}});draw();return ()=>{}
}
export function utilityDiagram(){
 let s='',ks=[['هوا','Air','فیلتر و گردش'],['آب','UPW','پاکیزگی فرایند'],['گاز','Gases','توزیع کنترل‌شده'],['خلأ','Vacuum','ابزارهای فرایند'],['خروج','Exhaust','مهار موضعی و خروج']];for(let i=0;i<ks.length;i++){let a=i*2*Math.PI/5-Math.PI/2,x=440+245*Math.cos(a),y=266+188*Math.sin(a);s+=line(440+105*Math.cos(a),266+85*Math.sin(a),x-67*Math.cos(a),y-35*Math.sin(a),'stroke="#7ea7b6" stroke-dasharray="5 4"')+rect(x-86,y-52,172,105,i===4?'#f3e4da':'#dcecf0')+text(x,y-10,ks[i][0],'font-size="25" font-weight="700"')+text(x,y+18,ks[i][1],'font-size="18"')+text(x,y+41,ks[i][2],'font-size="17"')}s+=circ(440,266,109,'#507f98')+text(440,256,'ابزار فرایند','fill="#ffffff" font-size="28" font-weight="700"')+text(440,292,'PROCESS TOOL','fill="#e0f2fa" font-size="20"');return S(s)
}
export function mapDiagram(){let s=rect(45,50,790,430,'#dbeaf0','stroke="#8da9b7" stroke-width="3"');for(let i=0;i<3;i++){let yy=115+i*118;s+=rect(200,yy,591,81,['#d1e4e9','#b2d6d8','#c3dae4'][i])+text(491,yy+31,['مسیر سرویس و نگهداری','فضای فرایند و ابزار','مسیر عبور افراد'][i],'font-size="24" font-weight="700"')+text(491,yy+58,['Service chase','Process bay','Personnel corridor'][i],'font-size="17"')};s+=rect(60,103,117,335,'#b9d9df')+text(118,237,'ورود','font-size="25" font-weight="700"')+text(118,266,'Gowning','font-size="17"')+arrow(119,371,246,371);return S(s)}
export function legacyDiagram(){
 let s=rect(35,98,810,325,'#f0f7f9');
 function box(x,y,w,h){let a=x+w*.2,b=y-h*.2;return '<path d="M'+x+' '+y+'H'+(x+w)+'V'+(y+h)+'H'+x+'Z" fill="#c5dfe7" stroke="#759dad" stroke-width="2"/><path d="M'+x+' '+y+'L'+a+' '+b+'H'+(a+w)+'L'+(x+w)+' '+y+'Z" fill="#e7f4f8" stroke="#759dad" stroke-width="2"/><path d="M'+(x+w)+' '+y+'L'+(a+w)+' '+b+'V'+(b+h)+'L'+(x+w)+' '+(y+h)+'Z" fill="#8db9ca" stroke="#759dad" stroke-width="2"/>'}
 s+=box(76,232,132,130)+box(538,155,228,215);s+=text(165,200,'1 ft³','font-size="27" font-weight="700"')+text(653,128,'1 m³','font-size="31" font-weight="700"')+text(141,292,'100','font-size="40" font-weight="800"')+text(654,261,'≈ 3,531','font-size="41" font-weight="800"')+text(660,302,'particles','font-size="20"')+arrow(250,270,525,270)+text(386,236,'÷ 0.0283168','font-size="24" font-weight="650"')+text(440,455,'ISO 5: 3,520 particles/m³  (≥ 0.5 µm)','font-size="26" font-weight="700"');return S(s)
}
export function chemicalDiagram(){
 let s=rect(30,45,820,465,'#edf5f8');const mol=(x,y,r)=>circ(x,y,r,'#c77c74')+line(x,y,x+r*1.8,y-r,'stroke="#8f9fac"')+circ(x+r*1.8,y-r,r*.64,'#7799bf');
 s+=rect(100,335,680,86,'#7eacc0')+rect(116,326,648,18,'#a6ccd4')+text(440,455,'سطح حساس ویفر · Sensitive surface','font-size="24"');
 for(let i=0;i<12;i++){let x=85+(i*137)%700,y=85+(i*83)%180;s+=mol(x,y,10)}
 for(let i=0;i<4;i++){let x=160+i*187;s+=arrow(x,218,x,313)}
 for(let i=0;i<7;i++)s+=mol(130+i*100,314,11);
 s+=text(440,63,'Molecular species in air','font-size="24" font-weight="700"')+text(440,292,'انتقال و جذب سطحی احتمالی','font-size="22" font-weight="700"');return S(s)
}
export function hepaDiagram(){let s=rect(32,49,816,445,'#edf6f7');
 s+=rect(61,126,231,240,'#dce8ef')+rect(591,126,230,240,'#e2eee3')+rect(400,89,80,319,'#b3c6d1','stroke="#718b98" stroke-width="2"');
 for(let i=0;i<15;i++)s+='<path d="M'+(410+i*4)+' 120l 0 253" stroke="#f7f9ed" stroke-width="2" />';
 for(let i=0;i<64;i++){let x=85+(i*47)%180,y=153+(i*67)%182;s+=circ(x,y,3.7,'#6f879b')}
 for(let i=0;i<3;i++)s+=circ(642+i*54,240+(i%2)*27,4.5,'#6196b6');
 s+=arrow(300,238,391,238)+arrow(486,238,584,238)+text(176,92,'Inlet','font-size="21" font-weight="700"')+text(709,92,'Outlet','font-size="21" font-weight="700"')+text(174,397,'100,000','font-size="31" font-weight="800"')+text(710,397,'30','font-size="31" font-weight="800"')+text(440,454,'100,000 × (1 − 0.9997) = 30','font-size="26" font-weight="700"')+text(440,491,'فرض آموزشی یک گذر: اندازهٔ 0.3 µm | تعداد بصری نمادین است','font-size="17"');return S(s)
}
export function operationDiagram(){
 const groups=[['پیش از کار','Authorization'],['هنگام کار','SOP / controls'],['پس از کار','Clean & log'],['وضعیت غیرعادی','Stop & report']];
 let s=rect(38,50,804,450,'#f0f7f5');
 groups.forEach(([fa,en],i)=>{let x=70+(i%2)*420,y=105+Math.floor(i/2)*190;let col=i===3?'#f4e2d7':'#d0e7e6';s+=rect(x,y,320,130,col)+text(x+160,y+51,fa,'font-size="29" font-weight="700"')+text(x+160,y+88,en,'font-size="21"')});s+=arrow(395,170,483,170)+arrow(650,240,650,290)+arrow(480,360,395,360)+text(440,473,'آموزش، اجرا، ثبت و گزارش؛ چرخهٔ انضباط کار','font-size="22"');return S(s)
}
export function summaryDiagram(){const cols=[['منبع','Source','#f3dfda'],['مهار','Control','#d9eae8'],['اندازه‌گیری','Measure','#dcebf5'],['تکرارپذیری','Repeatability','#e3ead6']];let s='';cols.forEach(([fa,en,color],i)=>{let x=35+i*215;s+=rect(x,130,190,260,color)+circ(x+95,200,45,['#d18876','#4e9b99','#6a99bc','#7c9865'][i])+text(x+95,208,String(i+1),'font-size="31" fill="#fff" font-weight="700"')+text(x+95,303,fa,'font-size="28" font-weight="780"')+text(x+95,345,en,'font-size="18"');if(i<3)s+=arrow(x+191,260,x+212,260)});return S(s)}
export function showerLab(host,{reduced=false}={}){
 let stage=0,paused=reduced;host.innerHTML='<div id="shower-graphic" style="flex:1;min-height:0;display:flex"></div><div class="pills"><button class="pill active" data-sh="0">ورود از پوشش</button><button class="pill" data-sh="1">مرحلهٔ دوش هوا</button><button class="pill" data-sh="2">خروج کنترل‌شده</button><button class="pill" id="shower-pause">'+(paused?'پخش':'توقف')+'</button></div><div class="lab-caption" id="shower-text"></div>';
 function draw(){let s=rect(145,45,590,430,'#e5eef3','stroke="#9cb7c4" stroke-width="3"')+rect(165,62,550,25,'#829ead')+rect(165,429,550,24,'#abc7d2');
  s+=personGown(5).replaceAll('url(#coat)','url(#coat)')+text(440,508,'نمای برشی یک محفظه فرضی؛ درصد حذف اندازه‌گیری نشده است','font-size="18"');
  for(let side of [0,1])for(let j=0;j<5;j++){let x=side?680:199,y=128+j*57;s+=circ(x,y,15,'#4f7a91')+circ(x,y,7,'#89becb');if(stage===1){let end=side?503:375;s+=line(x+(side?-15:15),y,end,y,'stroke="#0f9dad" stroke-dasharray="9 7" marker-end="url(#arrow)"');if(!paused)s+='<circle r="5" fill="#0e9fb0"><animateMotion dur="'+(1.1+j*.14)+'s" repeatCount="indefinite" path="M'+x+' '+y+' L'+end+' '+y+'"/></circle>';}}
  s+=rect(40,105,89,326,stage===0?'#c4e3e0':'#94aab7')+rect(751,105,89,326,stage===2?'#c4e3e0':'#94aab7')+text(84,83,'ورود','font-size="22"')+text(795,83,'خروج','font-size="22"');
  host.querySelector('#shower-graphic').innerHTML=S(s,880,540);host.querySelector('#shower-text').textContent=['در این مثال ورود پس از پوشش انجام می‌شود.','جریان هوای پالایش‌شده برای کاهش ذرات سست سطح لباس به کار می‌رود؛ حذف کامل تضمین نیست.','باز شدن مرز و خروج طبق رویهٔ محل کنترل می‌شود.'][stage];host.querySelectorAll('[data-sh]').forEach(b=>b.classList.toggle('active',+b.dataset.sh===stage))}
 host.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.sh!==undefined){stage=+b.dataset.sh;draw()}else if(b.id==='shower-pause'){paused=!paused;b.textContent=paused?'پخش':'توقف';draw()}});draw();return ()=>{}
}

export function standardsDiagram(){let s=rect(35,50,810,450,'#edf5f8');let xs=[100,236,378,521,665,780],vals=[['1999','ISO 14644-1','انتشار نخست'],['2001','FED-STD-209E','لغو'],['2015','ISO 1 / 2','طبقه‌بندی و پایش'],['2022','ISO 4 / 8–10','طراحی و آلودگی'],['2025','ISO 5','عملیات'],['2026','ISO 13 / 14','سطح و تجهیزات']];
 s+=line(82,275,797,275,'stroke="#148a93" stroke-width="5"');vals.forEach(([yr,en,fa],i)=>{let x=xs[i],y=i%2?370:145;s+=circ(x,275,10,i>=4?'#d69756':'#0e8994')+line(x,275,x,y+(i%2?-25:20),'stroke="#8ca9b2"')+text(x,y,yr,'font-size="30" font-weight="800"')+text(x,y+32,en,'font-size="17" font-weight="750"')+text(x,y+56,fa,'font-size="16"')});return S(s)
}
export function airModesLab(host,{reduced=false}={}){
 let paused=reduced;let svg=rect(22,45,402,425,'#e1edf3')+rect(456,45,402,425,'#e3efed');
 svg+=text(223,78,'جریان یک‌جهته','font-size="26" font-weight="800"')+text(657,78,'جریان غیر یک‌جهته','font-size="26" font-weight="800"');
 svg+=text(223,107,'Unidirectional','font-size="18"')+text(657,107,'Non-unidirectional','font-size="18"');
 svg+=rect(56,126,334,32,'#6c9fb4')+rect(56,412,334,27,'#809aab');
 for(let i=0;i<7;i++){let x=79+i*47;svg+=line(x,170,x,402,'stroke="#197f9b" stroke-width="3" marker-end="url(#arrow)"')+'<circle cx="'+x+'" cy="175" r="4.5" fill="#087c9b"><animate attributeName="cy" from="175" to="400" dur="'+(2+i*.1)+'s" repeatCount="indefinite"/></circle>'}
 svg+=rect(502,126,118,32,'#6c9fb4')+rect(695,413,130,25,'#809aab');
 const paths=['M525 161 C535 235 720 204 733 315 S690 405 763 420','M565 161 C590 246 508 325 650 340 S809 309 786 417','M605 161 C674 211 820 176 806 267 S677 321 755 419'];
 paths.forEach((d,i)=>{svg+='<path d="'+d+'" fill="none" stroke="#197f9b" stroke-width="3" marker-end="url(#arrow)"/><circle r="5" fill="#167d94"><animateMotion path="'+d+'" dur="'+(3.2+i*.25)+'s" repeatCount="indefinite"/></circle>'});
 svg+=rect(132,323,182,22,'#9bb4c0')+rect(577,293,99,50,'#9bb4c0');
 svg+=text(223,502,'توزیع عمودیِ عمده','font-size="22"')+text(657,502,'اختلاط در حجم اتاق','font-size="22"');
 host.innerHTML=S(svg)+'<div class="pills"><button class="pill" id="air-mode-toggle">'+(paused?'پخش مسیرها':'توقف مسیرها')+'</button></div><div class="lab-caption">خطوط مسیر کیفی‌اند؛ سرعت و میدان جریان محاسبه یا اندازه‌گیری نشده است.</div>';
 const el=host.querySelector('svg'),btn=host.querySelector('button');if(paused)el.pauseAnimations?.();btn.addEventListener('click',()=>{paused=!paused;paused?el.pauseAnimations?.():el.unpauseAnimations?.();btn.textContent=paused?'پخش مسیرها':'توقف مسیرها'});return ()=>{};
}
export function surfaceDiagram(){
 let s=rect(28,64,400,390,'#edf2f4')+rect(452,64,400,390,'#e1eeec');
 s+=text(228,102,'اتصال با گوشهٔ تیز','font-size="25" font-weight="800"')+text(652,102,'اتصال گرد و پیوسته','font-size="25" font-weight="800"');
 s+='<path d="M93 150V379H373" fill="none" stroke="#718c9d" stroke-width="40" stroke-linejoin="miter"/><path d="M517 150V302Q517 379 594 379H797" fill="none" stroke="#739ca8" stroke-width="40" stroke-linecap="round"/>';
 for(let i=0;i<11;i++)s+=circ(113+(i*13)%60,358-(i*9)%40,3+i%2,'#c67452');for(let i=0;i<4;i++)s+=circ(592+(i*21),350+(i%2)*4,3,'#c67452');
 s+='<path d="M170 267Q149 305 129 329" fill="none" stroke="#b56e4c" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#badarrow)"/><path d="M576 275Q556 328 640 340" fill="none" stroke="#138c9b" stroke-width="4" marker-end="url(#arrow)"/>';
 s+=text(228,422,'دسترسی دشوارتر برای نظافت','font-size="20"')+text(652,422,'نظافت پیوستهٔ آسان‌تر','font-size="20"')+text(440,504,'شکل مفهومیِ اتصال کف و دیوار؛ الزام هندسی یک مرکز خاص نیست.','font-size="19"');return S(s)
}

// Two complementary scenarios, not a quiz: a qualitative contamination pathway.
export function behaviorLab(host,{reduced=false}={}){
 let bad=false,paused=reduced;
 host.innerHTML='<div class="pills"><button class="pill active" data-beh="0">انتقال کنترل‌شده</button><button class="pill" data-beh="1">تماس آلوده</button><button class="pill" id="beh-pause">'+(paused?'پخش':'توقف')+'</button></div><div id="behavior-figure" style="flex:1;min-height:0;display:flex"></div><div class="lab-caption" id="behavior-desc"></div>';
 function draw(){
  let t=rect(25,55,830,420,bad?'#f5e9e2':'#e1efec');
  t+=text(440,88,bad?'نمونه و آلودگی در یک مسیر ناخواسته':'مرز محافظت‌شده برای انتقال نمونه','font-size="24" font-weight="780"');
  t+=rect(59,320,762,32,'#6d8c9f')+rect(120,352,640,25,'#b6c8d1');
  t+='<ellipse cx="580" cy="306" rx="147" ry="30" fill="#7299b5" stroke="#56758b" stroke-width="3"/>';
  for(let x=470;x<=690;x+=25)t+=line(x,291,x,320,'stroke="#b4cfdc" stroke-width="1.8"');
  for(let y=292;y<=318;y+=8)t+=line(450,y,705,y,'stroke="#b4cfdc" stroke-width="1.8"');
  t+=text(580,405,'نمونهٔ ویفر','font-size="20" font-weight="740"');
  if(bad){t+='<path d="M110 147Q170 118 238 157L350 233 490 268 479 301 345 281 202 234 130 216Z" fill="#d99e7f" stroke="#a26c57" stroke-width="3"/>';t+=text(235,132,'تماس بدون کنترل','font-size="22" font-weight="750"');for(let j=0;j<14;j++){let px=410+(j*23)%135,py=210+(j*37)%85;t+=circ(px,py,5+j%2,'#b66b4d');if(!paused)t+='<circle r="4" fill="#c16c4a"><animateMotion dur="'+(1.3+j*.12)+'s" repeatCount="indefinite" path="M'+px+' '+py+' L'+(500+(j*19)%110)+' 303"/></circle>'}}
  else{t+='<path d="M110 147Q170 118 238 157L350 233 470 257 469 281 348 280 202 234 130 216Z" fill="#79afa8" stroke="#488b86" stroke-width="3"/>';t+=rect(432,223,294,98,'#c8e4eb','fill-opacity=".48" stroke="#438c9e" stroke-width="4"');t+=text(240,132,'مسیر انتقال کنترل‌شده','font-size="22" font-weight="750"')+text(580,215,'محفظهٔ محافظ','font-size="19"');for(let j=0;j<10;j++)t+=circ(385+(j*19)%38,160+(j*23)%55,5,'#c1755d')}
  t+=text(440,452,'بازنمایی کیفی؛ تعداد ذرات، دادهٔ آزمایشگاهی نیست.','font-size="19"');
  host.querySelector('#behavior-figure').innerHTML=S(t);
  host.querySelector('#behavior-desc').textContent=bad?'تماس یا بازکردن غیرضروری مسیر تازه‌ای برای انتقال آلودگی می‌سازد.':'بسته‌بندی و دسترسی تأییدشدهٔ مرکز احتمال تماس ناخواسته را کاهش می‌دهد.';
  host.querySelectorAll('[data-beh]').forEach(b=>b.classList.toggle('active',+b.dataset.beh===+bad));
 }
 host.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.beh!==undefined){bad=!!+b.dataset.beh;draw()}else if(b.id==='beh-pause'){paused=!paused;b.textContent=paused?'پخش':'توقف';draw()}});draw();return()=>{};
}
export function responsibilityDiagram(){
 let s=rect(42,55,796,430,'#e7efec');
 const steps=[{x:95,c:'#49878e',t:'مجوز',en:'Access',d:'آموزش اختصاصی ابزار',icon:'M155 145h80v56h-80z M167 157h42 M167 168h42 M167 179h26 M213 191l10 9 19-22'},{x:337,c:'#9c825b',t:'ثبت',en:'Records',d:'رخداد و وضعیت نمونه',icon:'M405 145h66v70h-66z M419 160h36 M419 173h36 M419 186h36 M419 199h30'},{x:579,c:'#587a96',t:'حفاظت اطلاعات',en:'Confidentiality',d:'مجوز انتشار داده',icon:'M647 171h76v47h-76z M663 171v-13a22 22 0 0 1 44 0v13 M685 190v13'}];
 for(const q of steps){s+=rect(q.x,100,206,302,'#f8fbfc','stroke="#b6cbd2" stroke-width="2"')+'<path d="'+q.icon+'" fill="none" stroke="'+q.c+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'+text(q.x+103,270,q.t,'font-size="23" font-weight="780"')+text(q.x+103,309,q.en,'font-size="18"')+text(q.x+103,352,q.d,'font-size="17"')}
 s+=arrow(301,251,333,251)+arrow(543,251,575,251)+text(440,460,'سه مسئولیت مکمل در کار پژوهشی و صنعتی','font-size="21" font-weight="700"');return S(s)
}
