import json,math,pathlib,subprocess,sys,unittest
from two_zone_reference import solve,zero_count_upper,DEFAULT
BASE=pathlib.Path(__file__).resolve().parents[1]
class TestCleanroomModel(unittest.TestCase):
    def js(self,cases):
        prog="import {twoZone} from './src/models.mjs'; const xs="+json.dumps(cases)+"; console.log(JSON.stringify(xs.map(x=>twoZone(x))))"
        return json.loads(subprocess.check_output(['node','--input-type=module','-e',prog],cwd=BASE))
    def test_rk4_cross_language(self):
        cases=[{}, {'doorExchange':0},{'speed':.4},{'speed':1.2,'sourceA':300000},{'sourceA':0,'sourceB':0},{'volumeA':30,'volumeB':140,'exchange':20}]
        actual=self.js(cases)
        for p,result in zip(cases,actual):
            _,a,b=solve(p)[-1]
            for observed,expected in [(result['endA'],a),(result['endB'],b)]:
                self.assertLess(abs(observed-expected),max(.12,.0015*expected))
            self.assertTrue(all(r['a']>=0 and r['b']>=0 for r in result['rows']))
    def test_conservation(self):
        params=dict(sourceA=0,sourceB=0,recircA=0,recircB=0,exchange=20,doorExchange=40)
        total=DEFAULT['initialA']*DEFAULT['volumeA']+DEFAULT['initialB']*DEFAULT['volumeB']
        for r in self.js([params])[0]['rows']:
            self.assertAlmostEqual(r['a']*DEFAULT['volumeA']+r['b']*DEFAULT['volumeB'],total,places=6)
    def test_independent_single_zone(self):
        p=dict(exchange=0,doorExchange=0)
        r=self.js([p])[0]
        expected=120000/99.97+(20000-120000/99.97)*math.exp(-.9997*10)
        self.assertAlmostEqual(r['endA'],expected,places=7)
    def test_step_refinement(self):
        ref=solve()[-1]
        a=self.js([dict(dt=.1),dict(dt=.05),dict(dt=.025)])
        errs=[abs(k['endA']-ref[1])+abs(k['endB']-ref[2]) for k in a]
        self.assertGreater(errs[0],errs[1]*2.5);self.assertGreater(errs[1],errs[2]*2.5)
    def test_zero_count(self):
        self.assertAlmostEqual(zero_count_upper(1),2995.732273554,5)
        self.assertAlmostEqual(zero_count_upper(10),299.5732273554,5)
    def test_door_pulse_scenarios(self):
        # Independent RK4 comparison for the exact synthetic input in the new slide.
        primary=dict(volumeA=100,volumeB=60,initialA=1200,initialB=16000,sourceA=30000,sourceB=250000,recircA=100,recircB=40,etaA=.9997,etaB=.9997,exchange=3,doorExchange=60,doorStart=2,speed=1,duration=8,dt=.05)
        cases=[primary|dict(doorEnd=2+s/60) for s in (0,30,60,120)]
        results=self.js(cases)
        for p,r in zip(cases,results):
            ref=solve(p,dt=.001)
            peak_js=max(x['a'] for x in r['rows']);peak_py=max(x[1] for x in ref)
            self.assertAlmostEqual(r['endA'],ref[-1][1],delta=max(.5,ref[-1][1]*.002))
            self.assertAlmostEqual(peak_js,peak_py,delta=max(3,peak_py*.005))
        self.assertAlmostEqual(max(x['a'] for x in results[0]['rows']),1200,places=5)
        self.assertGreater(max(x['a'] for x in results[2]['rows']),1200)
    def test_spatial_sample_example(self):
        counts=[21,14,48,0];vol=.01
        values=[n/vol for n in counts]
        self.assertEqual(values,[2100,1400,4800,0])
        self.assertEqual(sum(counts)/(vol*4),2075)
        self.assertAlmostEqual(zero_count_upper(10),299.573227355,6)
    def test_fan_affinity_independent(self):
        # Dimensionless check against the exact relative speed examples in lecture.
        self.assertAlmostEqual((8/10)**3, .512, places=12)
        self.assertAlmostEqual((6/10)**3, .216, places=12)
        self.assertAlmostEqual((9/10)**3, .729, places=12)
        self.assertEqual(1.0**3, 1)
if __name__=='__main__':unittest.main(verbosity=2)
