"""Independent SI conversion / exact rational checks for new constant flux module.
Call with absolute path to models.mjs. Synthetic model only, not physical certification.
"""
import json, pathlib, random, subprocess, sys
from fractions import Fraction as F
from math import isclose
module=pathlib.Path(sys.argv[1]).resolve()
rng=random.Random(609)
# Sample UI grid and wider boundary cases; use integer numerator to avoid input rounding.
rows=[(0,.2,100,10),(3500,.2,100,10),(1000,1,10000,1),(8000,.8,100,30)]
for _ in range(2000):
    C=rng.randrange(0,100000);v=rng.randrange(0,2001)/1000;A=rng.randrange(1,10001)/10;t=rng.randrange(0,6001)/100
    rows.append((C,v,A,t))
js="""import {depositionFlux} from MODULE; let s='';for await(const x of process.stdin)s+=x;console.log(JSON.stringify(JSON.parse(s).map(x=>depositionFlux(...x))))""".replace("MODULE",json.dumps(module.as_uri()))
observed=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],input=json.dumps(rows).encode()))
maxrel=0;fields=0
for inp,o in zip(rows,observed):
    c,vm,a,tm=(F(str(x)) for x in inp)
    V=vm/F(1000); A=a/F(10000); t=60*tm
    # Independently calculate molecules crossing arbitrary area in time.
    expected_C_count=c*(V*t*A)
    reference={'flux':c*V,'loading':c*V*t,'expected':expected_C_count,'exposureSeconds':t,'areaM2':A}
    for k,v in reference.items():
        x,y=o[k],float(v); assert isclose(x,y,rel_tol=2e-15,abs_tol=1e-14),(inp,k,x,y)
        maxrel=max(maxrel,abs(x-y)/max(1,abs(y)));fields+=1
print(json.dumps({'case_count':len(rows),'scalar_comparisons':fields,'max_normalized_error':maxrel,'method':'exact rational SI conversion, independent Python Fractions'},indent=2))
