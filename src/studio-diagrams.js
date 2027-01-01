// FAB Lab system, v2. Vector figures use a consistent 980 × 600 field.
// Only documented values and explicitly hypothetical geometry are represented.
const c={navy:'#e4f1f1',dark:'#f5faf9',panel:'#fdfdfa',panel2:'#e4eff7',aqua:'#147c76',teal:'#1c827b',amber:'#a56624',ivory:'#193d54',muted:'#426473',line:'#9cbcc7',blue:'#93bbd8',red:'#ad5845'};
const R=(x,y,w,h,fill,opt='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="10" fill="'+fill+'" '+opt+'/>';
const L=(x1,y1,x2,y2,color=c.aqua,w=4,opt='')=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+color+'" stroke-width="'+w+'" fill="none" '+opt+'/>';
const C=(x,y,r,fill,opt='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+opt+'/>';
const T=(x,y,v,size=28,fill=c.ivory,bold=false,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+(bold?700:400)+'" text-anchor="'+anchor+'">'+v+'</text>';
const A=(x,y,x2,y2)=>L(x,y,x2,y2,c.aqua,4,'marker-end="url(#lab-arrow)"');
const svg=(body,label,w=980,h=600)=>'<svg class="viz-svg studio-viz" role="img" aria-label="'+label+'" viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg"><defs><marker id="lab-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5 0 7Z" fill="#147c76"/></marker><pattern id="lab-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 0h40v40" stroke="#147c76" stroke-opacity=".12" fill="none"/></pattern></defs>'+body+'</svg>';
const panel=(x,y,w,h)=>R(x,y,w,h,c.panel,'stroke="'+c.line+'" stroke-width="1.5"');
export function scaleStudio(particle=.5,featureNm=10){
 const feature=featureNm/1000,ratio=particle/feature;
 let s=R(8,8,964,355,c.navy)+R(18,18,944,335,'url(#lab-grid)');
 const X=84,W=825,Y=245,xx=v=>X+(Math.log10(v)+2)/4*W;
 s+=T(44,54,'LOG SCALE',26,c.aqua,true,'start');
 s+=T(740,55,'ذرهٔ فرضی نسبت به ویژگی ساخت',31,c.ivory,true);
 s+=L(X,Y,X+W,Y,c.aqua,4);
 for(let i=0;i<5;i++){const x=X+W*i/4;s+=L(x,Y-13,x,Y+15,c.aqua,3)+T(x,Y+52,['0.01','0.1','1','10','100'][i]+' µm',28,c.ivory,true);}
 const px=xx(particle),fx=xx(feature),mid=(px+fx)/2,rr=Math.min(48,Math.max(24,26+particle*16));
 s+=C(px,113,rr,c.amber,'stroke="#84511f" stroke-width="2"')+T(px,64,particle+' µm',32,c.ivory,true)+L(px,113+rr,px,Y,c.amber,3,'stroke-dasharray="7 5"');
 s+=L(fx,190,fx,Y,'#2b7699',4,'stroke-dasharray="8 5"')+R(fx-10,Y-5,20,10,'#2b7699')+T(fx,Y+93,featureNm+' nm',28,'#1c577d',true);
 s+=A(Math.min(fx,px),190,Math.max(fx,px),190)+R(mid-74,153,148,35,'#f5dfc4','stroke="#d69f61"')+T(mid,180,Number(ratio.toFixed(2))+'×',32,c.amber,true);
 s+=T(740,150,'بزرگ‌نمایی نمادین',25,c.muted)+T(740,183,'مقیاس هندسی واقعی نیست',21,c.muted);
 return svg(s,'مقایسهٔ لگاریتمی طول؛ نسبت '+ratio.toFixed(2)+' برابر',980,374);
}
export function contaminantsStudio(){
 const p=[['ذرات معلق','PARTICLES','نقص هندسی الگو','#dcefe9',c.aqua],['مولکول‌های هوا','AMC','جذب روی سطح حساس','#f8e7da',c.red],['الکترواستاتیک','ESD / ESA','آسیب اتصال یا جذب ذره','#e5e4f4','#6f529a']];
 let s='';p.forEach(([fa,en,desc,fill,col],i)=>{let x=962-i*475;
 s+=R(x,15,428,409,fill,'stroke="#b1c4ce" stroke-width="1.5"')+T(x+214,59,fa,37,c.ivory,true)+T(x+214,97,en,23,col,true)+R(x+17,119,394,218,'#fdfefd')+T(x+214,389,desc,27,c.muted,true);
 if(i===0){s+=R(x+36,277,355,34,'#a9c1ce')+R(x+36,258,355,17,'#91c5d3');
  for(let j=0;j<5;j++){let q=x+47+j*70;if(j===2){s+=R(q,221,23,36,'#bf8234')+R(q+36,221,23,36,'#bf8234')}else s+=R(q,221,58,36,'#bf8234')}
  s+=C(x+216,222,37,'#bb654f','stroke="#904633" stroke-width="2"')+L(x+216,186,x+216,159,c.red,2)+T(x+216,154,'ذره و اختلال مسیر',26,c.red,true);
 }else if(i===1){s+=R(x+35,284,358,27,'#b6c9d3')+R(x+35,267,358,15,'#d4a46a');
  for(let j=0;j<6;j++){let px=x+58+j*60,py=172+(j%3)*17;s+=L(px,py,px+18,py-15,c.muted,3)+C(px,py,12,c.red)+C(px+18,py-15,8,c.aqua)+L(px+7,py+13,px+7,261,c.red,2,'stroke-dasharray="4 5"')+C(px+7,261,7,c.red)}
  s+=T(x+214,144,'جذب شیمیایی نمونه',25,c.muted,true);
 }else{s+=R(x+42,269,342,40,'#a5b8ca')+R(x+130,225,168,39,'#8aacc6')+R(x+178,188,70,36,'#e7b36c');
  s+=L(x+212,176,x+212,145,'#6f529a',3)+T(x+290,150,'مسیر تخلیه',24,'#65458e',true)+L(x+212,179,x+233,204,'#ad5845',5)+L(x+233,204,x+212,230,'#ad5845',5)+T(x+65,191,'+',37,'#6f529a',true)+T(x+365,191,'−',37,'#6f529a',true)+L(x+95,180,x+168,180,'#6f529a',2,'stroke-dasharray="6 5"')}
 });
 return svg(s,'سه مکانیسم مفهومی: اختلال الگو، جذب مولکولی و تخلیه',1400,440);
}
export function standardsStudio(){
 const q=[
 ['1999','ISO 14644-1','انتشار نخست'],['2001','FED-STD-209E','لغو فدرال'],['2015','ISO 14644-1 / 2','طبقه‌بندی / پایش'],
 ['2019','ISO 14644-16','بهره‌وری انرژی'],['2021','ISO 14644-17','نرخ رسوب ذره'],['2022','ISO 14644-4 / 8–10','طراحی / آلودگی'],
 ['2023','ISO 14644-18','اقلام مصرفی'],['2025','ISO 14644-5','عملیات'],['2026','ISO 14644-13 / 14 / 15','سطح / تجهیزات / مواد']];
 const pos=[[165,106],[490,106],[815,106],[815,304],[490,304],[165,304],[165,502],[490,502],[815,502]];
 let s='';for(let i=1;i<pos.length;i++){let [x,y]=pos[i-1],[x2,y2]=pos[i];if(y===y2)s+=A(x+(x2>x?142:-142),y,x2+(x2>x?-142:142),y);else s+=A(x,y+83,x2,y2-83)}
 q.forEach(([year,label,desc],i)=>{let [x,y]=pos[i],co=i===8?'#a05b20':i>=6?'#745091':c.aqua;s+='<g data-timeline-node style="--node-delay:'+i*55+'ms">'+R(x-145,y-79,290,159,i===8?'#f4dfc5':i>=6?'#ece3f3':'#f7fcf9','stroke="'+(i===8?'#c1884d':'#b6cece')+'" stroke-width="2"')+T(x,y-23,year,43,co,true)+T(x,y+15,label,i===8?21:24,c.ivory,true)+T(x,y+54,desc,23,c.muted,true)+'</g>'});
 return svg(s,'خط زمان مستند استانداردهای ISO 14644 و FED-STD، شامل بخش‌های ۱۳ تا ۱۵ و ۱۶ تا ۱۸');
}
export function statesStudio(){
 const q=[['ساخته‌شده','AS-BUILT','فضا نصب شده'],['حالت سکون','AT-REST','ابزار نصب شده، بدون افراد'],['بهره‌برداری','OPERATIONAL','افراد و فرایند در وضعیت توافقی']];
 let s='';q.forEach(([fa,en,desc],i)=>{let y=12+i*197;s+=panel(14,y,950,181)+R(30,y+16,380,150,'#dbe9e8')+L(55,y+145,385,y+145,c.line,3);
 if(i){s+=R(76,y+82,108,63,'#7cabb6')+R(248,y+67,110,78,'#adc5ca')+R(266,y+80,70,29,c.dark);if(i===2)s+=C(219,y+87,12,c.ivory,'stroke="#456e80" stroke-width="2"')+R(208,y+100,22,36,c.ivory)+L(212,y+135,207,y+145,c.line,4)+L(224,y+135,229,y+145,c.line,4)}
 s+=T(688,y+55,en,26,c.aqua,true)+T(688,y+105,fa,34,c.ivory,true)+T(688,y+147,desc,24,c.muted);
 });return svg(s,'سه وضعیت اندازه‌گیری');
}
export function opticalStudio(step=0){
 let s='';const p=[[170,'ورود نمونهٔ هوا','SAMPLE INLET'],[490,'پراکندگی نور','LIGHT SCATTERING'],[810,'آشکارساز / شمارنده','COUNTER']];
 for(const [i,[x,fa,en]] of p.entries()){s+=R(x-146,34,292,365,i===step?'#d9eee9':'#f9fbfa','stroke="'+(i===step?'#147c76':'#a8bfcc')+'" stroke-width="'+(i===step?3:1.4)+'"')+T(x,88,fa,28,c.ivory,true)+T(x,125,en,21,c.aqua,true)}
 for(let i=0;i<24;i++)s+=C(52+(i*37)%235,166+(i*53)%200,i%4+3,i%2?c.aqua:c.amber);
 s+=L(352,260,626,260,c.amber,9)+C(490,260,19,c.ivory)+L(490,260,544,179,c.amber,4,'stroke-dasharray="6 5"')+R(529,163,30,30,c.aqua);
 s+=R(690,175,240,153,c.dark)+T(810,243,'n / V',62,c.amber,true)+T(810,291,'غلظت ذرات',30,c.ivory,true);
 s+=(step===0?'<path d="M72 185h182" stroke="#147c76" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#lab-arrow)"/>':step===1?'<circle cx="490" cy="260" r="38" fill="none" stroke="#a56624" stroke-width="4" stroke-dasharray="5 6"/>':'<path d="M710 343h32l10 -22 12 22h33l10 -34 12 34h73" fill="none" stroke="#147c76" stroke-width="4"/>')+A(316,260,344,260)+A(636,260,664,260)+panel(34,437,912,128)+T(490,486,'تعداد پالس‌ها ÷ حجم نمونه',36,c.ivory,true)+T(490,534,'طبقه‌بندی اندازه از دامنهٔ پاسخ کالیبره‌شده',25,c.muted);
 return svg(s,'شماتیک شمارنده ذره بر اساس پراکندگی نور');
}
export function utilitiesStudio(){
 // Edge layer first. Lines terminate at external node ports, not inside the central text.
 const q=[['هوا','AIR','جریان و فیلتراسیون',182,115],['آب','UPW','پاکیزگی فرایند',490,83],['گاز','GAS','توزیع کنترل‌شده',798,115],['خلأ','VACUUM','محفظه ابزار',798,492],['خروج','EXHAUST','مهار و خروج',182,492]];
 let s=R(10,10,960,580,c.navy)+R(20,20,940,560,'url(#lab-grid)');
 const lines=[[270,155,351,255],[490,139,490,221],[710,155,629,255],[719,449,629,357],[261,448,351,357]];
 for(let [x,y,x2,y2] of lines)s+=L(x,y,x2,y2,c.aqua,4,'stroke-dasharray="8 6"');
 for(let [fa,en,desc,x,y] of q){s+=panel(x-131,y-61,262,122)+T(x,y-18,fa,32,c.ivory,true)+T(x,y+17,en,24,c.aqua,true)+T(x,y+48,desc,20,c.muted)}
 // Opaque central panel drawn LAST, so its labels are never intersected.
 s+=R(315,221,350,167,'#d7e9f4','stroke="#147c76" stroke-width="3"')+T(490,286,'ابزار فرایند',48,c.ivory,true)+T(490,340,'PROCESS TOOL',30,c.aqua,true);
 return svg(s,'شبکهٔ زیرساخت ابزار فرایند؛ خطوط اتصال در بیرون مرکز متوقف می‌شوند');
}
export function responsibilityStudio(){
 const q=[['مجوز','ACCESS','آموزش اختصاصی ابزار','✓'],['ثبت','RECORDS','رخداد و وضعیت نمونه','≡'],['حفاظت اطلاعات','CONFIDENTIALITY','مجوز انتشار داده','⌑']];
 let s='';q.forEach(([fa,en,d,icon],i)=>{let y=12+i*197;s+=R(14,y,950,181,['#dcedea','#f5e7d3','#deebf4'][i],'stroke="#a8bdca"')+C(160,y+90,63,['#327f7c','#9b774e','#537d91'][i])+T(160,y+111,icon,65,'#ffffff',true)+T(645,y+55,fa,34,c.ivory,true)+T(645,y+95,en,26,c.aqua,true)+T(645,y+141,d,26,c.muted)});
 return svg(s,'سه مسئولیت مکمل');
}
export function operationStudio(){
 let s='';const q=[['آمادگی','AUTHORIZATION',180,100],['حین کار','SOP & CONTROL',800,100],['وضعیت غیرعادی','STOP / REPORT',800,500],['پس از کار','CLEAN / LOG',180,500]];
 s+=A(310,100,670,100)+A(800,160,800,440)+A(670,500,310,500)+A(180,440,180,160);
 for(const [fa,en,x,y] of q){s+=panel(x-138,y-70,276,140)+T(x,y-3,fa,31,c.ivory,true)+T(x,y+38,en,24,c.aqua,true)}
 s+=R(305,205,370,190,'#d7e9f4','stroke="#147c76" stroke-width="3"')+T(490,286,'کنترل عملیات',40,c.ivory,true)+T(490,350,'ISO 14644-5',30,c.amber,true);
 return svg(s,'چرخهٔ کنترل عملیات');
}
export function summaryStudio(){
 const q=[['منبع','SOURCE','انسان، مواد و فرایند','#b85c32','#f6e0ca'],['مهار','CONTROL','پوشش، فیلتر و جداسازی','#147c76','#d5eee7'],['اندازه‌گیری','MEASURE','مکان، حجم و روند','#3b76a2','#dceaf8'],['تکرارپذیری','REPEATABILITY','کنترل و ثبت عملیات','#7352a0','#eee4f7']];
 let s=R(10,10,1380,405,'#f9fcfa')+T(700,45,'چرخهٔ کنترل آلودگی در ساخت',34,c.ivory,true);
 // Match right-to-left Persian narrative columns: source -> control -> measurement -> repeatability.
 const Y=139,xs=[1225,875,525,175];
 for(let i=0;i<3;i++)s+=A(xs[i]-82,Y,xs[i+1]+82,Y);
 q.forEach(([fa,en,d,co,fill],i)=>{let x=xs[i];s+=C(x,Y,72,fill,'stroke="'+co+'" stroke-width="3"')+T(x,Y+18,String(i+1).padStart(2,'0'),60,co,true)+T(x,Y+114,fa,34,c.ivory,true)+T(x,Y+148,en,19,co,true)+T(x,Y+178,d,24,c.muted,true)});
 s+='<path d="M175 330v18h1050v-18" fill="none" stroke="#147c76" stroke-width="3" stroke-dasharray="8 5" marker-end="url(#lab-arrow)"/>';
 s+=R(370,362,660,43,'#dbece7','stroke="#9dcbbf" stroke-width="2"')+T(700,392,'بازخورد داده به کنترل عملیات',26,c.ivory,true);
 return svg(s,'چرخهٔ کنترل آلودگی و بازخورد فرایند',1400,425);
}
export const studioStatic={size:scaleStudio,contaminants:contaminantsStudio,standards:standardsStudio,states:statesStudio,monitor:opticalStudio,utilities:utilitiesStudio,responsibility:responsibilityStudio,operation:operationStudio,summary:summaryStudio};

export function environmentalStudio(){
 const nodes=[['دما','THERMAL','رانش حرارتی',140,115,'#d9eaf8'],['رطوبت','HUMIDITY','مواد و بار سطح',490,80,'#d9f0e9'],['ارتعاش','VIBRATION','پایداری ابزار',840,115,'#eee3f4'],['میدان','ELECTRIC FIELD','حساسیت اندازه‌گیری',820,485,'#e9e3f5'],['نور','LIGHT','حساسیت مواد',160,485,'#f8e6c9']];
 let d=R(10,10,960,580,'#f7fbfd');
 for(const [x,y,x2,y2] of [[250,155,350,254],[490,136,490,211],[730,155,630,254],[727,445,630,360],[250,445,350,360]])d+=L(x,y,x2,y2,'#648ca3',3,'stroke-dasharray="7 6"');
 nodes.forEach(([fa,en,desc,x,y,fill])=>{d+=R(x-125,y-63,250,126,fill,'stroke="#a9bfcb" stroke-width="1.4"')+T(x,y-22,fa,33,c.ivory,true)+T(x,y+13,en,21,c.aqua,true)+T(x,y+46,desc,21,c.muted)});
 d+=R(310,211,360,181,'#dcecf6','stroke="#285f9a" stroke-width="3"')+T(490,276,'شرایط محیطی',42,c.ivory,true)+T(490,325,'PROCESS STABILITY',26,'#285f9a',true)+T(490,365,'وابسته به ابزار و فرایند',25,c.muted);
 return svg(d,'عوامل محیطی اثرگذار بر فرایند و ابزار');
}
