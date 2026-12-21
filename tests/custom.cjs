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

const v=key=>p.locator('[data-variant="'+key+'"]').click()
const content=()=>p.locator('#ui').innerText()
await shot('start')
await c('plan');await c('samples');await c('sample-2');assert.match(await content(),/1497/);await c('samples');await c('sample-1');assert.equal(await p.locator('[data-a="launch"]').count(),1);await c('planReset');await p.locator('#slider').press('End');await v('0-2')
assert.match(await content(),/S2.*S1/);await shot('conflict')
await c('lang');assert.match(await content(),/Slate → Frost/);await c('lang');assert.match(await content(),/Slate → Frost/)
await c('balance');await shot('frost')
await v('5-1');await shot('heatsink')
await c('g1')
for(let i=0;i<3;i++){await v('2-'+i);await shot('gpu'+i)}
await c('balance');await shot('supply')
await c('planWide');await shot('ready')
assert.match(await content(),/1460/)
const file=p.waitForEvent('download');await c('receipt');const fs=require('node:fs');const lines=fs.readFileSync(await (await file).path(),'utf8')
for(const word of ['Frost','C12','Tower 180','850 W','16 GB','V90'])assert.ok(lines.includes(word))
await c('launch');assert.match(await content(),/Frost/);await tag('board');await shot('chip')
await c('plan');await c('planReset');await c('launch');await c('close');await p.reload();await c('build');assert.match(await content(),/C12/)
for(const id of seq.slice(1)){await tag(id);await practice(id,true)}
await c('power');await p.waitForSelector('[data-a="repair"].cta');await shot('custom')
assert.match(await content(),/Frost.*C12.*Tower 180.*16 GB.*V90.*850 W/)
await c('repair');await c('blind')
const map={DRAM:['ram',0],CPU:['eps',1],VGA:['pcie',2]}
for(const i of [1,2]){
 const key=(await p.locator('.fail').innerText()).split(' ').at(-1)
 await shot('blind'+i)
 await c('guess-'+map[key][0]);await c('rethink');await c('guess-'+map[key][0]);await shot('evidence'+i)
 await c('reason-'+map[key][1])
}
assert.match(await content(),/2\/2.*2\/2/)
await shot('report');await c('blind')
for(let i=0;i<2;i++){const led=(await p.locator('.fail').innerText()).split(' ').at(-1);await c('guess-'+map[led][0]);await c('reason-3')}
assert.match(await content(),/2\/2.*0\/2/);assert.equal(await p.locator('.diagnosis .ok').count(),2);await c('blind')
for(let i=0;i<2;i++){await c('guess-ssd');await c('reason-3')}
assert.match(await content(),/0\/2.*0\/2/);await c('practiceFault');await c('boot');await p.waitForSelector('[data-a="off"]')
await c('off');await c('plan');await c('lang');await sz(375,812);await v('0-2');await shot('mconfig');await c('repair');await c('blind');await shot('mblind')
assert.deepEqual(errors,[]);console.log('CUSTOM PASS')
}finally{await b.close()}})()
