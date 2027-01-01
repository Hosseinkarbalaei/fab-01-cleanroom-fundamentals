"""Original silent motion graphic; conceptual recirculation loop, not CFD or measured facility.
Rebuild: python media/render_airflow.py ; requires Pillow with Raqm, ffmpeg (VP9).
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, features
import math, subprocess, pathlib, os
ROOT=pathlib.Path(__file__).resolve().parent.parent
W,H=1280,720; FPS=24; DUR=20
FONT=ROOT/'assets/fonts/Vazirmatn.ttf'
def f(n,w=400):
    q=ImageFont.truetype(str(FONT),n)
    try:q.set_variation_by_axes([w])
    except Exception:pass
    return q
fonts={(n,w):f(n,w) for n,w in [(17,500),(19,500),(20,600),(22,600),(24,700),(25,600),(26,700),(30,750),(35,750),(42,800),(45,800),(54,800)]}
def font(n,w=500):return fonts.get((n,w)) or f(n,w)
ink='#153b4c';teal='#0c6f75';blue='#1c729a';cyan='#0e8dad';amber='#be792c';pale='#d8edf0'
base=Image.new('RGB',(W,H),'#e8f4f2');d=ImageDraw.Draw(base)
for y in range(H):
    f1=y/H
    d.line((0,y,W,y),fill=(int(235-13*f1),int(246-14*f1),int(244-11*f1)))
for x in range(0,W,48):d.line((x,0,x,H),fill='#dfefed',width=1)
for y in range(0,H,48):d.line((0,y,W,y),fill='#dfefed',width=1)
def text(D,xy,s,n=22,w=600,fill=ink,anchor='mm',rtl=True):
    D.text(xy,s,font=font(n,w),fill=fill,anchor=anchor,direction='rtl' if rtl else 'ltr',language='fa' if rtl else 'en')
def box(D,b,fill,outline=None,rad=14,width=2):
    D.rounded_rectangle(b,radius=rad,fill=fill,outline=outline,width=width)
def arrow(D,pts,color,width=7,head=15):
    D.line(pts,fill=color,width=width,joint='curve')
    a,b=pts[-2],pts[-1];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1;dx/=l;dy/=l
    D.polygon([b,(b[0]-head*dx+head*.55*dy,b[1]-head*dy-head*.55*dx),(b[0]-head*dx-head*.55*dy,b[1]-head*dy+head*.55*dx)],fill=color)
def pointpath(points,t):
    ds=[math.hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(points,points[1:])]
    q=(t%1)*sum(ds)
    for (a,b),ds0 in zip(zip(points,points[1:]),ds):
      if q<=ds0:
        r=q/ds0 if ds0 else 0;return a[0]+r*(b[0]-a[0]),a[1]+r*(b[1]-a[1])
      q-=ds0
    return points[-1]
def pulse(D,pts,t,color,num=10,size=5):
    for k in range(num):
      x,y=pointpath(pts,t*.32+k/num);D.ellipse((x-size,y-size,x+size,y+size),fill=color)
# An architectural cutaway with identifiable filtered ceiling, process bay, service space.
D=ImageDraw.Draw(base)
box(D,(28,116,1252,621),'#f7fcfb','#b6d8d3',18)
# left diagram frame; right editorial explanation panel
D.polygon([(82,177),(795,177),(836,143),(123,143)],fill='#f1f6f6',outline='#789da9',width=2)
D.polygon([(795,177),(836,143),(836,565),(795,599)],fill='#b7d3d8',outline='#739da8',width=2)
box(D,(72,160,795,596),'#edf6f6','#729eaa',5,3)
# plenum: blue, white filter segment
D.rectangle((83,171,784,251),fill='#b8d6dc',outline='#668e9d',width=3)
D.rectangle((88,246,779,270),fill='#35637a',outline='#1f536c',width=2)
for x in range(91,772,9): D.line((x,247,x,269),fill='#a2bdcc',width=2)
D.rectangle((84,271,783,511),fill='#d9eded',outline='#a0c6cc',width=2)
# room gradients horizontal rows and grid seams
for y in range(281,511,30):D.line((85,y,780,y),fill='#c7e1e4',width=2)
D.rectangle((84,512,783,530),fill='#6f9cac',outline='#426e82',width=2)
for x in range(106,770,45):
    D.line((x,515,x+18,526),fill='#bad4d7',width=3)
D.rectangle((84,531,784,585),fill='#b0c8d5',outline='#7a9cab',width=2)
for x in range(117,782,88):D.rectangle((x,532,x+7,583),fill='#698d9d')
# plenum / vertical return duct
D.rounded_rectangle((87,180,127,584),8,fill='#a3ccd4',outline='#4a8599',width=3)
# equipment bench and tool silhouettes
for x in [204,391,573]:
    box(D,(x,383,x+122,506),'#c5d7de','#67899a',8)
    D.rectangle((x+12,396,x+107,453),fill='#f5fbfb',outline='#668ca0',width=2)
    box(D,(x+18,407,x+100,442),'#92b5c6','#446b7e',4)
    D.rectangle((x+30,486,x+91,492),fill='#668997')
    D.rectangle((x+20,371,x+102,385),fill='#31718c')
    D.ellipse((x+43,417,x+80,430),fill='#d8a758',outline='#897040',width=2)
# human representation, no PPE specific claim
for x in [346,541]:
    D.ellipse((x-13,421,x+13,446),fill='#eff5f5',outline='#7897a2',width=2)
    box(D,(x-17,448,x+17,486),'#edf6f7','#7897a2',8)
    D.line((x-7,485,x-7,507),fill='#7897a2',width=7);D.line((x+7,485,x+7,507),fill='#7897a2',width=7)
# supply, return and new air symbolic branches
text(D,(435,194),'سقف و پلنوم',23,700,rtl=True);text(D,(425,560),'فضای زیرکف و مسیر برگشت',19,600,rtl=True)
# visual identity
text(D,(1231,15),'چرخهٔ هوا در یک اتاق تمیز',42,800,anchor='ra')
text(D,(1231,75),'بازنمایی آموزشی • هندسه و نرخ‌ها فرضی‌اند',20,600,fill='#426971',anchor='ra')
text(D,(51,47),'FAB / 01',30,750,fill=teal,anchor='la',rtl=False)
text(D,(51,89),'MOTION STUDY',17,500,fill='#426971',anchor='la',rtl=False)
stages=[
('01','پالایش در ورودی','فن، هوا را از بستهٔ فیلتر عبور می‌دهد.','فیلتر برای ذرات طراحی شده است؛ گازها و بخارها کنترل جداگانه می‌خواهند.'),
('02','هوارسانی در فضای کار','هوای پالایش‌شده به فضای فرایند می‌رسد.','مسیر کیفی پیکان‌ها، حرکت هوا از سقف به ناحیهٔ فرایند را نشان می‌دهد.'),
('03','بازگشت و هوای جبرانی','بخشی از هوا بازمی‌گردد؛ بخشی تخلیه می‌شود.','سهم هوای جبرانی و تخلیه به طراحی سامانه بستگی دارد.'),
('04','پایش و تصمیم‌گیری','غلظت و شرایط کار باید اندازه‌گیری شوند.','حفظ عملکرد نیازمند پایش، تحلیل روند و واکنش طبق برنامهٔ مرکز است.')
]
def frame(t):
    I=base.copy();D=ImageDraw.Draw(I);phase=min(3,int(t/5));u=(t%5)/5
    # spinning fan wheels and arrows always present, highlighted by phase
    for x in [244,424,610]:
      D.ellipse((x-24,202,x+24,244),fill='#4a788c',outline='#295669',width=2)
      for k in range(5):
        a=2*math.pi*k/5+t*(4 if phase==0 else 2)
        xa,ya=x+math.cos(a)*16,223+math.sin(a)*16
        D.line((x,223,xa,ya),fill='#84ced2' if phase==0 else '#b4d0d6',width=5)
      D.ellipse((x-4,219,x+4,227),fill='#14394e')
    # darkened inactive flows and stronger active route
    path_down=[[(x,271),(x,352),(x,372)] for x in [158,284,420,550,716]]
    for p in path_down:
      arrow(D,p,cyan if phase==1 else '#7caeb8',7 if phase==1 else 3,15 if phase==1 else 10)
      if phase in [0,1]:pulse(D,p,t,'#0b88b1',7,4)
    ret=[(740,531),(740,567),(109,567),(109,192),(209,192)]
    arrow(D,ret,blue if phase==2 else '#86b0bd',8 if phase==2 else 4,16)
    if phase==2:pulse(D,ret,t,'#287fac',20,5)
    # ducts: make-up + exhausted stream separately
    D.line((130,217,52,217),fill='#9cbcc5',width=5)
    if phase==2:
      arrow(D,[(38,192),(110,192)],teal,6,14);arrow(D,[(109,557),(38,557)],amber,6,14)
      text(D,(41,163),'جبرانی',17,700,teal);text(D,(44,584),'تخلیه',17,700,amber)
    if phase==0:
      D.rounded_rectangle((78,167,788,273),7,outline='#04798a',width=6)
      for k in range(14):
        x=150+(k*67)%580; y=229+(t*20+k*11)%13
        D.ellipse((x-4,y-4,x+4,y+4),fill='#c47a32')
      
    if phase==1:
      for k in range(12):
       x=350+math.sin(k*2.4+t)*52;y=398-(k*7+t*19)%79
       D.ellipse((x-3,y-3,x+3,y+3),fill='#bc7234')
      
    if phase==2: D.rounded_rectangle((87,180,128,584),8,outline='#257e99',width=5)
    if phase==3:
      box(D,(690,289,766,346),'#fcf9ec','#b88848',8)
      text(D,(728,306),'N',19,600,amber,rtl=False);text(D,(728,329),'V',19,600,amber,rtl=False)
      D.ellipse((690-6,317-6,690+6,317+6),fill='#c68335')
      D.line((690,316,631,316,631,354),fill='#b97a39',width=4)
      box(D,(444,282,622,330),'#f6fafa','#7ba7af',7)
      text(D,(533,306),'پایش: C = n/V',20,700,teal)
    # Right stage panel: large labels and live stage timeline
    box(D,(853,142,1230,601),'#edf7f6','#b0d3cf',16)
    n,title,line,sub=stages[phase]
    text(D,(1200,173),'مرحلهٔ '+str(phase+1).translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹')),20,600,teal,anchor='ra')
    text(D,(1042,239),n,54,800,teal,rtl=False)
    text(D,(1042,296),title,30,750,ink)
    # wrapped text with real shaping. manually broken for maximum visual clarity.
    p1=[['فن، هوا را از بستهٔ فیلتر','عبور می‌دهد.'],['هوای پالایش‌شده به','فضای فرایند می‌رسد.'],['بخشی از هوا بازمی‌گردد؛','بخشی تخلیه می‌شود.'],['غلظت و شرایط کار','باید اندازه‌گیری شوند.']][phase]
    p2=[['کنترل گازها و بخارها','نیازمند روش جداگانه است.'],['پیکان‌ها فقط مسیر کیفی','هوا را نمایش می‌دهند.'],['سهم هوای جبرانی و تخلیه','به طراحی سامانه بستگی دارد.'],['نتیجه را طبق برنامهٔ','پایش و شرایط کار تحلیل کنید.']][phase]
    for i,q in enumerate(p1):text(D,(1042,349+i*31),q,25,600,ink)
    D.line((884,410,1197,410),fill='#bedad7',width=2)
    for i,q in enumerate(p2):text(D,(1042,453+i*31),q,22,600,'#3e6570')
    for k in range(4):
       x=887+k*83
       D.rounded_rectangle((x,537,x+73,547),radius=5,fill='#c5dbdc')
       if k<phase:D.rounded_rectangle((x,537,x+73,547),radius=5,fill=teal)
       if k==phase:D.rounded_rectangle((x,537,x+max(7,int(73*u)),547),radius=5,fill=teal)
       text(D,(x+36,570),str(k+1).translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹')),17,500,teal)
    # timing strip / safe caption
    text(D,(1231,658),'نمونهٔ مفهومی، نه دادهٔ کارخانه یا حل CFD',21,600,fill='#315c68',anchor='ra')
    text(D,(48,658),f'{min(20,t):04.1f} / 20 s',19,500,fill='#315c68',anchor='la',rtl=False)
    D.rounded_rectangle((48,687,1230,699),radius=6,fill='#bfd5d5')
    D.rounded_rectangle((48,687,48+max(5,int(1182*t/DUR)),699),radius=6,fill=teal)
    return I
out=ROOT/'assets/airflow-motion.webm'; poster=ROOT/'assets/airflow-motion-poster.jpg'
frame(2.5).save(poster,quality=89,optimize=True)
cmd=['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libvpx-vp9','-pix_fmt','yuv420p','-crf','31','-b:v','0','-deadline','good','-cpu-used','5','-row-mt','1','-threads','4',str(out)]
p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for i in range(FPS*DUR):
    p.stdin.write(frame(i/FPS).tobytes())
p.stdin.close()
if p.wait()!=0:raise SystemExit('ffmpeg failed')
print(out.name,out.stat().st_size,'bytes')
