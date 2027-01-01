// A source-linked visual of two distinct published studies. No synthetic concentration measurements.
export function researchTrendsLab(host){
  const series=[{rpm:600,q:498},{rpm:800,q:726},{rpm:1000,q:1006},{rpm:1200,q:1597}];
  let mode='field',selected=2;
  host.classList.add('research-lab');
  const svg=(inner,aria)=>'<svg role="img" aria-label="'+aria+'" viewBox="0 0 1000 660" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="researchB" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#12797c"/><stop offset="1" stop-color="#49aeb7"/></linearGradient><linearGradient id="researchG" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ae6a2e"/><stop offset="1" stop-color="#dba65a"/></linearGradient><marker id="researchArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5 0 10Z" fill="#65889d"/></marker></defs>'+inner+'</svg>';
  const t=(x,y,s,fs=24,c='#163b51',w=600,anchor='middle')=>'<text direction="'+(/^[A-Za-z0-9]/.test(String(s))?'ltr':'rtl')+'" x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+fs+'" text-anchor="'+anchor+'" font-weight="'+w+'">'+s+'</text>';
  const line=(x,y,x2,y2,c='#aac0ce',sw=2,ext='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+sw+'" '+ext+'/>';
  const rect=(x,y,w,he,c,r=12)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+he+'" fill="'+c+'" rx="'+r+'"/>';
  const pill=(id,txt,on)=>'<button class="pill research-control '+(on?'active':'')+'" type="button" data-research="'+id+'" aria-pressed="'+on+'">'+txt+'</button>';
  const render=()=>{
    let s=rect(15,15,970,630,'#f9fcfd',18);
    if(mode==='review'){
      s+=t(500,62,'مرور نظام‌مند پژوهش‌های کنترل محیط کلین‌روم · 2026',33,'#234d69',750);
      // Exact sampling hierarchy, deliberately not a proportional area representation.
      s+=rect(46,111,390,153,'#e0edf0')+t(241,186,'235',73,'#1f5867',800)+t(241,226,'مقاله در دامنهٔ کلی مرور',27,'#326572',650);
      s+=line(241,264,241,315,'#65889d',5,'marker-end="url(#researchArrow)"')+rect(84,322,314,149,'#d9efe9')+t(241,395,'55',64,'#0b776e',800)+t(241,439,'مطالعهٔ کنترل به‌صورت عمیق',22,'#236b68',650);
      const r=149,circ=2*Math.PI*r;
      s+='<circle cx="724" cy="292" r="'+r+'" fill="none" stroke="#dce6ef" stroke-width="33"/><circle cx="724" cy="292" r="'+r+'" fill="none" stroke="url(#researchG)" stroke-width="33" stroke-linecap="butt" stroke-dasharray="'+(.236*circ)+' '+(.764*circ)+'" transform="rotate(-90 724 292)"/>';
      s+=t(724,289,'23.6%',67,'#9a5c26',800)+t(724,331,'رویکرد بهینه‌سازی',25,'#5d6e77',700)+t(724,362,'از مطالعات کنترل',24,'#5d6e77',600);
      s+=line(398,400,519,400,'#65889d',3,'stroke-dasharray="8 6" marker-end="url(#researchArrow)"');
      s+=t(500,529,'متغیر پرتکرار در مطالعات کنترل تهویه: نرخ تعویض هوا (ACH)',27,'#264c65',700);
      s+=rect(48,558,904,53,'#e8eff5',9)+t(500,593,'سهم مقاله‌هاست؛ نه سهم فب‌ها، نه نرخ استفادهٔ واقعی AI یا صرفه‌جویی تضمینی',22,'#426475',650);
      s+=t(500,635,'Guo et al., Energy and Buildings 365 (2026), 117639',19,'#5a7280',500);
    }else{
      const X=94,Y=140,W=605,H=365,yy=v=>Y+H*(1-v/1800);
      s+=t(500,64,'دبی متناظر با سرعت FFU در یک آزمایش واقعی · 2022',32,'#234d69',750);
      s+=t(100,109,'Airflow (m³/h)',22,'#3b5d71',650,'start');
      for(let v=0;v<=1800;v+=450)s+=line(X,yy(v),X+W,yy(v),'#d6e2e8',2,'stroke-dasharray="5 6"')+t(X-14,yy(v)+6,String(v),19,'#4c6977',500,'end');
      s+=line(X,Y,X,Y+H,'#5a7e94',2.4)+line(X,Y+H,X+W,Y+H,'#5a7e94',2.4);
      series.forEach((d,i)=>{
        const x=X+47+i*141;
        s+=rect(x,yy(d.q),89,Y+H-yy(d.q),i===selected?'url(#researchG)':'url(#researchB)',8).replace('<rect','<rect data-bar-motion style="--bar-delay:'+i*55+'ms"');
        s+=t(x+44,yy(d.q)-14,d.q.toLocaleString('en-US'),25,i===selected?'#995b22':'#246578',750)+t(x+44,Y+H+34,String(d.rpm),25,'#284c60',650)
      });
      s+=t(X+W/2,Y+H+71,'سرعت FFU (rpm)',24,'#446b82',650);
      s+=rect(735,140,203,129,'#dcece9')+t(837,202,'12',56,'#137d73',800)+t(837,245,'نقطهٔ اندازه‌گیری',23,'#286760',650);
      s+=rect(735,290,203,129,'#f9e6ce')+t(837,352,'2',56,'#aa6a2e',800)+t(837,395,'محل منبع ذرات',23,'#8f5c2b',650);
      s+=t(837,461,'نتیجهٔ اصلی:',25,'#234d69',750)+t(837,495,'توزیع نامتوازن',25,'#a4672d',750)+t(837,529,'در فضا',23,'#a4672d',700);
      s+=t(500,607,'مقادیر دبی همان مطالعه، نه مشخصات عمومی FFU یا دادهٔ غلظت ذرات',22,'#546b78',650);
      s+=t(500,635,'Shao et al., Journal of Building Engineering 45 (2022), 103594',18,'#667b84',500);
    }
    host.innerHTML='<div class="research-head"><b>آزمایش مستند و مسیر پژوهش امروز</b><small>دو مطالعهٔ مستقل · دادهٔ منتشرشده</small></div><div class="research-stage">'+svg(s,mode==='review'?'دامنهٔ مطالعات مرور نظام‌مند ۲۰۲۶':'دبی گزارش‌شده تحت چهار سرعت فن در مطالعه ۲۰۲۲')+'</div><div class="research-tabs">'+pill('field','اندازه‌گیری 2022',mode==='field')+pill('review','مرور پژوهشی 2026',mode==='review')+'</div>'+(mode==='field'?'<div class="research-selection">'+series.map((p,i)=>pill('rpm'+i,p.rpm+' rpm',i===selected)).join('')+'</div>':'')+'<div class="research-caption">'+(mode==='field'?'در آزمایش واقعی، غلظت ذرات در مکان‌های مختلف یکسان نبود. فقط مقادیر دبی و روش مطالعه را نمایش می‌دهیم؛ مقادیر غلظت بازسازی نشده‌اند.':'بررسی اجمالی نشان می‌دهد پژوهش‌ها از کنترل صرفاً قاعده‌محور به سمت بهینه‌سازی و تحلیل داده نیز می‌روند؛ کاربرد واقعی فناوری پیشرفته همچنان به اعتبارسنجی نیاز دارد.')+'</div>';
    host.querySelectorAll('[data-research]').forEach(b=>b.onclick=()=>{const id=b.dataset.research;if(id.startsWith('rpm'))selected=Number(id.slice(3));else mode=id;render()});
    host.dataset.researchState=JSON.stringify({mode,selected,series});
  };
  render();return()=>host.classList.remove('research-lab');
}
