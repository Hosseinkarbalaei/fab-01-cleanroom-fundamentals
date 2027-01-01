import {test} from 'node:test';import assert from 'node:assert/strict';import {hbmSample} from '../src/esd-hbm.js';
test('ideal HBM-inspired RC time constant and initial values',()=>{let v=hbmSample(100,0);assert(Math.abs(v.tauNs-150)<1e-9);assert(Math.abs(v.currentMA-66.6666666667)<1e-7);assert(Math.abs(v.initialEnergyUJ-.5)<1e-12)});
test('ideal RC decay after one time constant and energy scaling',()=>{let v=hbmSample(100,150);assert(Math.abs(v.voltageV-100/Math.E)<1e-10);assert(Math.abs(v.energyUJ-.5/Math.E**2)<1e-10);assert(Math.abs(hbmSample(200,0).energyUJ-2)<1e-12)});
test('invalid RC teaching inputs',()=>{assert.throws(()=>hbmSample(-1,0));assert.throws(()=>hbmSample(100,-1));assert.throws(()=>hbmSample(NaN,50))});
