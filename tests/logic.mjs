import test from 'node:test'
import assert from 'node:assert/strict'
import {keys,steps,targets,points,post,faults,boot} from '../src/lesson.js'
test('12 distinct steps in two languages',()=>{
 assert.equal(new Set(keys).size,12)
 for(const row of steps){assert.equal(row.length,7);assert.ok(row.every(s=>s.trim().length))}
})
for(const [i,id] of keys.entries())test('One accessible point for '+id,()=>{
 const opts=targets[i];assert.equal(new Set(opts).size,3);
 assert.equal(opts.filter(k=>k===id).length,1)
 for(const k of opts){assert.ok(points[k]?.every(Number.isFinite))}
})
for(const [id,led] of faults)test('POST stops at '+led,()=>{
 assert.equal(boot(id).at(-1),led);assert.ok(keys.includes(id))
 assert.equal(boot(id).length,post.indexOf(led)+1)
})
test('Repair restores full check sequence',()=>assert.deepEqual(boot(null),['CPU','DRAM','VGA','BOOT']))
import {catalog,minimum,normalize,suggest,totals} from '../src/config.js'
import {normalizeState,sites,mismatch,diagnostic} from '../src/feedback.js'
test('Every marked location and every startup stop has bilingual help',()=>{
 for(const id of keys){
  assert.equal(sites[id]?.length,4);assert.equal(mismatch[id]?.length,2)
  assert.ok([...sites[id],...mismatch[id]].every(v=>v.trim().length))
 }
 for(const led of post)assert.equal(diagnostic[led]?.length,6)
})
test('Every budget can be met and suggestions use a minimum number of swaps',()=>{
 const all=catalog.reduce((prev,row)=>prev.flatMap(a=>row.map((_,i)=>[...a,i])),[[]])
 assert.equal(all.length,144)
 assert.equal(Math.min(...all.map(k=>totals(k,0).cost)),minimum)
 for(let limit=minimum;limit<=1700;limit+=10){
  const valid=all.filter(k=>totals(k,limit).ok)
  for(const kit of all){
   const proposal=suggest(kit,limit)
   assert.ok(totals(proposal,limit).ok)
   const edits=k=>k.filter((v,i)=>v!==kit[i]).length
   assert.equal(edits(proposal),Math.min(...valid.map(edits)))
  }
 }
})
test('V90 is viable with a larger supply. A smaller supply can fail both checks.',()=>{
 const x=totals([0,0,2,0],900)
 assert.equal(x.over,250);assert.equal(x.short,53)
 assert.deepEqual(suggest([0,0,2,0],1200),[0,0,2,1,0,0])
 assert.equal(totals([0,0,2,1],1200).ok,true)
 assert.deepEqual(suggest([0,1,0,0],690),[0,0,0,0,0,0])
})
test('Restoring partial and damaged browser saves is safe',()=>{
 const x=normalizeState({step:97,ru:true,passed:true,solved:[2,2,-1,88],errors:['ram','ram','<img>'],limit:9},keys)
 assert.equal(x.step,0);assert.equal(x.passed,false);assert.equal(x.limit,690)
 assert.deepEqual(x.solved,[2]);assert.deepEqual(x.errors,['ram'])
 assert.deepEqual(normalize([1,0,2]),[1,0,2,0,0,0])
 assert.deepEqual(normalize(['1',-1,65,null]),[0,0,0,0,0,0])
})

test('A faster chip needs both a new socket and sufficient cooling',()=>{
 const v=[2,0,0,0,0,0],x=totals(v,1700)
 assert.equal(x.mismatch,true);assert.equal(x.heat,60)
 assert.deepEqual(suggest(v,1700,0),[2,0,0,0,1,1])
 assert.equal(totals([2,1,2,1,1,1],1700).ok,true)
 assert.equal(totals([1,1,1,0,1,1],1700).ok,false)
})

test('All 40 compatible kits meet the socket, thermal and power rules',()=>{
 const all=catalog.reduce((prev,row)=>prev.flatMap(a=>row.map((_,i)=>[...a,i])),[[]])
 const good=all.filter(a=>totals(a,1700).ok)
 assert.equal(good.length,40)
 for(const a of good){
  assert.equal(a[0]===2,a[4]===1)
  assert.ok(a[0]===0||a[5]===1)
  assert.ok(a[2]!==2||a[3]===1)
 }
})
test('Keep the last selection whenever it can fit the budget',()=>{
 const kit=[2,0,0,0,0,0]
 assert.equal(suggest(kit,955,0)[0],2)
 assert.equal(suggest(kit,950,0)[0],0)
 assert.deepEqual(suggest([2,0,2,0,1,1],1460,2),[2,0,2,1,1,1])
})
