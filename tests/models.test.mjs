import {test} from 'node:test';import assert from 'node:assert/strict';
import {ISO_LIMITS_05,countConcentration,sampleCompare,concentration,poissonYield,filterExample} from '../src/models.mjs';
test('published thresholds and unit conversion',()=>{assert.equal(ISO_LIMITS_05[5],3520);assert.equal(countConcentration(100,28.316846592),3531.466672148859);assert.equal(countConcentration(35,10),3500);assert.equal(sampleCompare(35,10,5).below,true);assert.equal(sampleCompare(36,10,5).below,false);assert.throws(()=>countConcentration(1,0));});
test('well mixed mass balance limits and monotonicity',()=>{const x={initial:50000,source:0,volume:100,recirc:100,eta:.9997};assert.equal(concentration({...x,t:0}),x.initial);for(let i=0;i<100;i++){assert(concentration({...x,t:i+1})<concentration({...x,t:i}));}const steady=concentration({...x,source:5000,t:1000});assert(Math.abs(steady-5000/99.97)<1e-6);assert.equal(concentration({...x,recirc:0,source:100,t:5}),50005);});
test('Poisson and ideal filter',()=>{assert.equal(poissonYield(0,5),1);assert(Math.abs(poissonYield(1,1)-Math.E**-1)<1e-12);assert(poissonYield(2,1)<poissonYield(1,1));const r=filterExample(100000,.9997);assert(Math.abs(r.outlet-30)<1e-8);assert(Math.abs(r.captured+r.outlet-100000)<1e-8);});
import {zeroCountUpper,poissonDraw,seededRandom,twoZone} from '../src/models.mjs';
test('Zero count upper confidence bound and repeatable sampling',()=>{assert(Math.abs(zeroCountUpper(1)-2995.732273554)<1e-7);assert(Math.abs(zeroCountUpper(10)-299.5732273554)<1e-7);assert.equal(poissonDraw(0),0);let a=seededRandom(23),b=seededRandom(23);assert.deepEqual(Array.from({length:12},()=>poissonDraw(3,a)),Array.from({length:12},()=>poissonDraw(3,b)));});
test('Two zone exact conservation if removal/source absent',()=>{const o=twoZone({sourceA:0,sourceB:0,recircA:0,recircB:0,exchange:40,doorExchange:20});for(const r of o.rows){assert(r.a>=0&&r.b>=0);assert(Math.abs(r.a*100+r.b*60-5e6)<1e-6)}});
test('Two zone convergence to filtered one zone',()=>{const a=twoZone({exchange:0,doorExchange:0});assert(Math.abs(a.endA-concentration({t:10,initial:20000,source:120000,volume:100,recirc:100,eta:.9997}))<1e-7);assert(a.endA<a.rows[0].a);assert(twoZone({speed:.5}).energyRatio===.125);});

import {fanAffinity} from '../src/models.mjs';
test('normalized fan affinity: flow, pressure and power are distinct',()=>{
 assert.deepEqual(fanAffinity(1),{flowRatio:1,pressureRatio:1,powerRatio:1});
 assert.deepEqual(fanAffinity(0),{flowRatio:0,pressureRatio:0,powerRatio:0});
 assert(Math.abs(fanAffinity(.8).powerRatio-.512)<1e-12);
 assert(Math.abs(fanAffinity(.6).pressureRatio-.36)<1e-12);
 assert(fanAffinity(.7).powerRatio<fanAffinity(.8).powerRatio);
 assert.throws(()=>fanAffinity(-1));assert.throws(()=>fanAffinity(NaN));
});
