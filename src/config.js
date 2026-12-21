export const categories=['cpu','ram','gpu','psu','board','cooler']
export const catalog=[
 [['C4','4 cores · S1','4 ядра · S1',105,65],['C8','8 cores · S1','8 ядер · S1',185,105],['C12','12 cores · S2','12 ядер · S2',290,155]],
 [['16 GB','2 × 8 DDR5','2 × 8 DDR5',55,8],['32 GB','2 × 16 DDR5','2 × 16 DDR5',92,12]],
 [['V40','8 GB','8 ГБ',210,160],['V60','12 GB','12 ГБ',340,220],['V90','24 GB','24 ГБ',670,425]],
 [['650 W','520 W target','до 520 Вт',65,650],['850 W','680 W target','до 680 Вт',110,850]],
 [['Slate','S1 · DDR5','S1 · DDR5',90,35],['Frost','S2 · DDR5','S2 · DDR5',135,40]],
 [['Air 95','≤ 95 W CPU','CPU до 95 Вт',25,3],['Tower 180','≤ 180 W CPU','CPU до 180 Вт',60,6]]
]
export const reference=[1,1,1,0,0,1]
export const minimum=690,maximum=1700
export const normalize=kit=>catalog.map((row,i)=>Number.isInteger(kit?.[i])&&row[kit[i]]?kit[i]:0)
export function totals(kit,limit){
 const v=normalize(kit),list=v.map((j,i)=>catalog[i][j])
 const cost=140+list.reduce((sum,r)=>sum+r[3],0)
 const watts=37+list.reduce((sum,r,i)=>i===3?sum:sum+r[4],0), ceiling=list[3][4]*.8
 const socket=v[0]===2?'S2':'S1', boardSocket=v[4]?'S2':'S1', cooling=v[5]?180:95
 const mismatch=socket!==boardSocket, heat=Math.max(0,list[0][4]-cooling)
 return {list,cost,watts,ceiling,limit,socket,boardSocket,cooling,mismatch,heat,over:Math.max(0,cost-limit),short:Math.max(0,watts-ceiling),ok:cost<=limit&&watts<=ceiling&&!mismatch&&!heat}
}
const options=catalog.reduce((a,row)=>a.flatMap(prev=>row.map((_,j)=>[...prev,j])),[[]])
const valid=options.map(v=>[v,totals(v,Infinity)]).filter(([,x])=>x.ok)
export function suggest(input,limit,keep=-1){
 const kit=normalize(input)
 let best,score=Infinity
 for(const [choice,x] of valid){
  if(x.cost>limit)continue
  const delta=choice.reduce((sum,j,i)=>sum+(kit[i]===j?0:100+(i===keep?1000:0)+Math.abs(kit[i]-j)*4+([0,1,2].includes(i)&&j<kit[i]?20:0)),0)
  const rank=delta+x.cost/10000
  if(rank<score){score=rank;best=choice}
 }
 return best?.slice()
}
export function spec(row,ru){return ru?row[0].replace(' GB',' ГБ').replace(' W',' Вт'):row[0]}
export function planning({ui,foot,kit,limit,txt,ru,ico,btn,view,all,save,preview,launch,keep,setKeep,group,setGroup}){
 const units=txt(' W',' Вт');
 const labels=[txt('Processor','Процессор'),txt('Memory','Память'),txt('Graphics','Видеокарта'),txt('Power supply','Блок питания'),txt('Motherboard','Плата'),txt('Cooling','Охлаждение')];
 const buttons=[0,4,5,2,1,3].map((i,n)=>{const row=catalog[i];return '<fieldset data-page="'+(n<3?0:1)+'"><legend>'+labels[i]+'</legend><div class="variants">'+row.map((r,j)=>
 '<button data-variant="'+i+'-'+j+'" aria-pressed="'+(kit[i]===j)+'"><strong>'+spec(r,ru)+'</strong><span>'+r[ru?2:1]+'</span><b>$'+r[3]+(i!==3?' · '+r[4]+units:'')+'</b></button>').join('')+'</div></fieldset>'}).join('')
 ui.innerHTML='<div class="config"><div class="configtop"><h2>'+txt('Configure','Конфигуратор')+'</h2><div class="configlinks">'+btn('samples',txt('Examples','Примеры'),'base')+btn('details',ico('help')+' '+txt('Base kit','Основа'),'base')+'</div></div><div id="meters"></div><div class="groups">'+btn('g0',txt('CPU & board','CPU и плата'))+btn('g1',txt('GPU, RAM & power','GPU, ОЗУ и питание'))+'</div>'+buttons+'<div id="verdict" aria-live="polite"></div><div id="order"></div></div>';
 foot.innerHTML='<label class="label" for="slider">'+txt('Budget','Бюджет')+' <output id="money"></output></label><div class="ruler"><input type="range" min="690" max="1700" step="10" value="'+limit+'" id="slider"></div>'+btn('planReset',txt('Reset','Сбросить'),'secondary');
 const $=s=>document.getElementById(s);
 function measure(value,max,money=false){
  const fmt=n=>money?'$'+n:n+units
  return '<div class="meter '+(value>max?'warn':'')+'"><div><strong>'+fmt(value)+'</strong> / '+fmt(max)+'</div><div class="scale"><i style="width:'+Math.min(100,100*value/max)+'%"></i></div></div>'
 }
 let next
 function show(g){
  group=g;setGroup(g)
  ui.querySelectorAll('fieldset').forEach(el=>el.hidden=Number(el.dataset.page)!==g)
  ui.querySelectorAll('.groups button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===g)))
 }
 for(let i=0;i<2;i++)ui.querySelector('[data-a="g'+i+'"]').onclick=()=>{show(i);preview(i?'gpu':'cpu')}
 show(group)
 
 function refresh(){
  const {cost,watts,ceiling,over,short,ok,mismatch,heat,socket,boardSocket,cooling}=totals(kit,limit);
  $('meters').innerHTML=measure(cost,limit,true)+measure(watts,ceiling);
  $('money').textContent='$'+limit;
  $('slider').style.setProperty('--progress',((limit-minimum)*100/(maximum-minimum))+'%');
  const errs=[];
  if(mismatch)errs.push('CPU '+socket+txt(' needs a matching board. Selected ',' требует плату с тем же сокетом. Выбран ')+boardSocket)
  if(heat)errs.push('CPU '+catalog[0][kit[0]][4]+units+' > '+txt('cooler ','кулер ')+cooling+units)
  if(over)errs.push(txt('Over budget by $','Сверх бюджета на $')+over);
  if(short)errs.push(txt('Over power target by ','Сверх лимита мощности на ')+short+units);
  next=ok?null:suggest(kit,limit,keep);
  const swaps=next?.map((j,i)=>kit[i]===j?null:spec(catalog[i][kit[i]],ru)+' → '+spec(catalog[i][j],ru)).filter(Boolean);
  $('verdict').className=ok?'valid':'invalid';
  $('verdict').innerHTML=ok?ico('check')+'<span>'+txt('Fits with $','В запасе $')+(limit-cost)+txt(' and ',' и ')+(ceiling-watts)+units+txt(' to spare.','.')+'</span>':
   ico('cross')+'<span>'+errs.join(' · ')+'<br><b>'+txt('Try ','Попробуй ')+swaps.join(' · ')+'</b></span>';
  $('order').innerHTML=ok?btn('launch',txt('Build this PC','Собрать этот ПК')+ico('arrow'),'cta')+btn('receipt',txt('Save list','Список')+' ↓','secondary'):btn('balance',txt('Apply suggested changes','Применить замены')+ico('arrow'),'cta');
  ui.querySelectorAll('[data-variant]').forEach(el=>{
    const [i,j]=el.dataset.variant.split('-').map(Number);
    el.setAttribute('aria-pressed',String(kit[i]===j));
    el.classList.toggle('needs',!!next&&kit[i]===j&&next[i]!==j)
  });
  const a=$('order').firstChild;
  a.onclick=()=>{if(ok)launch();else{const id=categories[next.findIndex((v,i)=>v!==kit[i])];kit.splice(0,6,...next);show(['gpu','ram','psu'].includes(id)?1:0);refresh();preview(id);$('order').firstChild.focus({preventScroll:true})}};
  if(ok)$('order').lastChild.onclick=download
  save(limit)
 }
 function download(){
  const x=totals(kit,limit);
  if(!x.ok)return;
  const lines=['First Beep   /   '+txt('Training configuration','Учебная конфигурация'),txt('Case, fans and 1 TB SSD','Корпус, вентиляторы и SSD 1 ТБ')+' · $140 · 37'+units,...x.list.map((r,i)=>labels[i]+' · '+spec(r,ru)+' · '+r[ru?2:1]+' · $'+r[3]+(i!==3?' · '+r[4]+units:'')),'',txt('Total','Итого')+' $'+x.cost+' / $'+limit,txt('Load','Нагрузка')+' '+x.watts+units+' / '+x.ceiling+units,txt('Includes 20% reserve. Illustrative values.','Учебные значения с учётом резерва 20%.')];
  const a=document.createElement('a');a.download='First-Beep-kit.txt';a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(lines.join('\n'));a.click()
 }
 function select(i,j){keep=i;setKeep(i);kit[i]=j;refresh();preview(categories[i])}
 ui.querySelectorAll('[data-variant]').forEach(el=>{el.onclick=()=>select(...el.dataset.variant.split('-').map(Number))})
 $('slider').oninput=e=>{limit=+e.target.value;refresh()};
 foot.querySelector('[data-a="planReset"]').onclick=()=>{keep=-1;setKeep(-1);show(0);kit.fill(0);limit=900;$('slider').value=900;refresh();preview('');ui.scrollTop=0};
 refresh();preview('')
}
