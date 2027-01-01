// Ideal resistor-only RC educational approximation inspired by standardized HBM
// C=100 pF and R=1.5 kΩ. NO actual JS-001 waveform or device model/qualification.
const C=100e-12,R=1500;
export function hbmSample(V,tNs){
 if(!Number.isFinite(V)||V<0||!Number.isFinite(tNs)||tNs<0)throw RangeError('positive finite model inputs');
 const tau=R*C;const v=V*Math.exp(-tNs*1e-9/tau);
 return {tauNs:tau*1e9,voltageV:v,currentMA:1000*v/R,energyUJ:.5*C*v*v*1e6,initialEnergyUJ:.5*C*V*V*1e6};
}
export function hbmLab(host,{reduced=false}={}){
 const modes={current:'جریان مدل',voltage:'ولتاژ خازن',energy:'انرژی باقی‌مانده'};
 let V=100,mode='current',time=150,playing=false,raf=0,start=0,disposed=false;
 const title='پاسخ گذرای RC به تخلیهٔ فرضی';
 host.classList.add('research-lab','hbm-lab');
 host.innerHTML='<div class="research-head"><b>'+title+'</b><small dir=ltr>HBM-INSPIRED • ideal RC model</small></div><div class="research-stage hbm-stage"></div><div class="research-tabs hbm-tabs"></div><div class="research-selection hbm-v"></div><div class="hbm-time-control"><button type="button" class="pill research-control" data-hbm="play">پخش گذرا</button><input aria-label="زمان در نانوثانیه" class="hbm-time" type="range" min="0" max="750" step="5" value="150"><output class="hbm-time-value" dir=ltr>150 ns</output></div><div class="research-caption">خازن و مقاومت از مدل HBM الهام گرفته‌اند؛ در این تقریب، پارازیت‌ها، شکل پالس واقعی و رفتار افزاره حذف شده‌اند. پیش‌بینی خرابی یا آزمون استاندارد نیست.</div>';
 const graph=host.querySelector('.hbm-stage'),slider=host.querySelector('.hbm-time'),output=host.querySelector('.hbm-time-value'),play=host.querySelector('[data-hbm=play]');
 const pill=(id,label,on)=>'<button type="button" class="pill research-control '+(on?'active':'')+'" data-hbm="'+id+'" aria-pressed="'+on+'">'+label+'</button>';
 const t=(x,y,s,fs=24,c='#23485c',w=600,anchor='middle',dir='rtl')=>'<text x="'+x+'" y="'+y+'" font-size="'+fs+'" fill="'+c+'" font-weight="'+w+'" text-anchor="'+anchor+'" direction="'+dir+'">'+s+'</text>';
 const l=(x,y,x2,y2,c='#7b9cae',sw=2,other='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+sw+'" '+other+'/>';
 const box=(x,y,w,he,c,r=12)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+he+'" rx="'+r+'" fill="'+c+'"/>';
 const value=(m,tn)=>{const z=hbmSample(V,tn);return m==='current'?z.currentMA:m==='voltage'?z.voltageV:z.energyUJ};
 function redraw(){
 const z=hbmSample(V,time),vmax=value(mode,0)||1;
 const X=94,Y=293,W=635,H=261,xx=x=>X+x/750*W,yy=x=>Y+(1-x/vmax)*H;
 const unit=mode==='current'?'mA':mode==='voltage'?'V':'µJ';
 let s='<svg role="img" aria-label="مدل آموزشی RC تخلیه بار و نمودار گذرا" viewBox="0 0 1000 690" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="hbmCurve" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#7753cc"/><stop offset="1" stop-color="#147d91"/></linearGradient><linearGradient id="hbmChip" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#315a8d"/><stop offset="1" stop-color="#142b45"/></linearGradient><linearGradient id="hbmFill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#9977e4" stop-opacity=".34"/><stop offset="1" stop-color="#9977e4" stop-opacity=".03"/></linearGradient><marker id="hbmArr" orient="auto" markerWidth="8" markerHeight="8" refX="7" refY="4"><path d="M0 0L8 4 0 8Z" fill="#a66d29"/></marker></defs>';
 s+=box(14,13,972,664,'#f7fbfd',17);
 // Original, clearly idealized schematic with separate chip target graphic (not electrically modeled).
 s+=box(44,31,912,196,'#e8eff6',12)+t(500,64,'ذخیرهٔ بار و مسیر تخلیهٔ ایده‌آل',33,'#244d69',750);
 s+=l(160,88,318,88,'#3d6d8b',5)+l(160,88,160,128,'#3d6d8b',5)+l(128,128,192,128,'#3d6d8b',6)+l(128,151,192,151,'#3d6d8b',6)+l(160,151,160,186,'#3d6d8b',5)+l(160,186,645,186,'#3d6d8b',5);
 s+=t(83,129,'+',28,'#7b4ca4',800,'middle','ltr')+t(83,156,'−',28,'#7b4ca4',800,'middle','ltr')+t(203,123,'C = 100 pF',25,'#315a74',750,'start','ltr')+t(203,160,'V₀ = '+V+' V',25,'#7b4ca4',750,'start','ltr');
 s+='<path d="M318 88 l13 -15 18 30 18 -30 18 30 18 -30 18 30 13 -15 h32" stroke="#a66d29" stroke-width="5" stroke-linejoin="round" fill="none"/>'+t(415,132,'R = 1.5 kΩ',26,'#946126',750,'middle','ltr');
 s+=l(465,88,645,88,'#a66d29',5,'marker-end="url(#hbmArr)"')+l(645,88,645,186,'#3d6d8b',5);
 s+='<circle data-hbm-wire cx="'+(490+119*Math.min(1,time/750))+'" cy="88" r="10" fill="#d97e27" stroke="#fff" stroke-width="3"/>';
 s+=t(392,215,'حلقهٔ تخلیهٔ RC بدون افزاره و پارازیت',25,'#45677a',650);
 s+=l(666,134,712,134,'#7b8da8',2,'stroke-dasharray="6 5"');
 // Isometric target device is adjacent, not inside the resistor-only model.
 s+='<path d="M735 111L841 88L900 132L793 155Z" fill="url(#hbmChip)"/><path d="M735 111L793 155V178L735 135Z" fill="#132c43"/><path d="M793 155L900 132V155L793 178Z" fill="#53738d"/>';
 for(let j=0;j<5;j++){s+=l(742+j*10,139+j*7,730+j*10,150+j*7,'#bb9655',5)+l(800+j*18,180-j*4,806+j*18,191-j*4,'#bb9655',5)}
 s+=t(820,127,'DUT',29,'#f7fbff',800,'middle','ltr')+t(820,212,'افزاره (نمادین)',25,'#466a7d',650);
 s+=t(402,269,modes[mode]+' · '+unit,31,'#294f69',750);
 for(let i=0;i<5;i++){let frac=i/4,y=yy(frac*vmax);s+=l(X,y,X+W,y,'#d2dfe7',1.8,'stroke-dasharray="5 7"')+t(X-12,y+6,(frac*vmax).toFixed(mode==='energy'?2:0),24,'#507082',500,'end','ltr')}
 for(let tn=0;tn<=750;tn+=150){let x=xx(tn);s+=l(x,Y,x,Y+H,'#dce5ec',1.6,'stroke-dasharray="5 7"')+t(x,Y+H+29,String(tn),25,'#4c6b7a',550,'middle','ltr')}
 s+=l(X,Y,X,Y+H,'#6b8da2',2)+l(X,Y+H,X+W,Y+H,'#6b8da2',2);
 let points=Array.from({length:151},(_,i)=>{let u=i*5;return (i?'L':'M')+xx(u).toFixed(2)+' '+yy(value(mode,u)).toFixed(2)}).join(' ');
 s+='<path d="'+points+' L'+xx(750)+' '+yy(0)+' L'+xx(0)+' '+yy(0)+' Z" fill="url(#hbmFill)"/><path d="'+points+'" fill="none" stroke="url(#hbmCurve)" stroke-width="6" pathLength="1" data-line-motion stroke-linecap="round"/>';
 s+=l(xx(150),Y,xx(150),Y+H,'#a66d29',3,'stroke-dasharray="8 6"')+t(xx(150)+4,Y-12,'τ = 150 ns',24,'#9b6a31',700,'start','ltr');
 s+=l(xx(time),Y,xx(time),Y+H,'#2d7180',2.5,'data-hbm-time-line')+ '<circle data-hbm-marker cx="'+xx(time)+'" cy="'+yy(value(mode,time))+'" r="10" fill="#1e7c88" stroke="#fff" stroke-width="3"/>';
 s+=t((X+X+W)/2,621,'زمان (ns)',29,'#416574',650);
 s+=box(770,296,190,91,'#e0edf6')+t(865,328,'جریان اولیه',25,'#32566e',650)+t(865,363,hbmSample(V,0).currentMA.toFixed(1)+' mA',35,'#225b8e',800,'middle','ltr');
 s+=box(770,398,190,91,'#f5e7d0')+t(865,430,'انرژی اولیه',25,'#855827',650)+t(865,465,z.initialEnergyUJ.toFixed(3)+' µJ',34,'#a56b2b',800,'middle','ltr');
 s+=box(770,500,190,100,'#dcefe9')+t(865,532,'در زمان انتخابی',24,'#2c776e',650)+t(865,569,value(mode,time).toFixed(mode==='energy'?3:1)+' '+unit,33,'#20766d',800,'middle','ltr').replace('<text','<text data-hbm-time-value');
 s+=t(500,660,'RC ایده‌آل · انرژی خازن، نه انرژی تحویلی به افزاره',25,'#507082',650)+'</svg>';
 graph.innerHTML=s;updateTime();
 }
 function updateTime(){
  const z=hbmSample(V,time),vmax=value(mode,0)||1,xx=x=>94+x/750*635,yy=x=>293+(1-x/vmax)*261;
  const wire=graph.querySelector('[data-hbm-wire]'),line=graph.querySelector('[data-hbm-time-line]'),point=graph.querySelector('[data-hbm-marker]'),val=graph.querySelector('[data-hbm-time-value]');
  if(wire)wire.setAttribute('cx',490+119*Math.min(1,time/750));
  if(line){line.setAttribute('x1',xx(time));line.setAttribute('x2',xx(time))}
  if(point){point.setAttribute('cx',xx(time));point.setAttribute('cy',yy(value(mode,time)))}
  if(val)val.textContent=value(mode,time).toFixed(mode==='energy'?3:1)+' '+(mode==='current'?'mA':mode==='voltage'?'V':'µJ');
  slider.value=time;output.textContent=Math.round(time)+' ns';
  host.dataset.hbmState=JSON.stringify({V,mode,time,value:value(mode,time),...z});
 }

 function controls(){host.querySelector('.hbm-tabs').innerHTML=Object.entries(modes).map(([k,v])=>pill(k,v,mode===k)).join('');host.querySelector('.hbm-v').innerHTML=[25,50,100,200].map(v=>pill('v'+v,v+' V',V===v)).join('');}
 const setTime=(t)=>{time=Math.max(0,Math.min(750,Number(t)));updateTime()};
 function stop(){playing=false;cancelAnimationFrame(raf);play.textContent='پخش گذرا';}
 function tick(t){if(!playing||disposed)return;let p=Math.max(0,Math.min(1,(t-start)/3000));time=p*750;updateTime();if(p<1)raf=requestAnimationFrame(tick);else stop()}
 const click=(e)=>{const b=e.target.closest('[data-hbm]');if(!b)return;const id=b.dataset.hbm;
 if(id==='play'){if(window.fabReduceMotion?.()??reduced){setTime((time+150)%900);return}if(playing){stop();return}playing=true;start=performance.now();play.textContent='توقف';raf=requestAnimationFrame(tick);return}
 if(id.startsWith('v')&&/^v\d+$/.test(id))V=+id.slice(1);else if(modes[id])mode=id;controls();redraw()
 };
 slider.oninput=()=>{stop();setTime(slider.value)};host.addEventListener('click',click);controls();redraw();host._motionController={get state(){return {paused:!playing,time,V,mode}},pause(v){if(v)stop()}};
 return()=>{disposed=true;stop();slider.oninput=null;host.removeEventListener('click',click);host._motionController=null;host.classList.remove('research-lab','hbm-lab')};
}
