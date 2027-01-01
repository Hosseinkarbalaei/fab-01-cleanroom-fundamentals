// Original local films. No runtime network dependency or copied online video.
import {assets} from './embedded.js';
export function motionView(host,{key,title,label,buildScene,caption,sceneName='مدل تعاملی',onActive,onMode,defaultView=0}){
 let mode=-1,cleanup=()=>{},player=null,paused=false;
 const data=assets.media?.[key];
 if(!data)return buildScene(host);
 host.classList.add('motion-view');
 host.innerHTML='<div class="motion-tabs"><strong>'+title+'</strong><div class="pills"><button class="pill active" data-motion-view="0" aria-pressed="true">'+sceneName+'</button><button class="pill" data-motion-view="1" aria-pressed="false">فیلم کوتاه / موشن‌گرافیک</button></div></div><div class="motion-main"></div>';
 const main=host.querySelector('.motion-main');
 const buttons=[...host.querySelectorAll('[data-motion-view]')];
 function activate(n){
   if(n===mode)return;cleanup();onActive?.(null);mode=n;buttons.forEach((b,i)=>{b.classList.toggle('active',i===n);b.setAttribute('aria-pressed',String(i===n))});main.className='motion-main';main.innerHTML='';
   if(n===0){cleanup=buildScene(main);onMode?.(0);return}
   main.innerHTML='<div class="motion-player"><video playsinline preload="metadata" tabindex="0" aria-label="'+label+'" src="'+data.video+'" poster="'+data.poster+'"></video><div class="motion-control"><button class="pill" data-film-play>پخش</button><button class="pill" data-film-replay>از ابتدا ↺</button><input type="range" min="0" max="'+data.duration+'" step=".05" value="0" aria-label="زمان فیلم"><output class="motion-time" dir="ltr">0.0 / '+data.duration+' s</output></div><div class="motion-note">'+caption+'</div></div>';
   player=main.querySelector('video');let active=player;const play=main.querySelector('[data-film-play]'),replay=main.querySelector('[data-film-replay]'),seek=main.querySelector('input'),out=main.querySelector('output');
   const update=()=>{const dur=Number.isFinite(active.duration)?active.duration:data.duration;seek.max=dur;seek.value=active.currentTime;out.textContent=active.currentTime.toFixed(1)+' / '+dur.toFixed(1)+' s';play.textContent=active.paused?'پخش ▶':'مکث Ⅱ';play.setAttribute('aria-pressed',String(!active.paused))};
   const handle=()=>{if(active.paused)active.play().catch(()=>{main.querySelector('.motion-note').textContent='اگر پخش در این مرورگر پشتیبانی نشد، مدل تعاملی همین اسلاید را باز کنید.'});else active.pause();update()};
   play.onclick=handle;replay.onclick=()=>{active.currentTime=0;active.play().catch(()=>{});update()};seek.oninput=()=>{active.currentTime=+seek.value;update()};active.addEventListener('click',handle);active.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();handle()}});
   for(const e of ['loadedmetadata','timeupdate','play','pause','ended','seeked'])active.addEventListener(e,update);
   active.onerror=()=>{main.querySelector('.motion-note').textContent='پخش WebM در این مرورگر در دسترس نیست؛ مدل تعاملی اسلاید موجود است.'};
   onActive?.({get state(){return {film:key,paused:active.paused,currentTime:active.currentTime,duration:active.duration}},pause(v){if(v)active.pause();else active.play().catch(()=>{})},closeFilm(){activate(0)}});onMode?.(1);
   update();cleanup=()=>{active.pause();active.removeAttribute('src');active.load();active.remove();player=null;onActive?.(null)};
 }
 buttons.forEach(b=>b.onclick=()=>activate(+b.dataset.motionView));activate(defaultView);
 return()=>{cleanup();onActive?.(null)};
}
