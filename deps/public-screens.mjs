import chromium from '@sparticuz/chromium';import {chromium as pw} from 'playwright-core';import {pathToFileURL} from 'node:url';import path from 'node:path';
const b=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--enable-unsafe-swiftshader'],headless:true});
const p=await b.newPage({offline:true,viewport:{width:1366,height:768},reducedMotion:'reduce'});
await p.goto(pathToFileURL(path.resolve('index.html')).href);await p.waitForFunction(()=>!!window.lesson);await p.evaluate(()=>document.fonts.ready);
for(const [route,file] of [['walkthrough','virtual-fab'],['deposition','particle-deposition-model']]){
 await p.evaluate(id=>lesson.go(id),route);await p.waitForTimeout(1500);await p.screenshot({path:'docs/media/'+file+'.jpg',type:'jpeg',quality:85});
}
await b.close();
