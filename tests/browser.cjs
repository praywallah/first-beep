const {chromium}=require('playwright-core'),url=require('url'),path=require('path');
(async()=>{let b=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']});
try{require('fs').mkdirSync('test-output',{recursive:true});let p=await b.newPage({offline:true,viewport:{width:1366,height:768},reducedMotion:process.env.MOTION?'no-preference':'reduce'});p.setDefaultTimeout(35000);
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERR',e.message)});p.on('console',e=>console.log(e.text().slice(0,200)));
if(process.env.FLAT)await p.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:orig.call(this,type,...args)}});
await p.goto(url.pathToFileURL(path.resolve('index.html')).href);await p.evaluate(()=>document.fonts.ready);
let shot=async n=>{if(process.env.FLAT)return;await p.waitForTimeout(process.env.MOTION?1100:350);await p.screenshot({path:'test-output/'+n+'.jpg',quality:90,fullPage:true})}
let c=async a=>p.locator('[data-a="'+a+'"]').first().click(),tag=async id=>p.locator('[data-part="'+id+'"]').click(),sz=async(width,height)=>p.setViewportSize({width,height});
const assert=require('node:assert').strict;
async function practice(id,exam=false){
 if(id==='cpu'){if(!exam){await shot('align');await c('lock')}for(let i=0;i<3;i++)await c('turn');await c('lock');if(exam)for(let i=0;i<3&&await p.locator('[data-a="turn"]').count();i++){await c('turn');await c('lock')}}
 if(id==='cooler'){if(!exam){await shot('screws');await tag('s0');await tag('s1');await tag('s2');await tag('s3');await tag('s1')}else for(let j of [1,3,2,0])await c('turn-'+j)}
 if(id==='pcie'){if(!exam){await shot('cables');await c('plug-0')}await c('plug-1')}
}
const seq=['board','cpu','ram','ssd','paste','cooler','psu','atx','eps','gpu','pcie','panel'];
if(process.env.FLAT){await c('parts');await c('learn-cooler')}else await tag('cooler');await c('next');await shot('inspect3d');await c('build');await shot('first');await tag('psu');assert.equal(await p.locator('.pin.missed').count(),1);assert.equal(await p.locator('.pin.recommend').count(),1);await shot('wrong'); await c('hint');await shot('hint')
for(const [i,key] of seq.entries()){if(i===2||i===8||i===10)await shot('step'+i);await tag(key);await practice(key)}
await c('power');await p.waitForSelector('[data-a="repair"].cta',{timeout:24000});await shot('complete');await c('review');assert.equal(await p.locator('.recap section').count(),4);await c('close');await c('repair');await shot('repairs');
for(let [n,key] of ['ram','eps','pcie','ssd'].entries()){
 await c('case-'+n);await c('boot');await p.waitForSelector('[data-a="off"]',{timeout:24000});await c('off');if(n===0){await shot('inspect');await tag('eps');await c('fix');await c('off')}
 await tag(key);await shot('fault'+n);await c('twin');if(n===0)await shot('good');await c('twin');await c('fix');await c('verify');await p.waitForSelector('[data-a="repair"]:not(.active)',{timeout:24000});await p.locator('#ui [data-a="repair"]').click();console.log('Solved',n)
}
await c('plan');await c('g1');await p.locator('[data-variant="2-2"]').click();assert.equal(await p.locator('[data-a="balance"]').count(),1);await c('lang');await shot('plan');await c('planReset');await c('g1');await p.locator('#slider').press('Home');await p.locator('[data-variant="1-1"]').click();await c('balance');assert.match(await p.locator('#overlay').innerText(),/16/);await c('exam');for(let id of seq){await c('pick-'+id);await practice(id,true)}await c('power');await p.waitForSelector('[data-a="repair"].cta',{timeout:24000});await p.locator('#logo').click()
await sz(390,844);await shot('mobile');await c('build');await shot('mbuild');await c('repair');await shot('mrepair');assert.deepEqual(errors,[]);console.log('PASS')
}finally{await b.close()}})()
