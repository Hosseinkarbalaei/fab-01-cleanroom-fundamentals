#!/usr/bin/env python3
"""Original silent educational motion design. No external footage. Model values synthetic.
Run: python render_deposition.py /path/to/Vazirmatn.ttf [output.mp4]
ISO 14644-17 source: https://www.iso.org/standard/70606.html
Poisson distribution source: https://www.itl.nist.gov/div898/handbook/glossary.htm
"""
from PIL import Image, ImageDraw, ImageFont
import math, random, subprocess, sys, pathlib
import numpy as np

W,H,FPS,DUR=1280,720,24,30
FONT=sys.argv[1]
OUT=pathlib.Path(sys.argv[2] if len(sys.argv)>2 else 'particle-deposition-motion.mp4')
INK='#143047'; MUTE='#496878'; TEAL='#087e84'; CYAN='#37b0b1'; BLUE='#326cba'; GOLD='#b87c29'; CORAL='#c55057'; VIOLET='#6656a4'
CACHE={}
def font(sz, weight=500):
    k=(sz,weight)
    if k not in CACHE:
        f=ImageFont.truetype(FONT, sz, layout_engine=ImageFont.Layout.RAQM)
        try:f.set_variation_by_axes([weight])
        except Exception:pass
        CACHE[k]=f
    return CACHE[k]
def txt(d,x,y,s,size=29,color=INK,weight=500,anchor='rm',rtl=True):
    d.text((x,y),s,font=font(size,weight),fill=color,anchor=anchor,direction='rtl' if rtl else 'ltr',language='fa' if rtl else 'en')
def eng(d,x,y,s,size=21,color=MUTE,weight=550,anchor='lm'):
    key=('eng',size,weight>=650)
    if key not in CACHE:
        latin='/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if weight>=650 else '')+'.ttf'
        CACHE[key]=ImageFont.truetype(latin,size,layout_engine=ImageFont.Layout.RAQM)
    d.text((x,y),s,font=CACHE[key],fill=color,anchor=anchor,direction='ltr',language='en')
def rnd(d,xy,r,fill,outline=None,width=1):d.rounded_rectangle(xy,radius=r,fill=fill,outline=outline,width=width)
def line(d,points,color,width=3):d.line(points,fill=color,width=width,joint='curve')
def arrow(d,a,b,c,width=4,tip=12):
    line(d,[a,b],c,width); th=math.atan2(b[1]-a[1],b[0]-a[0]); d.polygon([b,(b[0]-tip*math.cos(th-.5),b[1]-tip*math.sin(th-.5)),(b[0]-tip*math.cos(th+.5),b[1]-tip*math.sin(th+.5))],fill=c)
def circle(d,x,y,r,c,outline=None,width=1):d.ellipse((x-r,y-r,x+r,y+r),fill=c,outline=outline,width=width)
def ease(x):x=max(0,min(1,x));return x*x*(3-2*x)
def lerp(a,b,p):return a+(b-a)*p
def color(a,b,p):
    aa=tuple(int(a[i:i+2],16) for i in (1,3,5));bb=tuple(int(b[i:i+2],16) for i in (1,3,5))
    return tuple(round(lerp(x,y,p)) for x,y in zip(aa,bb))
def faded(c,bg,p):return color(bg,c,p)
def fa(n):return str(n).translate(str.maketrans('0123456789.','۰۱۲۳۴۵۶۷۸۹٫'))

# smooth static gradient per chapter; data generated from original geometry and explicit equations
def bg(a,b):
    aa=np.array([int(a[i:i+2],16) for i in (1,3,5)]); bb=np.array([int(b[i:i+2],16) for i in (1,3,5)])
    yy,xx=np.meshgrid(np.linspace(0,1,H),np.linspace(0,1,W),indexing='ij')
    q=(.65*xx+.35*yy)[...,None]; return Image.fromarray(np.uint8(aa+(bb-aa)*q),'RGB')
BGS=[bg('#edf9f7','#f6f0e6'),bg('#edf5ff','#fff3eb'),bg('#f3f1fb','#e5f7f4'),bg('#f7f9ff','#f4edf9')]
CH=[
 ('ذره در هوا، هنوز نقص روی ویفر نیست','تمایز غلظت هوابرد از رسوب سطحی','AIRBORNE  /  SURFACE'),
 ('رسوب می‌تواند در جای حساس عیب ایجاد کند','اندازه، جایگاه و مرحلهٔ فرایند تعیین‌کننده‌اند','DEPOSITION  /  DEFECT'),
 ('مدل آموزشی نرخ رسوب روی سطح','فرض سرعت رسوب ثابت؛ نمونهٔ عددی ساختگی','FLUX  /  SURFACE LOADING'),
 ('از نقص بحرانی تا بازده آماری','چگالی نقص بحرانی با غلظت هوابرد یکسان نیست','CRITICAL DEFECT  /  YIELD')
]
DURS=[6.5,7.5,8.0,8.0]
START=[0,6.5,14,22]
COL=[TEAL,CORAL,VIOLET,BLUE]

def common(d,i,u,t):
    acc=COL[i]
    rnd(d,(39,28,205,68),20,acc)
    eng(d,122,49,'FAB ATLAS  /  01',17,'#ffffff',750,'mm')
    eng(d,225,50,CH[i][2],18,MUTE,650)
    txt(d,1240,47,'فصل آلودگی و پاکیزگی',21,acc,700)
    txt(d,1240,112,CH[i][0],42,INK,800)
    txt(d,1240,157,CH[i][1],24,MUTE,550)
    line(d,[(40,183),(1240,183)],'#b9d6d5',2)
    # bottom timeline with stage cues
    for j,k in enumerate(['هوا','رسوب','مدل شار','بازده']):
        left=40+j*303; w=288
        rnd(d,(left,659,left+w,665),3,'#c8d9db')
        if j<i:q=1
        elif j==i:q=max(0,min(1,u))
        else:q=0
        if q>0:rnd(d,(left,659,left+w*q,665),3,COL[j])
        txt(d,left+w/2,686,k,20,COL[j] if j<=i else MUTE,650,'mm')
    txt(d,1240,625,'تصویر و داده‌ها: مدل آموزشی، نه اندازه‌گیری واقعی',17,MUTE,550)
    eng(d,40,625,'ISO 14644-17  ·  NIST/SEMATECH Poisson',16,MUTE)
    eng(d,40,699,f'{int(t)//60:02}:{int(t)%60:02}  /  00:30',15,MUTE)

# reusable perspective substrate. Map normalized x,y in flat wafer coordinates.
def proj(x,y,z=0):
    return (90+x*.91+y*.42,484+x*.095-y*.43-z)
def poly(d,pts,fill,outline=None):
    d.polygon(pts,fill=fill)
    if outline:line(d,pts+[pts[0]],outline,2)
def slab(d,x,y,w,h,z,depth,top,front,side):
    a,b,c,e=[proj(*k,z) for k in [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]]
    under=lambda a:(a[0],a[1]+depth)
    poly(d,[a,b,under(b),under(a)],front)
    poly(d,[b,c,under(c),under(b)],side)
    poly(d,[a,b,c,e],top)
    return [a,b,c,e]
def wafer(d,tracks=True):
    slab(d,35,30,580,360,0,42,'#a5dbe1','#327d94','#25667d')
    slab(d,35,30,580,360,34,8,'#edf6f4','#97c5ce','#6b9cab')
    if tracks:
        for j in range(5):
            slab(d,72,60+64*j,502,30,43,14,'#edc87d','#b57a3c','#9b6031')
    # wafer edge stripe 
    line(d,[proj(35,30,-44),proj(615,30,-44)],'#1f5872',2)
def shadow(d,x,y,r):
    d.ellipse((x-r*1.3,y-r*.32,x+r*1.3,y+r*.32),fill='#80a8a5')
def particle(d,x,y,r,base='#bd5d52'):
    circle(d,x,y,r,base,'#813c42',1);circle(d,x-r*.28,y-r*.3,max(2,r*.25),'#fae3ab')

def scene0(d,u,t):
    # airy shadowed illustration with particles and trajectories
    rnd(d,(40,207,835,606),22,'#ffffff','#bed7d5',2)
    rnd(d,(859,207,1240,606),22,'#f9fdfc','#bfdad7',2)
    wafer(d)
    for j in range(6):
        x=155+j*105
        arrow(d,(x,236),(x+36,312),'#7bc6cc',3,11)
    rng=random.Random(18)
    for j in range(18):
        px=160+rng.random()*570;py=236+rng.random()*90
        ph=(u*1.55 + j*.083)%1
        y=py+ph*100
        x=px+math.sin(t*.8+j)*8
        particle(d,x,y,5+(j%4)*1.2,'#b16e4a' if j%3==0 else '#5297bd')
    # one highlighted descending trajectory
    a=proj(320,170,60); yy=lerp(236,a[1]-13,ease(u*.92))
    line(d,[(a[0],234),(a[0],a[1]-13)],'#d4a3a0',2)
    shadow(d,a[0],a[1]+6,19*ease(u));particle(d,a[0],yy,16)
    arrow(d,(a[0]+19,yy-4),(a[0]+83,yy-25),'#9a514f',2,9)
    txt(d,a[0]+190,yy-25,'ذرهٔ معلق',21,CORAL,700)
    txt(d,1206,245,'دو کمیت مستقل',28,TEAL,780)
    txt(d,1206,303,'غلظت ذرات در هوا',28,INK,700)
    eng(d,1049,340,'C  [particles / m³]',23,TEAL,700,'mm')
    line(d,[(887,373),(1213,373)],'#bed7d5',2)
    txt(d,1206,415,'بار ذره‌ای روی سطح',28,INK,700)
    eng(d,1049,452,'Nₛ  [particles / m²]',23,BLUE,700,'mm')
    txt(d,1206,514,'برای پیوند این دو، نرخ رسوب',21,MUTE,550)
    txt(d,1206,548,'و شرایط انتقال لازم است.',21,MUTE,550)

def scene1(d,u,t):
    rnd(d,(40,207,835,606),22,'#ffffff','#d8d8dd',2); rnd(d,(859,207,1240,606),22,'#fbfafa','#e6c8cc',2)
    wafer(d)
    # two candidate locations, one deliberately not conducting or bridging
    x1,y1=proj(130,340,60); x2,y2=proj(410,185,60)
    landing=ease(u*2.0)
    for xx,yy,rr,phase,col in [(x1,y1,10,.7,'#5684b9'),(x2,y2,21,1.,'#c55057')]:
        p=ease(u*2*phase)
        shadow(d,xx,yy+4,rr*p)
        py=lerp(240,yy-rr,p)
        line(d,[(xx,240),(xx,yy)],'#d8bfc1',2)
        particle(d,xx,py,rr,col)
    if landing>.85:
        circle(d,x2,y2-10,49,None,'#c55057',4)
        arrow(d,(x2+48,y2-12),(770,y2-62),CORAL,3,12)
        txt(d,792,y2-82,'ناحیهٔ حساس',23,CORAL,750)
        circle(d,x1,y1,30,None,'#4b8699',3)
        arrow(d,(x1-26,y1),(x1-95,y1-18),'#4b8699',3,10)
        txt(d,x1-95,y1-50,'خارج از مسیر حساس',20,TEAL,700,'mm')
    txt(d,1205,244,'هر ذره = نقص؟ خیر.',27,CORAL,800)
    for i,(label,expl,col) in enumerate([('اندازه و جنس','نسبت به ویژگی حساس',GOLD),('محل نشستن','داخل یا خارج مسیر بحرانی',TEAL),('مرحلهٔ فرایند','تغییر احتمال ایجاد عیب',VIOLET)]):
        y=299+92*i
        circle(d,1198,y,8,col)
        txt(d,1179,y,label,24,INK,700)
        txt(d,1179,y+35,expl,19,MUTE,500)
    txt(d,1205,585,'فقط یک بازنمایی کیفی است.',19,MUTE,550)

def scene2(d,u,t):
    rnd(d,(40,207,822,606),22,'#ffffff','#d6d9e7',2); rnd(d,(849,207,1240,606),22,'#fff','#d6d9e7',2)
    txt(d,793,240,'بار سطحی از تجمع شار رسوب',27,VIOLET,750)
    eng(d,67,241,'Nₛ(t) = J · t',23,VIOLET,700)
    x0,y0,x1,y1=107,548,784,280
    for val in [0,15,30,45,60]:
        y=y0-(val/60)*(y0-y1)
        line(d,[(x0,y),(x1,y)],'#e3e8ef',1)
        eng(d,x0-15,y,str(val),17,MUTE,500,'rm')
    for val in [0,15,30,45,60]:
        x=x0+(val/60)*(x1-x0)
        eng(d,x,y0+24,str(val),17,MUTE,500,'mm')
    line(d,[(x0,y1),(x0,y0),(x1,y0)],INK,2)
    eng(d,x0+10,y1-17,'particles / m²',16,MUTE,600)
    eng(d,x1-3,y0+46,'time (s)',16,MUTE,600,'rm')
    # time advances linearly; physical model line, no easing distortion
    elapsed=round(60*max(0,min(1,(u-.10)/.81)),1)
    X=x0+(elapsed/60)*(x1-x0);Y=y0-(elapsed/60)*(y0-y1)
    line(d,[(x0,y0),(x1,y1)],'#c5c2dd',3)
    line(d,[(x0,y0),(X,Y)],VIOLET,6)
    circle(d,X,Y,10,VIOLET,'#fff',3)
    rnd(d,(max(x0+5,min(X+13,x1-110)),max(y1+10,Y-50),max(x0+5,min(X+13,x1-110))+105,max(y1+10,Y-50)+33),11,'#eae4fb')
    eng(d,max(x0+5,min(X+13,x1-110))+52,max(y1+10,Y-50)+16,f'{elapsed:.1f}',19,VIOLET,750,'mm')
    txt(d,1209,244,'نمونهٔ فرضی',25,VIOLET,800)
    eng(d,1044,292,'J = C × v_d',29,INK,750,'mm')
    eng(d,1044,339,'C = 1000 m⁻³',24,TEAL,650,'mm')
    eng(d,1044,380,'v_d = 0.001 m/s',24,TEAL,650,'mm')
    rnd(d,(873,416,1216,486),14,'#eee9fa')
    eng(d,1044,451,'J = 1 m⁻² s⁻¹',26,VIOLET,800,'mm')
    txt(d,1208,518,'بار سطحی مورد انتظار در این لحظه',18,MUTE,550)
    txt(d,1208,568,fa(f'{elapsed:.1f}')+' ذره بر متر مربع',25,INK,750)
def scene3(d,u,t):
    rnd(d,(40,207,822,606),22,'#fff','#d8ddea',2);rnd(d,(849,207,1240,606),22,'#fffeff','#d8ddea',2)
    txt(d,793,239,'احتمال صفر نقص بحرانی',27,BLUE,750)
    eng(d,65,240,'Y = exp(−A D₀)',24,BLUE,720)
    x0,y0,x1,y1=105,548,782,285
    for val in [0,25,50,75,100]:
        yy=y0-val/100*(y0-y1);line(d,[(x0,yy),(x1,yy)],'#e3e8ef',1);eng(d,x0-15,yy,str(val)+'%',17,MUTE,500,'rm')
    for val in [0,1,2,3]:
        xx=x0+val/3*(x1-x0);eng(d,xx,y0+25,str(val),17,MUTE,500,'mm')
    line(d,[(x0,y1),(x0,y0),(x1,y0)],INK,2)
    def xy(v):return (x0+v/3*(x1-x0),y0-math.exp(-v)*(y0-y1))
    curve=[xy(j/100*3) for j in range(101)];line(d,curve,'#cad8ef',4)
    v=max(0,min(3,(u-.1)/.82*3));pts=[xy(j/120*v) for j in range(121)];line(d,pts,BLUE,6)
    X,Y=xy(v);circle(d,X,Y,11,BLUE,'#fff',3)
    val=math.exp(-v)*100
    eng(d,x1,y0+49,'A D₀  (dimensionless)',16,MUTE,600,'rm')
    txt(d,1206,247,'مدل پواسون ساده',27,BLUE,780)
    eng(d,1044,292,'A = 1 cm²',22,INK,650,'mm')
    eng(d,1044,329,f'D₀ = {v:.2f} cm⁻²',23,INK,650,'mm')
    rnd(d,(874,365,1216,461),17,'#e8effb')
    eng(d,1044,413,f'{val:.1f}%',54,BLUE,800,'mm')
    txt(d,1208,500,'فقط نقص بحرانی مستقل',23,INK,650)
    txt(d,1208,539,'و توزیع یکنواخت فرض شده.',21,MUTE,500)
    txt(d,1208,576,'از C هوا، بازده را مستقیم نسازید.',18,CORAL,650)
SC=[scene0,scene1,scene2,scene3]
def frame(t):
    i=max(j for j,st in enumerate(START) if t>=st);u=(t-START[i])/DURS[i]
    im=BGS[i].copy();d=ImageDraw.Draw(im)
    common(d,i,u,t);SC[i](d,u,t)
    # subtle fade between chapters, not long blank frames
    if i and u<.04:
        alpha=.13*(1-ease(u/.04));im=Image.blend(im,BGS[i],alpha)
    return im
if __name__=='__main__':
    if '--preview' in sys.argv:
        OUT.mkdir(parents=True,exist_ok=True)
        for k,t in enumerate([1.2,5.5,9.4,12.8,16,20.3,24.5,28.7,29.9]):
            frame(t).save(OUT/f'{k+1}.jpg',quality=95)
        sys.exit(0)
    cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','medium','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',str(OUT)]
    p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    for i in range(DUR*FPS):
        p.stdin.write(frame(i/FPS).tobytes())
        if i%120==0:print('frames',i,flush=True)
    p.stdin.close()
    if p.wait():raise SystemExit('ffmpeg failed')
    print(OUT,OUT.stat().st_size)
