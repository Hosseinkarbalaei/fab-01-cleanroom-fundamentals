// Quantities are computed from explicit assumptions. No output is measured facility data.
// ISO 14644-1 (2015) table, 0.5 um threshold, selected classes only. NASA public technical reference:
export const ISO_LIMITS_05=Object.freeze({3:35,4:352,5:3520,6:35200,7:352000,8:3520000,9:35200000});
export function countConcentration(count,liters){if(!Number.isFinite(count)||count<0||!Number.isFinite(liters)||liters<=0)throw new RangeError("non-negative count and positive sample volume required");return count*1000/liters;}
export function sampleCompare(count,liters,iso){let limit=ISO_LIMITS_05[iso];if(!limit)throw new RangeError("unsupported class");let concentration=countConcentration(count,liters);return {concentration,limit,below:concentration<=limit,ratio:concentration/limit}}
export function concentration({t,initial,source,volume,recirc,eta,exhaust=0,outside=0}){
 for(const [k,v] of Object.entries({t,initial,source,volume,recirc,eta,exhaust,outside}))if(!Number.isFinite(v)||v<0)throw new RangeError(k);
 if(volume<=0||eta>1)throw new RangeError("invalid");
 // All per-minute. We assume filtered recirculation, equal make-up/exhaust, and ideal stirring.
 const removal=(recirc*eta+exhaust)/volume, injection=(source+outside*exhaust)/volume;
 if(removal<1e-12)return initial+injection*t;
 const steady=injection/removal;
 return steady+(initial-steady)*Math.exp(-removal*t);
}
export function poissonYield(areaCm2,defectDensity){if(areaCm2<0||defectDensity<0||!Number.isFinite(areaCm2)||!Number.isFinite(defectDensity))throw Error("invalid");return Math.exp(-areaCm2*defectDensity);}
export function filterExample(inlet,efficiency){if(inlet<0||efficiency<0||efficiency>1)throw new RangeError("invalid");return {outlet:inlet*(1-efficiency),captured:inlet*efficiency};}

// Ideal independent counting: zero events do not imply a zero true rate.
export function zeroCountUpper(liters,confidence=.95){if(!Number.isFinite(liters)||liters<=0||confidence<=0||confidence>=1)throw RangeError('invalid sample');return -Math.log(1-confidence)*1000/liters}
export function poissonDraw(lambda,rng=Math.random){if(!Number.isFinite(lambda)||lambda<0||lambda>10000)throw RangeError('invalid lambda');let sum=0;while(lambda>0){const part=Math.min(lambda,20),p=Math.exp(-part);let k=0,q=1;do{k++;q*=rng()}while(q>p);sum+=k-1;lambda-=part;}return sum}
export function seededRandom(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return (n+.5)/4294967296}}
// Two perfectly mixed zones. Exchange redistributes particle count exactly; removal and source
// are solved analytically. Strang splitting: half local / full exchange / half local.
function local(c,s,v,q,eta,t){const r=q*eta/v,u=s/v;return r<1e-12?c+u*t:c*Math.exp(-r*t)+u*(-Math.expm1(-r*t))/r}
export function twoZone(input={}){
 const p={volumeA:100,volumeB:60,initialA:20000,initialB:50000,sourceA:120000,sourceB:30000,recircA:100,recircB:40,etaA:.9997,etaB:.9997,exchange:3,doorExchange:24,doorStart:2,doorEnd:3,speed:1,duration:10,dt:.05,target:3520,...input};
 for(const [k,v] of Object.entries(p))if(!Number.isFinite(v)||v<0)throw RangeError(k)
 if(p.volumeA<=0||p.volumeB<=0||p.dt<=0||p.duration<=0||p.etaA>1||p.etaB>1||p.doorEnd<p.doorStart||p.dt>p.duration)throw RangeError('model inputs')
 let a=p.initialA,b=p.initialB,rows=[{t:0,a,b}],t=0,above=0,energy=0,lastAbove=a>p.target?0:-1;
 while(t<p.duration-1e-10){let h=Math.min(p.dt,p.duration-t);for(const edge of [p.doorStart,p.doorEnd])if(edge>t+1e-9&&edge<t+h-1e-9)h=edge-t;
  const q=p.exchange+((t+h/2>=p.doorStart&&t+h/2<p.doorEnd)?p.doorExchange:0),old=a;
  a=local(a,p.sourceA,p.volumeA,p.recircA*p.speed,p.etaA,h/2);b=local(b,p.sourceB,p.volumeB,p.recircB*p.speed,p.etaB,h/2);
  const mean=(p.volumeA*a+p.volumeB*b)/(p.volumeA+p.volumeB),diff=(a-b)*Math.exp(-q*(1/p.volumeA+1/p.volumeB)*h);
  a=mean+p.volumeB/(p.volumeA+p.volumeB)*diff;b=mean-p.volumeA/(p.volumeA+p.volumeB)*diff;
  a=local(a,p.sourceA,p.volumeA,p.recircA*p.speed,p.etaA,h/2);b=local(b,p.sourceB,p.volumeB,p.recircB*p.speed,p.etaB,h/2);
  if(old>p.target&&a>p.target)above+=h;else if((old>p.target)!==(a>p.target)){const f=(p.target-old)/(a-old);above+=h*(old>p.target?f:1-f);if(old>p.target)lastAbove=t+h*f;}
  if(a>p.target)lastAbove=t+h;
  t+=h;energy+=h*p.speed**3;rows.push({t,a,b});
 }
 return {rows,above,energy,energyRatio:energy/p.duration,recovery:a>p.target?null:Math.max(0,lastAbove),endA:a,endB:b};
}

// Normalized affinity-law teaching model under similarity conditions.
// The model is relative fan power, not actual cleanroom or total HVAC savings.
export function fanAffinity(n){
 if(!Number.isFinite(n)||n<0)throw new RangeError('nonnegative finite relative speed required');
 return {flowRatio:n,pressureRatio:n*n,powerRatio:n*n*n};
}

// Idealized constant-deposition model, not ISO 14644-17 test procedure.
// C [particles/m³], effective v [mm/s], A [cm²], t [min].
export function depositionFlux(C,vmm,areaCm2,minutes){
 if([C,vmm,areaCm2,minutes].some(x=>!Number.isFinite(x)||x<0)||areaCm2<=0)throw new RangeError('invalid deposition inputs');
 const J=C*vmm/1000, A=areaCm2/10000,t=minutes*60;
 return {flux:J,loading:J*t,expected:J*A*t,exposureSeconds:t,areaM2:A};
}
