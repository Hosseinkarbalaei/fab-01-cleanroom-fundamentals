"""Independent RK4 reference for educational two-zone cleanroom concentration model.
Units: volume m³, time min, source particles/min, recirculation/exchange m³/min.
Neither facility measurements nor CFD. Local removal eta*Q/V, symmetric mass exchange.
"""
from math import exp, log
DEFAULT=dict(volumeA=100,volumeB=60,initialA=20000,initialB=50000,sourceA=120000,sourceB=30000,recircA=100,recircB=40,etaA=.9997,etaB=.9997,exchange=3,doorExchange=24,doorStart=2,doorEnd=3,speed=1,duration=10,target=3520)
def solve(overrides=None, dt=.002):
    p=DEFAULT|dict(overrides or {})
    a,b,t=p['initialA'],p['initialB'],0.
    va,vb=p['volumeA'],p['volumeB']
    if min(va,vb,dt)<=0: raise ValueError('invalid volume or step')
    def f(y,q):
        x,z=y
        k=q*(z-x)
        return ((p['sourceA']-p['etaA']*p['recircA']*p['speed']*x+k)/va,
                (p['sourceB']-p['etaB']*p['recircB']*p['speed']*z-k)/vb)
    def plus(y,k,h):return tuple(v+h*d for v,d in zip(y,k))
    rows=[(t,a,b)]
    while t<p['duration']-1e-10:
        h=min(dt,p['duration']-t)
        for edge in (p['doorStart'],p['doorEnd']):
            if t+1e-9<edge<t+h-1e-9:h=edge-t
        q=p['exchange']+(p['doorExchange'] if p['doorStart']<=t+h/2<p['doorEnd'] else 0)
        y=(a,b);k1=f(y,q);k2=f(plus(y,k1,h/2),q);k3=f(plus(y,k2,h/2),q);k4=f(plus(y,k3,h),q)
        a,b=tuple(v+h*(w+x*2+y*2+z)/6 for v,w,x,y,z in zip(y,k1,k2,k3,k4))
        t+=h;rows.append((t,a,b))
    return rows
def zero_count_upper(liters, confidence=.95):
    return -log(1-confidence)*1000/liters
if __name__=='__main__':
    rows=solve()
    print('Educational reference only; final concentration:',rows[-1])
