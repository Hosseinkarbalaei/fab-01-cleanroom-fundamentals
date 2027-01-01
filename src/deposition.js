import {depositionFlux} from './models.mjs';
const nf=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:3}).format(n);
const T=(x,y,s,size=24,fill='#143a50',weight=500,anchor='middle',dir='rtl')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'" direction="'+dir+'" unicode-bidi="isolate" fill="'+fill+'">'+s+'</text>';
const R=(x,y,w,h,fill,stroke='none',rad=8)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.6"/>';
const svg=d=>'<svg class="deposition-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 450" role="img" aria-label="مقایسه بار موردانتظار ناشی از رسوب ذرات بر سطح، مدل فرضی با سرعت رسوب ثابت">'+d+'</svg>';
export function depositionLab(host){
 let C=3500,v=.2,t=10,timer=0;
 host.classList.add('deposition-lab');
 host.innerHTML='<div class="deposition-heading"><b>آزمایش مواجههٔ سطحِ حساس</b><span dir="ltr">CONSTANT FLUX / IDEALIZED</span></div><div class="deposition-view"></div><div class="deposition-metrics" aria-live="polite"><div><small>شار رسوب (ذره / m²·s)</small><strong data-dep-out="flux" dir="ltr"></strong></div><div><small>بار سطح (ذره / m²)</small><strong data-dep-out="loading" dir="ltr"></strong></div><div><small>تعداد موردانتظار روی سطح</small><strong data-dep-out="expected" dir="ltr"></strong></div></div><div class="deposition-controls"><label>غلظت هوا (/m³)<output data-dep-val="C" dir="ltr"></output><input aria-label="غلظت فرضی ذره در هوا" data-dep="C" type="range" min="500" max="8000" step="500" value="3500"></label><label>سرعت رسوب (mm/s)<output data-dep-val="v" dir="ltr"></output><input aria-label="سرعت مؤثر فرضی رسوب" data-dep="v" type="range" min=".05" max=".8" step=".05" value=".2"></label><label>زمان (min)<output data-dep-val="t" dir="ltr"></output><input aria-label="زمان مواجهه سطح" data-dep="t" type="range" min="1" max="30" step="1" value="10"></label><div class="dep-actions"><button type="button" class="pill" data-dep-act="double">دو برابر زمان</button><button type="button" class="pill" data-dep-act="reset">بازنشانی</button></div></div><div class="deposition-desc">سطح ثابت: <bdi dir="ltr">100 cm²</bdi>. سرعت و غلظت فرضی‌اند؛ امید ریاضی می‌تواند اعشاری باشد؛ شمارش مشاهده‌شده عدد صحیح است.</div>';
 const draw=()=>{
  const d=depositionFlux(C,v,100,t),maxLoad=[10,20,50,100,150,250,500].find(x=>x>=2*d.expected)||Math.ceil(2*d.expected/100)*100,ratio=d.expected/maxLoad;
  let s='<defs><linearGradient id="dep-air" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#effbf7"/><stop offset="1" stop-color="#bee2e0"/></linearGradient><linearGradient id="dep-sub"><stop stop-color="#92baca"/><stop offset=".52" stop-color="#e9f2f5"/><stop offset="1" stop-color="#63899e"/></linearGradient><radialGradient id="dep-dot"><stop stop-color="#ffce72"/><stop offset="1" stop-color="#a95a28"/></radialGradient><marker id="dep-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5 0 7Z" fill="#2b7c82"/></marker><clipPath id="dep-plate-clip"><ellipse cx="245" cy="345" rx="176" ry="46"/></clipPath></defs>';
  s+=R(8,8,476,434,'#f7fcfa','#aaccce')+R(495,8,457,434,'#f7fcfa','#aaccce')+T(246,42,'ذرات در حجم هوا',27,'#174d53',700)+T(722,42,'بار موردانتظار سطح (محور خودکار)',24,'#174d53',700);
  s+=R(28,62,436,242,'url(#dep-air)','#9bc6c8',14)+T(46,87,'C',23,'#276f7a',700,'start')+T(245,112,nf(C)+' /m³',34,'#143b50',700,'middle','ltr');
  let dotCount=Math.max(3,Math.round(C/500));for(let i=0;i<dotCount;i++){let x=54+(i*73)%385,y=131+(i*103)%143,r=5+i%3;s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#dep-dot)" stroke="#884c27" stroke-width="1"/>'}
  for(const x of [113,245,376])s+='<path d="M'+x+' 242v70" stroke="#2b7c82" stroke-width="'+(2+v*5)+'" stroke-dasharray="9 6" fill="none" marker-end="url(#dep-arrow)"/>';
  s+='<ellipse cx="245" cy="354" rx="178" ry="48" fill="#567c91"/><ellipse cx="245" cy="345" rx="176" ry="46" fill="url(#dep-sub)" stroke="#446d82" stroke-width="2"/><g clip-path="url(#dep-plate-clip)">';
  for(let z=-3;z<=3;z++){s+='<path d="M70 '+(345+z*13)+'h350" stroke="#63889b" stroke-width="1" opacity=".7"/>'}
  for(let z=-5;z<=5;z++){s+='<path d="M'+(245+z*34)+' 290v112" stroke="#63889b" stroke-width="1" opacity=".7"/>'}
  let nd=Math.min(48,Math.round(d.expected));for(let i=0;i<nd;i++){let a=i*2.399963,r=Math.sqrt((i+.5)/Math.max(nd,1));s+='<circle cx="'+(245+156*r*Math.cos(a))+'" cy="'+(345+41*r*Math.sin(a))+'" r="4.5" fill="#b76a2c" stroke="#824519" stroke-width="1"/>'}
  s+='</g>'+T(246,433,'A = 100 cm²',26,'#244a59',700,'middle','ltr')+T(219,287,'v_d',27,'#215d64',700,'middle','ltr');
  const X=555,W=335,Y=311,H=185;for(let i=0;i<=4;i++){let x=Y-H+H*i/4;s+='<path d="M'+X+' '+x+'h'+W+'" stroke="#b5d3d5" stroke-dasharray="5 4"/>'+T(X-7,x+5,nf(maxLoad*(1-i/4)),24,'#365f70',650,'end','ltr')}
  s+='<path d="M'+X+' '+(Y-H)+'v'+H+'h'+W+'" stroke="#476e82" stroke-width="2" fill="none"/>';
  const bw=112,h1=H*ratio,h2=H*(2*d.expected/maxLoad);s+=R(594,Y-h1,bw,Math.max(2,h1),'#2a7c82','none',7)+R(760,Y-h2,bw,Math.max(2,h2),'#c17a3b','none',7)+T(650,Math.max(108,Y-h1-14),nf(d.expected),30,'#15515b',800)+T(816,Math.max(108,Y-h2-14),nf(d.expected*2),30,'#8b481f',800)+T(650,345,nf(t)+' min',27,'#244a59',700,'middle','ltr')+T(816,345,nf(t*2)+' min',27,'#244a59',700,'middle','ltr');
  s+=R(536,369,375,51,'#e1f1ec','#a3cdca')+T(724,401,'J = C × v_d     |     N = JAt',26,'#1b4b58',750,'middle','ltr');
  host.querySelector('.deposition-view').innerHTML=svg(s);
  for(const [key,val]of Object.entries({flux:d.flux,loading:d.loading,expected:d.expected}))host.querySelector('[data-dep-out="'+key+'"]').textContent=nf(val);
  for(const [key,val]of Object.entries({C,v,t}))host.querySelector('[data-dep-val="'+key+'"]').textContent=nf(val);
  const dbl=host.querySelector('[data-dep-act=double]');dbl.disabled=t>15;dbl.title=dbl.disabled?'دو برابر زمان از محدودهٔ ۳۰ دقیقه بیشتر است.':'زمان مواجهه را دو برابر کنید.';host.dataset.depositionState=JSON.stringify({C,v,t,maxLoad,...d});
 };
 const sliders=[...host.querySelectorAll('[data-dep]')];
 host.addEventListener('input',e=>{const k=e.target.dataset.dep;if(!k)return;let n=+e.target.value;if(k==='C')C=n;if(k==='v')v=n;if(k==='t')t=n;draw()});
 host.addEventListener('click',e=>{let a=e.target.closest('[data-dep-act]')?.dataset.depAct;if(!a)return;if(a==='double')t=Math.min(30,2*t);else{C=3500;v=.2;t=10}for(const el of sliders)el.value={C,v,t}[el.dataset.dep];draw()});
 draw();return()=>{clearTimeout(timer)};
}
