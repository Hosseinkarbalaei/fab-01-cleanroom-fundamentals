// Qualitative original motion-graphic of airborne molecular contamination.
// IBM 1991 is a documented example, not a quantitative adsorption or chemical reaction model.
const svg=(d,aria)=>'<svg class="viz-svg chemical-viz" role="img" aria-label="'+aria+'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 590"><defs><linearGradient id="chem-floor"><stop stop-color="#86b4c8"/><stop offset=".55" stop-color="#d8edf2"/><stop offset="1" stop-color="#7297ac"/></linearGradient><linearGradient id="chem-film"><stop stop-color="#bc8e53"/><stop offset=".4" stop-color="#f2d59b"/><stop offset="1" stop-color="#b77f3c"/></linearGradient><linearGradient id="chem-air" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f3fafc"/><stop offset="1" stop-color="#daf0ee"/></linearGradient><radialGradient id="chem-molecule"><stop stop-color="#f3b27a"/><stop offset="1" stop-color="#a65338"/></radialGradient><pattern id="chem-adsorb" width="27" height="23" patternUnits="userSpaceOnUse"><circle cx="13" cy="11" r="10" fill="#475e68" stroke="#b1c9c9" stroke-width="1.5"/><circle cx="10" cy="7" r="2" fill="#e0e9e7"/></pattern><marker id="chem-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5 0 7Z" fill="#187e85"/></marker></defs>'+d+'</svg>';
const T=(x,y,s,n=27,c='#254e63',bold=600,anchor='middle',dir='rtl')=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" fill="'+c+'" font-weight="'+bold+'" text-anchor="'+anchor+'" direction="'+dir+'">'+s+'</text>';
const R=(x,y,w,h,fill,stroke='#b5cdd4',rad=10)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';
const L=(path,c='#187e85',w=4,dash='')=>'<path d="'+path+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+dash+'/>';
function molecule(x,y,scale=1){return '<g transform="translate('+x+' '+y+') scale('+scale+')"><path d="M-18 9L0 0L20 10" stroke="#698d9f" stroke-width="4" fill="none"/><circle cx="0" cy="0" r="13" fill="url(#chem-molecule)" stroke="#9a5837" stroke-width="1.5"/><circle cx="-18" cy="9" r="8" fill="#76abbf" stroke="#467a90" stroke-width="1"/><circle cx="20" cy="10" r="8" fill="#76abbf" stroke="#467a90" stroke-width="1"/></g>'}
const stages=[
 ['انتقال هوابرد','انتشار گونه‌های مولکولی از یک منبع فرضی و حرکت در جریان هوا.','مادهٔ منبع می‌تواند از محیط، ابزار یا مواد فرایند باشد.'],
 ['تأثیر بر سطح','مثال مستند: باز آلی می‌تواند اسید فوتورزیست تقویت‌شده را خنثی کند.','نشانگرهای اسید و باز صرفاً نماد مکانیسم‌اند؛ شکل واکنش شیمیایی موازنه‌شده نیست.'],
 ['مهار متناسب','کاهش انتقال با انتخاب منبع کم‌آلاینده، محصورسازی و فیلتر شیمیایی مناسب.','کارایی و انتخاب رسانهٔ شیمیایی به نوع آلاینده و طراحی وابسته است.']
];
export function chemicalLab(host,{reduced=false}={}){
 let selected=0,paused=window.fabReduceMotion?.()??reduced,playingSeq=false,timer=null,dead=false;
 host.classList.add('chemical-lab','advanced');
 host.innerHTML='<div class="adv-head chemical-heading"><b>از منبع تا فوتورزیست</b><span dir="ltr">AMC / QUALITATIVE</span></div><div class="chemical-stage"></div><div class="chemical-controls"><div class="pills">'+stages.map((s,i)=>'<button class="pill" data-chem-stage="'+i+'" aria-pressed="false">'+s[0]+'</button>').join('')+'</div><div class="pills"><button class="pill" data-chem-act="pause">مکث</button><button class="pill" data-chem-act="sequence">مرور مراحل</button></div></div><div class="chemical-note" aria-live="polite"></div>';
 const stageEl=host.querySelector('.chemical-stage'),note=host.querySelector('.chemical-note');
 function draw(){
  let s=R(9,9,942,571,'#f7fbf9','#a7c9c9',14)+T(480,53,stages[selected][0],35,'#215d68',800);
  if(selected===0){
   s+=R(40,91,880,405,'url(#chem-air)','#9fc0cd')+R(66,207,240,190,'#dce5ea','#688c9e',12);
   s+='<path d="M66 207l57-40h240l-57 40Z" fill="#a3bfc9" stroke="#62879a" stroke-width="2"/><path d="M306 207l57-40v190l-57 40Z" fill="#91aebc" stroke="#62879a" stroke-width="2"/>';
   for(let i=0;i<6;i++)s+=L('M90 '+(235+i*26)+'h187','#87a7b2',3);
   s+=T(186,430,'منبع احتمالی',30,'#2a5165',750)+T(186,461,'مواد، ابزار، محیط',23,'#4a6c7a');
   s+=L('M334 291C446 140 580 125 691 245','#247f88',5,'stroke-dasharray="12 8" marker-end="url(#chem-arrow)"');
   s+=L('M371 332C516 387 665 375 781 295','#247f88',5,'stroke-dasharray="12 8" marker-end="url(#chem-arrow)"');
   // original conceptual surface
   s+='<path d="M575 280l100-70 204 0-100 70Z" fill="#e6c989" stroke="#936d38" stroke-width="2"/><path d="M575 280h204v39H575Z" fill="url(#chem-film)" stroke="#936d38" stroke-width="2"/><path d="M779 280l100-70v39l-100 70Z" fill="#ad783e" stroke="#936d38" stroke-width="2"/><path d="M575 319h204v50H575Z" fill="url(#chem-floor)" stroke="#5a879e" stroke-width="2"/><path d="M779 319l100-70v50l-100 70Z" fill="#6f9eb2" stroke="#5a879e" stroke-width="2"/>';
   s+=T(735,408,'سطح حساس',31,'#24576d',700)+T(735,443,'ویفر و پوشش سطحی',23,'#4a6d7b');
   for(let i=0;i<8;i++){const xy=[390+(i*53)%226,122+(i*43)%132];s+=molecule(xy[0],xy[1],.75)}
   for(let i=0;i<5;i++){const path='M335 '+(240+i*21)+' Q510 '+(104+i*13)+' '+(740+i*9)+' 253';s+='<g opacity="0"><set attributeName="opacity" to="1" begin="0s" fill="freeze"/>'+molecule(0,0,.7)+'<animateMotion dur="'+(2.8+i*.24)+'s" begin="'+(-i*.62)+'s" repeatCount="indefinite" path="'+path+'"/></g>'}
   s+=T(480,543,'حرکت کیفی مولکول‌ها، نه اندازه و مسیر اندازه‌گیری‌شده',24,'#496973');
  }else if(selected===1){
   s+=R(49,97,862,412,'#e0efee','#9fc2c6')+T(480,139,'مثال کیفی بر اساس مطالعهٔ IBM، ۱۹۹۱',28,'#305e70',750);
   // Isometric film and symbolic acid sites. No species structure or stoichiometry.
   s+='<path d="M123 325l166-113h553L676 325Z" fill="#f3dba7" stroke="#a47b40" stroke-width="3"/><path d="M123 325h553v65H123Z" fill="url(#chem-film)" stroke="#a47b40" stroke-width="3"/><path d="M676 325l166-113v65L676 390Z" fill="#b38751" stroke="#936d38" stroke-width="3"/><path d="M123 390h553v67H123Z" fill="url(#chem-floor)" stroke="#5b869b" stroke-width="3"/><path d="M676 390l166-113v67L676 457Z" fill="#719cad" stroke="#5b869b" stroke-width="3"/>';
   s+=T(400,368,'لایهٔ حساس فوتورزیست',29,'#603f19',750)+T(400,433,'زیرلایه',30,'#204b63',750);
   const xs=[246,357,468,579,690];xs.forEach((x,i)=>{let y=302-i%2*36;s+='<circle cx="'+x+'" cy="'+y+'" r="25" fill="'+(i===2?'#adb9bf':'#c07838')+'" stroke="'+(i===2?'#7c8d95':'#895020')+'" stroke-width="2"/>'+T(x,y+8,i===2?'×':'H⁺',25,'#fff',800,'middle','ltr')});
   for(let i=0;i<5;i++){const x=295+i*104,y=174+i%2*19;s+=molecule(x,y,.85);s+=L('M'+x+' '+(y+22)+'v49','#a76536',4,'stroke-dasharray="7 5" marker-end="url(#chem-arrow)"')}
   s+=R(108,472,742,58,'#f8f2e2','#caa86e')+T(480,510,'خنثی‌شدن بخشی از اسید: تغییر پاسخ لیتوگرافی',27,'#795122',750);
   s+=T(480,562,'بدون ادعای واکنش موازنه‌شده، مقدار یا سرعت واقعی',23,'#3f6974');
  }else{
   s+=R(44,94,872,412,'url(#chem-air)','#9fc3c8')+T(480,132,'فیلتر شیمیایی، مستقل از HEPA',30,'#245a68',750);
   // schematic cartridge: not specified filter medium unless educational example.
   s+=R(65,191,280,233,'#f1e5d2','#c4a47a')+R(378,157,201,304,'#c4d7dd','#527e92',11)+R(402,178,153,260,'url(#chem-adsorb)','#345e70',7)+R(604,191,290,233,'#e0eee7','#a3c5b4');
   s+=T(205,229,'هوای ورودی',29,'#895022',750)+T(749,229,'هوای خروجی',29,'#1f6c63',750);
   for(let i=0;i<13;i++)s+=molecule(110+(i*53)%190,267+(i*47)%128,.62);
   for(let i=0;i<4;i++)s+=molecule(646+(i*67)%184,268+(i*43)%122,.62);
   s+=L('M319 308H377','#1a8491',6,'marker-end="url(#chem-arrow)"')+L('M580 305H629','#1a8491',6,'marker-end="url(#chem-arrow)"');
   for(let i=0;i<4;i++)s+='<g opacity="0"><set attributeName="opacity" to="1" begin="0s" fill="freeze"/>'+molecule(0,0,.55)+'<animateMotion dur="'+(2.6+i*.3)+'s" begin="'+(-i*.5)+'s" repeatCount="indefinite" path="M250 '+(278+i*24)+' Q350 '+(270+i*24)+' 412 '+(278+i*24)+'"/></g>';
   s+=T(480,485,'رسانهٔ جذب شیمیایی: نمونهٔ مفهومی',26,'#2f5e73',750);
   s+=T(480,554,'تفاوت تعداد نمادها به معنای مقدار راندمان نیست',24,'#4b6d79');
  }
  stageEl.innerHTML=svg(s,stages[selected][0]);
  const svgEl=stageEl.querySelector('svg');svgEl.setCurrentTime?.(.032);if(paused)svgEl.pauseAnimations?.();
  host.querySelectorAll('[data-chem-stage]').forEach((b,i)=>{b.classList.toggle('active',i===selected);b.setAttribute('aria-pressed',String(i===selected))});
  note.innerHTML='<strong>'+stages[selected][1]+'</strong><span>'+stages[selected][2]+'</span>';
  host.querySelector('[data-chem-act=pause]').textContent=paused?'پخش حرکت':'مکث حرکت';
  host.querySelector('[data-chem-act=sequence]').textContent=playingSeq?'توقف مرور':'مرور مراحل';
  host.dataset.chemicalState=JSON.stringify({stage:selected,paused,playingSeq});
 }
 function stopSequence(){playingSeq=false;clearTimeout(timer);timer=null}
 function setStage(n){selected=n;draw()}
 function schedule(){clearTimeout(timer);if(!playingSeq||dead)return;timer=setTimeout(()=>{if(selected>=2){stopSequence();draw();return}setStage(selected+1);schedule()},2600)}
 host.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.chemStage!==undefined){stopSequence();setStage(+b.dataset.chemStage)}else if(b.dataset.chemAct==='pause'){paused=!paused;draw()}else if(b.dataset.chemAct==='sequence'){if(window.fabReduceMotion?.()){setStage((selected+1)%3);return}if(playingSeq){stopSequence();draw();return}playingSeq=true;paused=false;setStage(0);schedule()}});
 draw();return {get state(){return {paused,stage:selected,playingSeq}},pause(v){paused=!!v;if(v)stopSequence();draw()},destroy(){dead=true;stopSequence()}}
}
