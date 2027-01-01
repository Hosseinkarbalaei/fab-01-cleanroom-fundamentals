// Compile independent C++ reference; compare actual browser model functions.
// Inputs are synthetic QA fixtures, not reported measurements.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {countConcentration,zeroCountUpper,poissonYield,fanAffinity,filterExample,twoZone} from '../src/models.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const build=spawnSync(process.env.CXX||'g++',['-std=c++17','-O2','-Wall','-Wextra','-Wpedantic','cleanroom_reference.cpp','-o','cleanroom_reference'],{cwd,encoding:'utf8'});if(build.status!==0)throw Error(build.stderr||'C++ compiler unavailable');
const test=spawnSync('./cleanroom_reference',['--self-test'],{cwd,encoding:'utf8'});if(test.status!==0)throw Error(test.stderr);console.log(test.stderr.trim());
const base={volumeA:100,volumeB:60,initialA:20000,initialB:50000,sourceA:120000,sourceB:30000,recircA:100,recircB:40,etaA:.9997,etaB:.9997,exchange:3,doorExchange:24,doorStart:2,doorEnd:3,speed:1,duration:10};
const zones=[];
for(let i=0;i<96;i++){let j=i%4,k=Math.floor(i/4)%6,l=Math.floor(i/24);zones.push({...base,volumeA:65+9*k,volumeB:45+5*j,initialA:1000+1900*k,initialB:22000+3100*j,sourceA:1000+15000*k,sourceB:6000+2200*j,recircA:60+13*k,recircB:18+11*j,etaA:.975+.006*j,etaB:.97+.007*j,exchange:1+l,doorExchange:12+4*k,doorStart:1.3,doorEnd:1.3+.33*(j+1),speed:.55+.12*l,duration:7.15});}
const simple=Array.from({length:108},(_,i)=>({area:.15+(i%12)*.22,density:.03+(i%9)*.22,count:i%47,liters:[1,2,5,10,20,100][i%6],confidence:[.8,.9,.95,.99][i%4],speed:.5+(i%6)*.1,inlet:(i+1)*1000,efficiency:[.7,.95,.9997,1][i%4]}));
const scalarKeys=['area','density','count','liters','confidence','speed','inlet','efficiency'];
const zoneKeys=['volumeA','volumeB','initialA','initialB','sourceA','sourceB','recircA','recircB','etaA','etaB','exchange','doorExchange','doorStart','doorEnd','speed','duration'];
const input=[...simple.map(p=>'S '+scalarKeys.map(k=>p[k]).join(' ')),...zones.map(p=>'Z '+zoneKeys.map(k=>p[k]).join(' '))].join('\n')+'\n';
const x=spawnSync('./cleanroom_reference',[],{cwd,input,encoding:'utf8',maxBuffer:16*1024*1024});if(x.status!==0)throw Error(x.stderr||'C++ verifier failed');
const rows=x.stdout.trim().split('\n').map(r=>r.split(' ').map(Number));if(rows.length!==simple.length+zones.length)throw Error('wrong case count');
let maxScalar=0,maxZone=0,maxEnergy=0;const rel=(a,b)=>Math.abs(a-b)/Math.max(1,Math.abs(b));
for(let i=0;i<simple.length;i++){const p=simple[i],g=rows[i],js=[poissonYield(p.area,p.density),countConcentration(p.count,p.liters),zeroCountUpper(p.liters,p.confidence),fanAffinity(p.speed).powerRatio,filterExample(p.inlet,p.efficiency).outlet];js.forEach((v,k)=>{maxScalar=Math.max(maxScalar,rel(v,g[k]))});}
for(let i=0;i<zones.length;i++){const js=twoZone({...zones[i],dt:.05}),g=rows[i+simple.length];maxZone=Math.max(maxZone,rel(js.endA,g[0]),rel(js.endB,g[1]));maxEnergy=Math.max(maxEnergy,rel(js.energyRatio,g[2]));}
if(maxScalar>1e-10||maxEnergy>1e-10||maxZone>.0015)throw Error(JSON.stringify({maxScalar,maxZone,maxEnergy}));
console.log(JSON.stringify({cppSelfTests:5,scalarCases:simple.length,scalarComparisons:simple.length*5,twoZoneCases:zones.length,twoZoneFinalConcentrationComparisons:zones.length*2,energyComparisons:zones.length,maxScalarRelativeError:maxScalar,maxTwoZoneRelativeError:maxZone,maxEnergyRelativeError:maxEnergy,passed:true},null,2));
