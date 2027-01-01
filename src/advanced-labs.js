// Purposeful additional teaching experiments; values are synthetic unless explicitly credited.
import {countConcentration,zeroCountUpper,twoZone} from './models.mjs';
import {assets} from './embedded.js';
const c={bg:'#e7eef5',panel:'#f8fcfd',dark:'#e5f0f5',ink:'#1a3b50',muted:'#496b78',teal:'#137d75',gold:'#a25b20',warn:'#a85240',line:'#a9c5cb'};
const rect=(x,y,w,h,fill=c.panel,op='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="11" fill="'+fill+'" '+op+'/>';
const text=(x,y,s,size=27,fill=c.ink,bold=false,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+(bold?700:400)+'" text-anchor="'+anchor+'">'+s+'</text>';
const line=(x,y,x2,y2,col=c.teal,w=4,op='')=>'<path d="M'+x+' '+y+'L'+x2+' '+y2+'" stroke="'+col+'" stroke-width="'+w+'" fill="none" '+op+'/>';
const circle=(x,y,r,fill=c.teal,op='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+op+'/>';
const arrow=(x,y,x2,y2,col=c.teal)=>line(x,y,x2,y2,col,4,'marker-end="url(#adv-arrow)"');
const svg=(s,desc,w=980,h=540)=>'<svg class="viz-svg adv-viz" role="img" aria-label="'+desc+'" viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg"><defs><marker id="adv-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5 0 7Z" fill="#137d75"/></marker><pattern id="adv-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 0h32v32" stroke="#137d75" stroke-opacity=".14" fill="none"/></pattern></defs>'+s+'</svg>';
const btn=(id,label,on)=>'<button data-choice="'+id+'" class="pill '+(on?'active':'')+'" aria-pressed="'+!!on+'">'+label+'</button>';
const fix=(x,d=0)=>Number(x.toFixed(d)).toLocaleString('en-US');
const metric=(v,lab)=>'<div><b dir="ltr">'+v+'</b><small>'+lab+'</small></div>';
function mount(host,render){host.classList.add('advanced');let stop=render();return ()=>{if(typeof stop==='function')stop();host.classList.remove('advanced')}}
function staticStage(host,s){host.classList.add('advanced');host.innerHTML=s;return()=>host.classList.remove('advanced')}

export function esaLab(host){let on=false;return mount(host,()=>{function draw(){
 let d=rect(12,12,467,512,'#e2f0e9','stroke="#b2c8c4"')+rect(501,12,467,512,'#f0e5f4','stroke="#cebed8"');
 d+=text(245,60,'جذب ذرهٔ باردار (ESA)',32,c.ink,true)+text(735,60,'تخلیهٔ بار (ESD)',32,c.ink,true)+text(245,98,'Electrostatic attraction',22,c.teal)+text(735,98,'Electrostatic discharge',22,c.teal);
 for(let k=0;k<5;k++){let x=70+k*80,y=140+(k%2)*55;d+=circle(x,y,13,'#aa6e43')+text(x,y+7,'−',19,'#ffffff',true);d+=line(x,y+22,x+8,340,on?c.line:c.teal,2,'stroke-dasharray="7 7"')+circle(on?x+8:x+12,on?y+28:340,9,on?c.muted:c.red)+text(x+7,365,'+',27,on?c.muted:c.gold,true)}
 d+=text(245,119,'ذرهٔ باردار',23,c.muted)+rect(106,286,278,39,'#e2f0e9')+text(245,313,on?'جذب کمتر':'مسیر جذب به سطح',23,c.teal,true);
 d+=rect(47,390,390,32,'#87b6c2')+text(245,453,'سطح حساس به بار',27,c.ink,true);
 d+=rect(546,346,376,53,'#94b8c9')+rect(657,276,160,67,'#82b3cc')+rect(676,290,122,40,'#cfe3ef');
 for(let x=675;x<=800;x+=25)d+=LChip(x,343,x,361);
 for(let x=690;x<=785;x+=24)d+=line(x,296,x,324,'#856b9f',3);
 d+=text(765,152,'تراشه و مسیرهای رسانا',22,c.muted,true);
 d+=circle(594,197,37,'#89aab2')+line(594,237,682,282,'#89aab2',24,'stroke-linecap="round"');
 if(!on)d+='<path d="M682 251l29 -21 -12 22 35 -5 -21 22 43 -5" stroke="'+c.gold+'" stroke-width="6" fill="none"/>'+text(735,452,'پالس کوتاه بار',27,c.warn,true);
 else d+=line(600,244,600,409,c.teal,4)+line(564,409,636,409,c.teal,4)+line(576,420,624,420,c.teal,4)+line(588,431,612,431,c.teal,4)+text(735,452,'کنترل مسیر تخلیه',27,c.teal,true);
 d+=text(490,516,'مفهومی؛ نه مدل میدان یا پالس اندازه‌گیری‌شده',20,c.muted);
 host.innerHTML='<div class="adv-head">مقایسهٔ دو مکانیسم، دو اقدام متفاوت</div><div class="adv-graphic">'+svg(d,'مقایسه جذب ذرات الکترواستاتیکی و تخلیه بار')+'</div><div class="pills">'+btn('raw','بار کنترل‌نشده',!on)+btn('control','نمای کنترل بار',on)+'</div><div class="lab-caption">'+(on?'کاهش بار روی مواد رسانا و کنترل سطوح یا مواد نارسانا باید طبق برنامهٔ مرکز انجام شود.':'جذب ذره می‌تواند قبل از تخلیه رخ دهد؛ تخلیهٔ ناگهانی نیز ممکن است آسیب نهفته ایجاد کند.')+'</div>';
 host.querySelectorAll('button[data-choice]').forEach(b=>b.onclick=()=>{on=b.dataset.choice==='control';draw()})}draw()})}
function LChip(x,y,x2,y2){return line(x,y,x2,y2,c.gold,3)}

export function samplingMapLab(host){let liters=10;const raw=[2100,1400,4800,0],names=['نزدیک ورود','جوار ابزار','نقطهٔ حساس','مسیر برگشت'];
 return mount(host,()=>{function draw(){
 const counts=raw.map(n=>Math.round(n*liters/1000));const concentrations=counts.map(n=>countConcentration(n,liters));const pooled=countConcentration(counts.reduce((a,b)=>a+b,0),liters*4);const max=Math.max(...concentrations),loc=concentrations.indexOf(max);
 let d=rect(10,10,960,520,'#fdfdfb')+rect(24,20,932,406,'#e6eff0','stroke="#a8bec9" stroke-width="3"');
 // Walls, entrance vestibule and equipment footprints; entirely conceptual floor plan.
 d+=rect(40,42,405,171,'#e2f0e8')+rect(535,42,405,171,'#e1eaf6')+rect(40,235,405,171,'#e7e9ec')+rect(535,235,405,171,'#f8e5da');
 d+=rect(456,32,68,380,'#ffffff');d+=line(490,405,490,38,'#8cb3bd',3,'stroke-dasharray="8 8"');
 d+=rect(573,47,127,54,'#bfd3e5')+rect(775,47,127,54,'#bfd3e5')+rect(775,350,127,44,'#e1bea6')+rect(66,352,120,43,'#c1cbd2');
 const positions=[[245,129],[735,152],[735,309],[245,309]];
 for(let i=0;i<4;i++){let [x,y]=positions[i],hi=i===loc;
 d+=circle(x-112,y-42,18,hi?c.warn:c.teal)+text(x-112,y-34,String(i+1),22,'#fff',true)+text(x+8,y-37,names[i],28,c.ink,true)+text(x,y+7,fix(concentrations[i])+' /m³',34,hi?c.warn:c.teal,true)+text(x,y+39,'n = '+counts[i]+' · V = '+liters+' L',22,c.muted);
 }
 d+=text(490,447,'شماتیک مسیر و مکان‌های نمونه‌برداری؛ بدون مقیاس',18,c.muted);
 d+=text(490,482,'میانگین تجمعی پایین، نقطهٔ بالا را پنهان می‌کند.',28,c.gold,true)+text(490,514,'نمونهٔ ساختگی برای فهم مکان و حجم؛ طرح نمونه‌برداری استاندارد نیست.',20,c.muted);
 host.innerHTML='<div class="adv-head">چهار مکان فرضی / ذرات با اندازهٔ حداقل ۰٫۵ میکرومتر</div><div class="adv-graphic">'+svg(d,'نقشه مفهومی چهار نقطه نمونه گیری')+'</div><div class="pills">'+[1,10,100].map(n=>btn(n,n+' L',n===liters)).join('')+'</div><div class="adv-metrics">'+metric(fix(pooled)+' /m³','میانگین محاسباتی')+metric(fix(max)+' /m³','بیشترین مقدار مکانی')+metric(fix(zeroCountUpper(liters),1)+' /m³','کران یک‌طرفه ۹۵٪ اگر شمارش صفر')+'</div>';
 host.querySelectorAll('button[data-choice]').forEach(b=>b.onclick=()=>{liters=+b.dataset.choice;draw()})}draw()})}

export function monitorDecisionLab(host){let scenario='single';return mount(host,()=>{function draw(){
 const repeated=scenario==='trend';let d=rect(12,12,956,516);
 d+=rect(310,26,360,84,c.dark,'stroke="'+c.gold+'" stroke-width="2"')+text(490,79,repeated?'افزایش تکرارشونده':'نمونهٔ منفرد مشکوک',32,c.gold,true);
 d+=arrow(490,111,490,149)+rect(200,150,580,83,c.dark)+text(490,185,'صحت نمونه و شرایط ثبت را بررسی کنید',31,c.ink,true)+text(490,217,'موقعیت، حجم، زمان و وضعیت اتاق',23,c.muted);
 d+=arrow(490,234,490,269)+rect(269,271,442,74,'#d6e9f5')+text(490,316,'ارزیابی بر اساس طرح پایش مصوب',28,c.ink,true);
 d+=line(490,345,490,377,c.teal,3)+line(490,377,248,377,c.teal,3)+line(490,377,732,377,c.teal,3)+arrow(248,377,248,404)+arrow(732,377,732,404);
 d+=rect(42,405,412,102,repeated?c.dark:'#d5eee6','stroke="'+(!repeated?c.teal:c.line)+'" stroke-width="2"')+text(248,446,'ثبت و بررسی انحراف',29,c.ink,true)+text(248,483,'تکرار طبق برنامهٔ محل',23,c.muted);
 d+=rect(526,405,412,102,repeated?'#f4dec7':c.dark,'stroke="'+(repeated?c.gold:c.line)+'" stroke-width="2"')+text(732,446,'اطلاع به مسئول و بررسی علت',28,c.ink,true)+text(732,483,'اقدام فقط طبق رویه مصوب',22,c.muted);
 host.innerHTML='<div class="adv-head">نمونهٔ آموزشی از درخت تصمیم پایش</div><div class="adv-graphic">'+svg(d,'درخت تصمیم کیفی برای پایش')+'</div><div class="pills">'+btn('single','یک نتیجهٔ مشکوک',!repeated)+btn('trend','روند افزایشی تکرار شونده',repeated)+'</div><div class="lab-caption">حد هشدار و اقدام، تناوب و مسئولیت‌ها از طرح ریسک‌محور همان مرکز تعیین می‌شوند.</div>';
 host.querySelectorAll('button[data-choice]').forEach(b=>b.onclick=()=>{scenario=b.dataset.choice;draw()})}draw()})}

export function doorTransientLab(host){let seconds=60;return mount(host,()=>{function draw(){
 const cfg={volumeA:100,volumeB:60,initialA:1200,initialB:16000,sourceA:30000,sourceB:250000,recircA:100,recircB:40,etaA:.9997,etaB:.9997,exchange:3,doorExchange:60,doorStart:2,doorEnd:2+seconds/60,speed:1,duration:8,dt:.05};
 const caseOpen=twoZone(cfg),closed=twoZone({...cfg,doorExchange:0}),mx=Math.max(...caseOpen.rows.map(x=>x.a),...closed.rows.map(x=>x.a),3500),hi=Math.ceil(mx/1000)*1000;
 const X=95,Y=50,W=790,H=370,xx=t=>X+W*t/8,yy=v=>Y+H*(1-v/hi);
 let d=rect(12,12,956,516)+rect(xx(2),Y,Math.max(2,xx(2+seconds/60)-xx(2)),H, '#c28a47','fill-opacity=".16"');
 for(let i=0;i<=4;i++){let y=Y+i*H/4;d+=line(X,y,X+W,y,c.line,1.5,'stroke-dasharray="3 6"')+text(X-9,y+8,fix(hi*(1-i/4)),21,c.muted,false,'end')}
 for(let i=0;i<=8;i+=2){let x=xx(i);d+=line(x,Y+H,x,Y+H+8,c.muted,2)+text(x,Y+H+35,String(i),22,c.muted)}
 d+=line(X,Y,X,Y+H,c.muted,2)+line(X,Y+H,X+W,Y+H,c.muted,2)+text(X,Y-15,'Cₐ /m³',23,c.ink,true,'start')+text(X+W,Y+H+64,'min',22,c.muted,false,'end');
 const path=(rows,key,col,dash='')=>'<path d="'+rows.map((r,i)=>(i?'L':'M')+xx(r.t).toFixed(2)+' '+yy(r[key]).toFixed(2)).join(' ')+'" fill="none" stroke="'+col+'" stroke-width="4" '+(dash?dash:'pathLength="1" data-line-motion')+'/>';
 d+=path(closed.rows,'a',c.teal,'stroke-dasharray="8 8"')+path(caseOpen.rows,'a',c.gold)+line(190,492,255,492,c.teal,4,'stroke-dasharray="8 8"')+text(273,500,'مرز بسته',23,c.muted,false,'start')+line(566,492,628,492,c.gold,4)+text(646,500,'تبادل اضافه',23,c.muted,false,'start');
 host.innerHTML='<div class="adv-head">غلظت ناحیهٔ A — حجم‌های فرضی ۱۰۰ و ۶۰ متر مکعب</div><div class="adv-graphic">'+svg(d,'نمودار گذرای غلظت در مدل دو ناحیه ای بر اساس مدت بازشدن مرز')+'</div><div class="pills">'+[0,30,60,120].map(n=>btn(n,n===0?'بسته':n+' s',n===seconds)).join('')+'</div><div class="adv-metrics">'+metric(fix(Math.max(...caseOpen.rows.map(x=>x.a)))+' /m³','قلهٔ A با تبادل اضافه')+metric(fix(Math.max(...closed.rows.map(x=>x.a)))+' /m³','قلهٔ A در مرز بسته')+metric(seconds+' s','طول پالس آموزشی')+'</div>';
 host.querySelectorAll('button[data-choice]').forEach(b=>b.onclick=()=>{seconds=+b.dataset.choice;draw()})}draw()})}

export function ffuEvidenceLab(host){
 const d=rect(8,8,480,504,c.panel)+rect(28,26,440,350,c.dark)+rect(100,54,295,95,'#416c7e')+text(247,109,'واحد فن‌ـ‌فیلتر',30,c.ink,true)+arrow(247,151,247,217)+rect(130,219,235,64,'#cde7eb')+text(247,261,'Δp',38,c.gold,true)+arrow(247,286,247,342)+text(247,362,'Q',37,c.teal,true)+text(247,423,'توان ورودی P',30,c.ink,true)+text(247,470,'شاخص انرژی: P / Q',29,c.gold,true);
 host.classList.add('advanced');host.innerHTML='<div class="adv-head">سنجش یک تجهیز واقعی، جدا از طبقه‌بندی کل اتاق</div><div class="adv-evidence"><figure><img src="'+assets.photos['lbl-ffu-rig']+'" alt="عکس مستند آزمایش فن‌ـ‌فیلتر در آزمایشگاه"><figcaption>سامانه آزمون FFU، Berkeley Lab / LBNL-61684 (2007)، صفحهٔ PDF 46</figcaption></figure><div>'+svg(d,'شماتیک مفهومی اندازه گیری دبی، اختلاف فشار و توان',500,520)+'</div></div><div class="pills"><button class="pill" data-ffu-photo aria-pressed="false">بزرگ کردن عکس آزمایشگاه</button></div><div class="lab-caption">در یک تست عملکرد، دبی و توان در نقطهٔ کار گزارش می‌شوند؛ نسبت توان به دبی یک شاخص انرژی است.</div>';const b=host.querySelector('[data-ffu-photo]'),grid=host.querySelector('.adv-evidence');b.onclick=()=>{const on=grid.classList.toggle('photo-zoom');b.setAttribute('aria-pressed',String(on));b.textContent=on?'نمای عکس و شماتیک':'بزرگ کردن عکس آزمایشگاه'};return ()=>host.classList.remove('advanced')
}

export function contaminationPathsLab(host){let mode='person';return mount(host,()=>{function draw(){
 let person=mode==='person',d=rect(12,12,956,516);
 d+=rect(35,64,294,330,c.dark)+rect(350,64,228,330,'#dfe9f7')+rect(599,64,345,330,c.dark);
 d+=text(182,106,person?'منبع انسانی':'نمونه / ماده',31,c.ink,true)+text(464,106,'مرز انتقال',30,c.teal,true)+text(771,106,'سطح حساس',31,c.ink,true);
 if(person){d+=circle(179,174,34,'#9abec8')+rect(131,211,97,111,'#709bab')+line(157,325,147,365,c.muted,11,'stroke-linecap="round"')+line(201,325,211,365,c.muted,11,'stroke-linecap="round"')}
 else{d+=rect(80,158,204,142,'#476c79')+rect(109,181,147,89,c.panel)+circle(182,225,37,'#a4bac4')+text(182,347,'ظرف و تماس',24,c.muted)}
 for(let i=0;i<12;i++)d+=circle(248+(i*43)%98,146+(i*37)%190,5,c.gold);
 d+=arrow(320,230,372,230)+line(470,143,470,343,c.teal,9,'stroke-dasharray="7 6"')+text(460,367,person?'پوشش و رفتار':'پاک‌سازی تأییدشده',22,c.ink,true)+arrow(557,230,620,230);
 d+=rect(640,276,260,42,'#699aaa');for(let x=660;x<876;x+=26)d+=line(x,279,x,315,c.line,2);for(let i=0;i<7;i++)d+=circle(648+(i*39)%231,259+(i*17)%18,4,c.gold);
 d+=text(771,356,'نمونهٔ ویفر',25,c.ink,true)+text(490,449,person?'پوشش کنترل آلودگی، حرکت و دسترسی درست':'ظرف سازگار، مسیر ورود و روش انتقال مصوب',29,c.gold,true)+text(490,495,'فلش‌ها مسیر احتمال انتقال را نشان می‌دهند؛ مقدار یا احتمال اندازه‌گیری نشده است.',19,c.muted);
 host.innerHTML='<div class="adv-head">مسیر انتقال آلودگی و نقاط قطع زنجیره</div><div class="adv-graphic">'+svg(d,'نقشه مسیر انتقال آلودگی از فرد یا ماده')+'</div><div class="pills">'+btn('person','مسیر افراد',person)+btn('material','مسیر مواد',!person)+'</div><div class="lab-caption">مرز و کنترل با توجه به ماده، کاربر و فرایند در SOP محلی تعریف می‌شود.</div>';
 host.querySelectorAll('button[data-choice]').forEach(b=>b.onclick=()=>{mode=b.dataset.choice;draw()})}draw()})}

export const advancedLabs={'esa-esd':esaLab,'sampling-map':samplingMapLab,'monitor-response':monitorDecisionLab,'door-transient':doorTransientLab,'ffu-evidence':ffuEvidenceLab,'contamination-paths':contaminationPathsLab};
