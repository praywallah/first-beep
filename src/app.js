import {reference,totals,normalize,planning,spec,catalog,categories} from './config.js'
import {normalizeState,sites,mismatch,diagnostic} from './feedback.js'
import {createView,centers} from './view.js'
import {steps,keys,points,targets,faults,post,boot} from './lesson.js'
const $=id=>document.getElementById(id), txt=(a,b)=>ru?b:a;
const ui=$('ui'), foot=document.querySelector('footer'),modal=$('modal');
const svg={play:'M7 4v16l13-8Z',pause:'M8 5v14m8-14v14',arrow:'M3 12h18m-7-7 7 7-7 7',back:'M21 12H3m7-7-7 7 7 7',cross:'m5 5 14 14m0-14L5 19',plus:'M4 12h16M12 4v16',minus:'M4 12h16',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',layers:'m2 8 10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',full:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5',power:'M12 2v10M7 5a9 9 0 1 0 10 0',help:'M12 11v6m0-10v1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',check:'m3 13 6 6 12-14'}
const ico=n=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+svg[n]+'"/></svg>';
const btn=(a,t,c='',extra='')=>'<button data-a="'+a+'" class="'+c+'" '+extra+'>'+t+'</button>',icon=(a,n,t)=>btn(a,ico(n),'icon','title="'+t+'" aria-label="'+t+'"'),cta=(a,t)=>btn(a,t+ico('arrow'),'cta');
function load(){try{return JSON.parse(localStorage.getItem('beep-v1'))||{}}catch{return {}}}
const mem=normalizeState(load(),keys);let ru=new URLSearchParams(location.search).get('lang')==='en'?false:mem.ru||false,mode='home',expl=.89,view,toastId,step=mem.step||0,exam=false,stage='pick',faultID=0,suspect='',tried=[],twin=false,testing=0,kit=normalize(mem.kit),limit=mem.limit||900;
let active=Array.isArray(mem.active)&&mem.active.length===6&&totals(mem.active,1700).ok?normalize(mem.active):reference.slice(),page=0,keep=-1
const model=id=>{const i=categories.indexOf(id);return i<0?'':spec(catalog[i][active[i]],ru)}
const kitName=()=>['board','cpu','cooler','ram','gpu','psu'].map(model).join(' · ')
function modelTag(id){
 const i=categories.indexOf(id)
 if(i<0)return ''
 const r=catalog[i][active[i]]
 return '<div class="buildspec">'+model(id)+'<span> · '+r[ru?2:1]+(i===3?'':' · '+r[4]+txt(' W',' Вт'))+'</span></div>'
}
function launch(){
 if(!totals(kit,limit).ok)return
 if(active.join()===kit.join()){startBuild(false);return}
 if(step&&!mem.passed){
  box(txt('Replace current build?','Заменить сборку?'),desc(txt('This starts a new PC. Your current build will reset. Completed repairs are kept.','Установка нового комплекта сбросит текущую сборку. Пройденные ремонты сохранятся.'))+stack(cta('replaceKit',txt('Start new build','Начать новую сборку'))+mini('close',txt('Cancel','Отмена'))))
 }else replaceKit()
}
function replaceKit(){
 if(!totals(kit,limit).ok)return
 active=kit.slice();step=0;mem.errors=[];mem.passed=false;startBuild(false)
}
function save(){try{Object.assign(mem,{ru,step,kit,limit,active});localStorage.setItem('beep-v1',JSON.stringify(mem))}catch{}}
function toast(msg){$('status').textContent=msg;$('status').classList.add('visible');clearTimeout(toastId);toastId=setTimeout(()=>$('status').classList.remove('visible'),3300)}
function box(title,inner){modal.innerHTML='<div class="row"><small>First Beep</small>'+icon('close','cross',txt('Close','Закрыть'))+'</div><h2>'+title+'</h2>'+inner;if(!modal.open)modal.showModal()}
function name(id){return id==='case'?txt('Chassis','Корпус'):steps[keys.indexOf(id)]?.[ru?2:1]||id}
let inspected='cpu';
function explain(id){
 if(id==='cooler'&&!active[5])return txt('The copper core carries heat into radial fins. Air passes between them and carries the heat away.','Медный сердечник передаёт тепло рёбрам по кругу. Воздух проходит между ними и уносит тепло.')
 return steps[keys.indexOf(id)]?.[ru?6:5]||''
}
function learn(id){if((mode==='home'||mode==='inspect')&&id!=='case'){inspected=id;go('inspect');return}
 const i=keys.indexOf(id);box(name(id),'<p>'+(i<0?txt('The open side gives you access to the board. Rotate the model to inspect the intake fans and rear ports.','Открытая сторона даёт доступ к плате. Поверни модель, чтобы осмотреть решётки и вентиляторы.'):explain(id))+'</p><p>'+(i<0?'':steps[i][ru?4:3])+'</p>'+cta('close',txt('Back to model','К модели')))}
function nav(){
 document.documentElement.lang=ru?'ru':'en';document.body.className=mode==='home'?'home':mode==='repair'?'night':'light';
 $('menu').innerHTML=[['build','Build','Сборка'],['repair','Repair','Ремонт'],['plan','Configure','Подбор'],['exam','Test','Экзамен']].map(([id,a,b])=>btn(id,txt(a,b),(mode==='build'&&exam?'exam':mode)===id?'active':'')).join('');
 $('utility').innerHTML=icon('help','help',txt('Help','Справка'))+btn('lang',ru?'RU ⇄':'EN ⇄','lang','title="'+txt('Русский','English')+'"');
 $('tools').innerHTML=(!view.orbit||mode==='home'?'':icon('out','minus',txt('Zoom out','Отдалить'))+icon('in','plus',txt('Zoom in','Приблизить'))+icon('reset','reset',txt('Reset view','Сброс камеры')));
}
function homeScene(reset=false){
 const tags=expl>.70?[['cooler',.20],['cpu',.33],['ram',.22],['gpu',.24]].map(([key,lift],i)=>({key,text:i+1,name:name(key),lift})):[];
 view.set({kit:active,home:true,explode:expl,power:false,tags},reset);
}
function home(){
 ui.innerHTML='<h1>'+txt('Inside <br>the box.','Что <br>внутри?')+'</h1><hr><p class="sub">'+txt('Build a PC in 3D. When the fans spin but the screen stays dark, can you tell why?','Собери ПК в 3D. Вентиляторы крутятся, а экран чёрный. Сумеешь найти причину?')+'</p>'+cta('build',step===12&&mem.passed?txt('Build report','Итоги сборки'):step>0?txt('Resume build','Продолжить'):txt('Begin assembly','Начать сборку'));
 foot.innerHTML=icon('demo','play',txt('Play assembly','Анимация сборки'))+'<label class="label" for="slider">'+txt('Explode view','Разборка')+'</label><div class="ruler"><input type="range" min="0" max="100" value="'+Math.round(expl*100)+'" id="slider"></div><span class="mono" id="percent"></span>'+icon('parts','layers',txt('Parts index','Каталог деталей'))+icon('full','full',txt('Full screen','Полный экран'));
 const update=()=>{$('slider').style.setProperty('--progress',expl*100+'%');$('percent').textContent=Math.round(expl*100)+'%'};
 $('slider').oninput=e=>{halt();expl=+e.target.value/100;update();homeScene()};update();homeScene(true)
 if(!view.orbit){
  ui.querySelector('.sub').textContent=txt('Build a PC on a diagram and diagnose a failed boot.','Собери ПК по схеме и найди причину сбоя при запуске.')
  foot.innerHTML=btn('parts',ico('layers')+' '+txt('Parts index','Каталог деталей'))+'<div class="spacer"></div>'+icon('full','full',txt('Full screen','Полный экран'))
 }
}
function render(){
 const scrollKey=[mode,mode==='build'?count():'',task,mode==='repair'?stage+guess+answers.length:'',mode==='inspect'?inspected:'',exam].join('/');
 const prior=ui.dataset.screen===scrollKey?ui.scrollTop:0;ui.dataset.screen=scrollKey;
 const old=document.activeElement,restore=old?.dataset?.a,part=old?.dataset?.part;
 halt();nav();
 document.body.dataset.mode=mode;
 const overlay=$('overlay');if(overlay)overlay.remove();
 if(mode!=='repair')$('stage').classList.remove('scan');if(mode==='home')home();else if(mode==='build')assembly();else if(mode==='plan')plan();else if(mode==='inspect')inspect();else repair();ui.scrollTop=prior;save();
 const focus=restore?document.querySelector('[data-a="'+restore+'"]:not(:disabled)'):part?document.querySelector('[data-part="'+part+'"]'):null;
 if(focus)focus.focus({preventScroll:true});
 if(errorKey&&!(mode==='repair'&&twin))syncError();
 if(errorKey&&ui.scrollHeight>ui.clientHeight)ui.querySelector('.feedback')?.scrollIntoView({block:'nearest'});
 if(task&&focus&&ui.contains(focus)&&ui.scrollHeight>ui.clientHeight)focus.scrollIntoView({block:'nearest'});
}
function pick(key){halt();if(mode==='plan'){preview(categories.includes(key)?key:'')}else if(mode==='home'){learn(key)}else if(mode==='build')install(key);else if(mode==='repair')diagnose(key)}
$('logo').onclick=()=>go('home');
function go(id){if(hand){hand=null;view.carry(null)}clearError();clearTimeout(testing);working=false;clearTimeout(transition);busy=false;task='';modal.close();mode=id;window.scrollTo(0,0);render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.matches('nav .active'))return;act(b.dataset.a)});
function act(a){
 if(a==='details')box(txt('Base kit','Основа сборки'),desc(txt('The $140 base includes the case, fans and a 1 TB SSD (37 W). All boards take DDR5. Match S1 or S2 to the CPU, check cooler capacity and keep 20% of PSU power in reserve.','В $140 входят корпус, вентиляторы и SSD 1 ТБ (37 Вт). Обе платы принимают DDR5. Сверь сокет S1 или S2, отвод тепла кулером и оставь 20% мощности БП в запасе.'))+desc(txt('These models and prices are fictional. Suggested swaps keep your last pick when possible. Start a build to use these parts everywhere.','Модели и цены учебные. Подбор старается сохранить последний выбор. Начни сборку, чтобы использовать детали во всех режимах.'))+cta('close',txt('Got it','Понятно')));
 if(a==='replaceKit'){replaceKit();return}
 if(a==='demo'){if(movie)halt();else tour();return}
 halt();
 if(a==='close')modal.close();
 if(a==='lang'){ru=!ru;clearError();if(!busy)render();else{nav();save()}}
 if(a==='reset')view.reset();
 if(a==='in'||a==='out')view.magnify(a==='in'?1.3:1/1.3);
 if(a==='full'&&!document.fullscreenEnabled){toast(txt('Full screen unavailable','Полный экран недоступен'));return}
 if(a==='full'){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch(()=>toast(txt('Full screen unavailable','Полный экран недоступен')))}
 if(a==='parts')box(txt('Parts index','Каталог деталей'),'<div class="stack">'+keys.map((k,i)=>btn('learn-'+k,'<small>'+('0'+(i+1)).slice(-2)+'</small>'+name(k)+'<b>↗</b>','plain')).join('')+'</div>');
 if(a.startsWith('learn-'))learn(a.slice(6));
 if(a==='help')box(txt('At the bench','В мастерской'),'<p>'+txt('Drag to rotate. Scroll to zoom. Select a part to inspect it. Use the slider to pull the PC apart.','Вращай модель перетаскиванием, меняй масштаб колёсиком. Нажми на деталь для описания. Ползунок раздвигает узлы.')+'</p><p>'+txt('This is a fictional training kit. Mounting hardware, fan leads and front I/O are simplified. For a real PC, disconnect mains power, use static precautions and follow the parts manuals. Never open a power supply.','Это учебная модель. Крепёж, провода вентиляторов и передней панели упрощены. На реальном ПК отключи питание от сети, защити детали от статики и следуй инструкциям производителей. Не вскрывай блок питания.')+'</p>'+cta('close',txt('Got it','Понятно')));
 dispatch(a)
}
// Merged into app by the build step
let n=0,exErrors=[],complete=false,tip='',working=false,leds=[],results=false;
const all=['case',...keys],seq=n=>['case',...keys.slice(0,n)];
const count=()=>exam?n:step;
let positions=targets.map(arr=>arr.slice());
const num=i=>String(i).padStart(2,'0');
const kicker=t=>'<small class="kicker"><i class="dot"></i>'+t+'</small>';
const desc=t=>'<p class="detail">'+t+'</p>';
const note=t=>'<div class="note">'+t+'</div>';
const stack=t=>'<div class="stack">'+t+'</div>';
const mini=(key,label)=>btn(key,label,'secondary');
const list=(key,label,done=false)=>btn(key,label+'<b>'+(done?'✓':'↗')+'</b>','plain');
const tag=(key,i,pos=key==='cooler'&&!active[5]?[-.68,1.05,-.035]:points[key])=>({key,text:i+1,name:txt('Point ','Точка ')+(i+1),pos,kind:'target'});
const back=()=>btn('home',ico('back')+'<span>'+txt('Home','Домой')+'</span>');
const solved=()=>mem.solved||[];
let task='',turns=1,used=[],transition,busy=false;
function inspect(){
 const id=inspected,i=keys.indexOf(id);
 const conf={cpu:.98,board:5.7,gpu:4.55,ram:2.5,ssd:1.55,psu:3.35,panel:7,eps:6.8,pcie:4.4,atx:5.6,paste:.34,cooler:2.7};
 const center={eps:[-.65,.15,-.66],pcie:[.25,-1.23,.25],atx:[.41,-.73,-.6]}[id];
 const label=txt('Parts index','Каталог');
 ui.innerHTML=kicker(label+'　'+num(i+1)+' / 12')+'<h2>'+name(id)+'</h2>'+modelTag(id)+desc(explain(id))+note(steps[i][ru?4:3])+stack(cta('build',txt('Go to assembly','К сборке'))+btn('parts',label));
 view.set({kit:active,parts:[id],focus:id,span:conf[id],center,inspect:true,tags:[]});
 foot.innerHTML=back()+'<div class="spacer"></div>'+btn('prev',ico('back')+'<span>'+txt('Previous','Назад')+'</span>')+btn('next',txt('Next part','Далее')+' '+ico('arrow'))
}
let errorKey='',revealKey='';
function clearError(){tip='';errorKey='';revealKey=''}
function feedbackBox(){
 if(!tip&&!errorKey)return '';
 const drop=errorKey==='drop',bad=errorKey&&errorKey!=='hint';
 const text=drop?txt('Drop the part on a numbered circle or choose its number below.','Отпусти деталь на кружке с номером или нажми номер под деталью.'):tip;
 return '<div class="feedback '+(bad?'bad':'good')+'" role="alert">'+ico(bad?'cross':'help')+'<div>'+text+'</div></div>'
}
function syncError(){
 const mark=(key,c)=>{
  if(!key)return;
  const action=mode==='repair'&&keys.includes(key)?'part-'+key:/^s[0-3]$/.test(key)?'turn-'+key[1]:keys.includes(key)?'pick-'+key:key;
  document.querySelectorAll('[data-part="'+key+'"],[data-a="'+action+'"]').forEach(b=>{
   b.classList.add(c);
   const desc=c==='missed'?txt('Incorrect','Ошибка'):txt('Next step','Следующий шаг');
   b.setAttribute('aria-label',(b.getAttribute('aria-label')||b.textContent)+' · '+desc)
  })
 };
 if(errorKey!=='drop'&&errorKey!=='hint')mark(errorKey,'missed');
 mark(revealKey,'recommend');
 if(revealKey)view.guide?.(revealKey)
}
function prep(){
 let i=count(),id=keys[i],parts=seq(i),tags=[],center=centers[id],span=3.4,body='';
 const head=kicker(txt('Hands on','Практика')+' / '+num(i+1));
 if(task==='cpu'){
  parts.push('cpu');center=[-.23,1.05,-.46];span=2.15;
  body='<h2>'+(exam?txt('CPU orientation','Положение CPU'):txt('Match the marks.','Совмести метки.'))+'</h2>'+desc(exam?txt('Orient and seat the processor.','Сориентируй и установи процессор.'):txt('On the left is the socket. Rotate the chip on the right so both gold triangles point to the same corner.','Слева сокет, справа процессор. Поверни его так, чтобы золотые треугольники были в одинаковых углах.'))+stack(mini('turn',ico('reset')+' '+txt('Rotate 90°','Повернуть на 90°'))+cta('lock',txt('Seat processor','Установить процессор')))
 }else if(task==='cooler'){
  if(!active[5])center=[-.68,1.05,-.14];parts.push('cooler');span=2.82;
  const xy=[[-1.16,1.53],[-.20,1.53],[-.20,.57],[-1.16,.57]];
  tags=xy.map(([x,y],j)=>({key:'s'+j,text:used.includes(j)?'✓':j+1,name:txt('Screw ','Винт ')+(j+1),pos:[x,y,active[5]?.61:-.035],kind:used.includes(j)?'target fixed':'target'}));
  body='<h2>'+txt('Even pressure.','Равномерный прижим.')+'</h2>'+desc(exam?txt('Choose the order for the four screws.','Выбери порядок затяжки четырёх винтов.'):txt('Tighten one corner, then its diagonal opposite. Repeat with the other pair. Each point represents a sequence of small turns.','Подтяни один угол, затем противоположный по диагонали. Повтори со второй парой. Каждая точка обозначает серию небольших поворотов.'))+
  '<div class="targets screws">'+xy.map((_,j)=>btn('turn-'+j,used.includes(j)?'✓':j+1,'choice',used.includes(j)?'disabled':'')).join('')+'</div>';
 }else{
  span=2.9;
  body='<h2>'+txt('Which plug?','Какой штекер?')+'</h2>'+desc(txt('Two cables have eight contacts. Choose the last missing GPU lead. Other required leads are already connected.','У обоих кабелей по восемь контактов. Выбери последний кабель видеокарты. Остальные нужные кабели уже подключены.'))+
  stack(['CPU · EPS 4 + 4','VGA · PCIe 6 + 2'].map((x,j)=>btn('plug-'+j,'<span class="pins p'+j+'">'+Array.from({length:8},()=>'<i></i>').join('')+'</span>'+x,'plain')).join(''))
 }
 ui.innerHTML=head+body+feedbackBox();
 view.set({kit:active,parts,focus:id,center,span,tags,turns,align:task==='cpu',screws:task==='cooler'},true);
 foot.innerHTML=btn('cancel',ico('back')+'<span>'+txt('Back to points','К выбору места')+'</span>')+'<div class="spacer"></div><small>'+name(id)+'</small>'
}
function reject(message){const id=keys[count()];if(exam){if(!exErrors.includes(id))exErrors.push(id)}else if(!mem.errors.includes(id))mem.errors.push(id);tip=message;render()}
function screw(i){
 if(used.includes(i))return;
 if(used.length%2===1&&Math.abs(used.at(-1)-i)!==2){
  const prev=used.at(-1),next=(prev+2)%4;
  errorKey='s'+i;revealKey=exam?'':'s'+next;
  reject(exam?txt('Incorrect sequence.','Проверь порядок затяжки.'):txt('Screw ','Винт ')+(i+1)+txt(' is adjacent to ',' рядом с винтом ')+(prev+1)+'. '+txt('For even pressure, tighten the opposite corner next → ','Для равномерного прижима затяни противоположный угол → ')+(next+1)+'.');return
 }
 used.push(i);clearError();if(used.length===4)commit();else render()
}
function assembly(){
 view.loadKit?.(active)
 if(task){prep();return}
 const i=count(),total=steps.length;
 const test=exam?txt('Practical test','Экзамен'):txt('Guided build','Сборка');
 if(i===total){
  if(complete){
   const log=exam?exErrors:(mem.errors||[]);
   ui.innerHTML=kicker(txt('POST complete','Проверка пройдена'))+'<h2>'+txt('First boot.','Первый запуск.')+'</h2>'+desc(kitName()+' · SSD 1 TB')+checks()+
    note(txt('Correct on the first try','С первой попытки')+' · '+(total-new Set(log).size)+' / '+total+(log.length?'<br>'+txt('Review','Повторить')+' · '+[...new Set(log)].map(name).join(', '):''))+
    (log.length?btn('review',txt('Review missed steps','Разобрать ошибки')+ico('arrow'),'plain review'):'')+
    stack(cta('repair',txt('Diagnose a fault','Найти поломку'))+mini(exam?'exam':'restart',txt('Build again','Собрать заново')))
  }else{
   ui.innerHTML=kicker(test+' / 12')+'<h2>'+txt('Power on.','Включение.')+'</h2>'+desc(txt('The monitor is connected. Start the PC and watch the power-on self-test (POST).','Монитор подключён. Включи ПК и проследи за самопроверкой при запуске (POST).'))+
   checks()+stack(btn('power',ico('power')+' '+(working?txt('Testing…','Проверка…'):txt('Power on','Включить')),'cta',working?'disabled':''))
  }
 }else{
  const [id,en,r,how,howRu,why,whyRu]=steps[i],p=positions[i];
  const prompt=exam?txt('Choose the installation point. No hints in the practical test.','Выбери место установки. На экзамене подсказок нет.'):txt(how,howRu);
  const label=txt('Where does it go?','Куда установить?');
  ui.innerHTML=kicker(test+' / '+num(i+1)+' — 12')+'<h2>'+txt(en,r)+'</h2>'+modelTag(id)+desc(prompt)+feedbackBox()+
  '<button class="tray" id="item" type="button"><img draggable="false" alt="" src="'+(thumbs[id+'-'+model(id)]??=view.thumb(id))+'"><span>'+txt('Drag part to a point','Перетащи на метку')+'<small>'+txt('Or select below','Или выбери номер')+'</small></span></button>'+
  '<div class="stack"><b>'+label+'</b><div class="targets">'+p.map((key,j)=>btn('pick-'+key,String(j+1),'choice','aria-label="'+txt('Point ','Точка ')+(j+1)+'"')).join('')+'</div>'+
  (exam?'':btn('hint',ico('help')+'<span>'+txt('Show me why','Объяснить')+'</span>','plain'))+'</div>';
 }
 view.set({kit:active,parts:seq(i),install:true,check:working?leds.at(-1):'',power:complete||working,tags:i<total?positions[i].map((k,j)=>tag(k,j)):[]},false);
 foot.innerHTML='<div class="progress"><small>'+txt('Installed','Установлено')+' '+i+' / '+total+'</small><div class="bar">'+keys.map((_,j)=>'<i class="'+(j<i?'done':i===j?'now':'')+'"></i>').join('')+'</div></div>'+
 (exam?btn('leave',txt('Exit test','Выйти')):btn('undo',ico('back')+'<span>'+txt('Undo','Отменить')+'</span>','',i&&!working&&!complete&&!busy?'':'disabled'))+btn('restart',ico('reset')+'<span>'+txt('Restart','Заново')+'</span>','',working?'disabled':'');
}
const thumbs={};
function install(key){
 if(busy)return;
 if(task){if(task==='cooler'&&/^s[0-3]$/.test(key))screw(+key[1]);return}
 const i=count(),id=keys[i];
 if(!id){if(!working)learn(key);return}
 if(!targets[i].includes(key)){toast(txt('Select one of the numbered points.','Выбери одну из точек с номером.'));return}
 if(id!==key){
  const pos=k=>txt('Point ','Точка ')+(positions[i].indexOf(k)+1);
  errorKey=key;revealKey=exam?'':id;
  reject(exam?pos(key)+txt(' does not fit. Try another point.',' не подходит. Попробуй другую точку.'):
   '<b>'+pos(key)+' · '+sites[key][+ru]+'</b><br>'+mismatch[key][+ru]+'<div class="correction"><strong>→ '+pos(id)+' · '+sites[id][+ru]+'</strong>'+sites[id][2+Number(ru)]+'</div>');
  return
 }
 clearError();
 if(['cpu','cooler','pcie'].includes(id)){task=id;used=[];tip='';turns=exam?Math.floor(Math.random()*3)+1:1;render();return}
 commit()
}
function commit(){
 const id=keys[count()],was=task;task='';
 clearError();tip='';if(exam)n++;else step++;
 view.reset();render();
 if(count()===steps.length)view.reset();
 if(view.orbit&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  busy=true;
  ui.innerHTML=kicker(txt('Fitting part','Монтаж')+' / '+num(count()))+'<h2>'+name(id)+'</h2>'+modelTag(id)+desc(explain(id));
  transition=setTimeout(()=>{busy=false;if(mode==='build')render()},was==='cooler'||was==='cpu'?790:1360)
 }
 
}
function checks(fault=null){
 return '<div class="faults">'+post.map((k,i)=>'<small class="'+(leds.includes(k)?k===fault?'fail':'ok':'')+'">'+(leds.includes(k)?k===fault?'● ':'✓ ':'○ ')+k+'</small>').join('')+'</div>'
}
function power(broken){
 if(working)return;
 const key=broken?faults[faultID][0]:null;
 const path=boot(key);working=true;leds=[];stage='testing';render();
 function tick(){
   if(leds.length<path.length){
    leds.push(path[leds.length]);render();testing=setTimeout(tick,420)
   }else{
    working=false;
    if(mode==='build'){complete=true;if(!exam)mem.passed=true}
    else if(broken){stage='stalled';suspect='';twin=false}
    else{stage='success';mem.solved=[...new Set([...solved(),faultID])]}
    
    render()
   }
 }
 testing=setTimeout(tick,350)
}
const candidates=['eps','ram','ssd','pcie'];
// Two machines present the same symptom. Hold feedback until both decisions are made.
let pair=[],answers=[],guess='',order=[],reasons=[]
function shuffled(items){
 const copy=items.slice()
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy
}
function round(){
 guess='';order=shuffled(candidates);reasons=shuffled([0,1,2,3])
 if(answers.length<2){faultID=pair[answers.length];leds=boot(faults[faultID][0])}
 stage=answers.length===2?'debrief':'predict';clearError();render();view.reset()
}
function challenge(){
 const done=stage==='debrief',f=faults[faultID]
 const why=[
  txt('The CPU passed. Memory training stopped before graphics.','CPU прошёл проверку. Память не инициализировалась до проверки графики.'),
  txt('The first check failed. Memory testing never began.','Сбой уже на первом этапе. Проверка памяти не началась.'),
  txt('Memory passed. The board stalled while starting graphics.','Память прошла проверку. Плата остановилась при запуске графики.'),
  txt('Graphics passed. The board failed to find a boot drive.','Графика прошла проверку. Плата не нашла загрузочный диск.')
 ]
 const labels={ram:txt('Memory seating','Посадка памяти'),eps:txt('CPU power cable','Кабель питания CPU'),pcie:txt('GPU power cable','Кабель видеокарты'),ssd:txt('System drive','Системный диск')}
 let html=kicker(txt('Blind diagnosis','Без подсказок')+' / '+(done?'02':num(answers.length+1))+' — 02')
 if(!done){
  html+='<h2>'+txt('Fans spin. No picture.','Экран не включается.')+'</h2>'+desc(txt('PC ','ПК ')+(answers.length?'B':'A')+txt(' · Fans are running. Read the last power-on test before unplugging.',' · Вентиляторы работают. Изучи результат запуска перед отключением питания.'))+checks(f[1])
  if(guess)html=kicker(txt('PC ','ПК ')+(answers.length?'B':'A')+' · '+labels[guess])+checks(f[1])
  html+=guess?desc(txt('Which observation supports your choice?','Какое наблюдение подтверждает твой выбор?'))+stack(reasons.map(i=>list('reason-'+i,why[i])).join('')):
    desc(txt('After disconnecting power, what would you check first?','Что проверишь первым после отключения питания?'))+stack(order.map(k=>list('guess-'+k,labels[k])).join(''))
 }else{
  const right=answers.filter(x=>x.key===faults[x.id][0]).length,evidence=answers.filter(x=>x.reason===x.id).length
  html+='<h2>'+txt('Same symptom. Different stops.','Один симптом. Два сбоя.')+'</h2>'+note(txt('First check','Первый шаг')+' '+right+'/2 · '+txt('Evidence','Обоснование')+' '+evidence+'/2')
  for(const [i,x] of answers.entries()){
   const [key,led]=faults[x.id],ok=key===x.key&&x.reason===x.id
   const mark=(right,label)=>'<span class="'+(right?'ok':'fail')+'">'+(right?'✓ ':'× ')+label+'</span>'
   html+='<div class="diagnosis"><b>'+(i?'B':'A')+' · '+led+' → '+labels[key]+'</b><div>'+mark(key===x.key,txt('Check','Выбор'))+'　'+mark(x.reason===x.id,txt('Evidence','Обоснование'))+'</div>'+why[x.id]+(ok?'':'<p>'+txt('Your answer','Твой ответ')+' · '+(key===x.key?'':labels[x.key]+' ')+(x.reason===x.id?'':why[x.reason])+'</p>')+'</div>'
  }
  html+=desc(txt('A light narrows the search. Inspect and retest to confirm a cause.','Индикатор сужает круг причин. Подтверди диагноз осмотром и повторным запуском.'))+stack(cta('practiceFault',txt('Verify a diagnosis','Проверить диагноз'))+mini('blind',txt('Try another pair','Ещё два ПК')))
 }
 ui.innerHTML='<div class="blind">'+html+'</div>'
 foot.innerHTML=btn('repair',ico('back')+txt('Workshop','Мастерская'))+'<div class="spacer"></div>'+(guess&&!done?btn('rethink',txt('Change choice','Изменить выбор')):'')
 view.set({kit:active,parts:all.filter(k=>!['panel','paste'].includes(k)),power:!done,dark:true,tags:[]},true)
}
function repair(){
 const f=faults[faultID],id=f[0],st=stage;
 if(['predict','debrief'].includes(st)){$('stage').classList.remove('scan');challenge();return}
 const live=['success','testing','stalled'].includes(st), repaired=st==='success'||st==='repaired'||(st==='testing'&&results);
 let html='',tags=[],focus=null;
 if(st==='pick'){
  html=kicker(txt('Workshop','Мастерская')+' / '+solved().length+' — 4')+'<h2>'+txt('Find the fault.','Найди сбой.')+'</h2>'+
   desc(txt('Four PCs. Each fails a different check at startup. Choose a work order.','Четыре компьютера останавливаются на разных проверках запуска. Выбери заказ.'))+
   stack(cta('blind',txt('Blind diagnosis · 2 PCs','Без подсказок · 2 ПК'))+faults.map((ff,i)=>list('case-'+i,'<small>'+num(i+1)+'</small>'+txt(ff[2],ff[3]),solved().includes(i))).join(''));
 }else{
  html=kicker(txt('Case ','Заказ ')+num(faultID+1)+' / 04');
  if(st==='start'||st==='testing'||st==='stalled'){
   html+='<h2>'+txt(f[2],f[3])+'</h2>'+desc(txt(f[4],f[5]))+checks(repaired?null:f[1]);
   if(st==='stalled')html+='<div role="alert" class="feedback bad">'+ico('cross')+'<div><b>'+f[1]+' · '+diagnostic[f[1]][+ru]+'</b><br>'+diagnostic[f[1]][2+Number(ru)]+'</div></div>'+stack(cta('off',txt('Unplug & inspect','Обесточить и осмотреть')));
   else html+=stack(btn('boot',ico('power')+(working?txt('Testing…','Проверка…'):txt('Test startup','Проверить запуск')),'cta',working?'disabled':''))
  }
  if(st==='inspect'){
   html+='<h2>'+txt('Trace the stop.','Где сбой?')+'</h2>'+checks(f[1])+desc(txt('Power disconnected. Pick a connection to examine up close.','Питание отключено. Выбери соединение для осмотра.'))+
    stack(candidates.map((k,j)=>list('part-'+k,num(j+1)+'　'+name(k),tried.includes(k))).join(''));
   tags=candidates.map((k,j)=>tag(k,j));if(tried.length){errorKey='hint';revealKey=id;html+=note('→ '+num(candidates.indexOf(id)+1)+' · '+name(id))}
  }
  if(st==='look'){
   focus=suspect;
   const tipAt={ram:[.63,1.76,-.38],ssd:[-.96,.10,-.59],eps:points.eps,pcie:points.pcie};
   tags=[{key:focus,pos:tipAt[focus],text:'',name:name(focus),kind:'scope'+(twin?' reference':'')}];
   html+='<h2>'+name(suspect)+'</h2>'+(twin?'<div class="feedback good">'+ico('check')+txt('Working PC · All checks passed','Исправный ПК · Все проверки пройдены')+'</div>':checks(f[1]))+desc(twin?txt('Compare the seating depth with your PC.','Сравни глубину посадки с твоим ПК.'):diagnostic[faults.find(ff=>ff[0]===suspect)[1]][4+Number(ru)])+
    stack(btn('twin',ico('layers')+'<span>'+ (twin?txt('Show faulty PC','Вернуть неисправный ПК'):txt('Compare working PC','Сравнить с исправным'))+'</span>','secondary'))+
    (twin?'':feedbackBox())+stack((twin?'':cta('fix',txt('Check & reseat','Проверить посадку')))+btn('off',txt('Inspect another part','Осмотреть другой узел')));
  }
  if(st==='repaired'){
   focus=id;html+='<h2>'+txt('Connection fixed.','Контакт есть.')+'</h2>'+desc(txt(f[6],f[7]))+note(txt('The original stop was ','Первый сбой — ')+f[1]+txt('. Run the same check again to verify.','. Повтори ту же проверку после ремонта.'))+stack(cta('verify',txt('Reconnect & test','Подключить и проверить')))
  }
  if(st==='success'){
   html+='<h2>'+txt('Back online.','Запуск есть.')+'</h2>'+checks()+desc(txt(f[6],f[7]))+note(txt('First stop','Первый сбой')+' · '+f[1]+' → '+txt('All checks passed','Все проверки пройдены')+'<br>'+txt('Parts checked','Осмотрено узлов')+' · '+(tried.length+1))+
   stack(cta('case-'+((faultID+1)%4),txt('Next case','Следующий заказ'))+btn('repair',txt('All work orders','Все заказы')))
  }
 }
 ui.innerHTML=html;
 const ref=twin&&st==='look';if(st==='look')ribbon('<span>'+ (ref?txt('Working PC','Исправный ПК'):txt('Your PC','Твой ПК'))+' · '+name(suspect)+'</span>','partlabel');
 $('stage').classList.toggle('scan',st==='pick'&&!!view.orbit);
 if(st==='pick')view.set({kit:active,dark:true,parts:['board','cpu','ram','ssd'],focus:'board',center:[-.32,.91,-.73],span:2.55,tags:[]});
 else view.set({kit:active,parts:all.filter(k=>!['panel','paste'].includes(k)),power:live,dark:true,check:live&&st!=='success'?leds.at(-1):'',stalled:st==='stalled',focus,span:focus==='ram'?3.95:focus==='eps'?2.15:3.05,fault:repaired||ref||st==='pick'?'':id,tags},st!=='look');
 foot.innerHTML=(st==='pick'?back():btn('repair',ico('back')+'<span>'+txt('All cases','Все заказы')+'</span>'))+'<div class="spacer"></div><span class="power">'+ico('power')+(live?txt('Power on','Под питанием'):ref?txt('Reference PC','Исправный ПК'):txt('Power disconnected','Питание отключено'))+'</span>';
}
function diagnose(key){
 if(stage==='pick'){learn(key);return}
 if(!['inspect','look'].includes(stage)){toast(txt('Use the work order on the bench.','Следуй заданию в мастерской.'));return}
 if(!candidates.includes(key)){toast(txt('Choose one of the four marked parts.','Выбери один из четырёх отмеченных узлов.'));return}
 clearError();suspect=key;stage='look';twin=false;tip='';render();view.reset()
}
function ribbon(content,kind=''){
 const previous=$('overlay');if(previous)previous.remove();
 const el=document.createElement('div');el.id='overlay';el.className=kind;el.innerHTML=content;$('stage').append(el)
}
function preview(id){
 const i=categories.indexOf(id);
 const span={cpu:1.24,gpu:5.2,ram:2.9,psu:3.75,board:5.65,cooler:2.64}[id]
 const center=id==='cooler'&&!kit[5]?[-.68,1.05,-.26]:undefined
 view.set({parts:id?[id]:all.filter(k=>!['paste','panel'].includes(k)),tags:[],kit,focus:id,span,center,layout:true,inspect:!!id},true)
 if(i>=0)ribbon('<span>'+name(id)+' · '+spec(catalog[i][kit[i]],ru)+'</span>'+btn('planWide',txt('Whole PC','Весь ПК')+' ↗'),'partlabel');
 else ribbon('<span>'+txt('Training kit · 20% power reserve','Учебная сборка · запас 20%')+'</span>','partlabel');
}
const examples=[
 [[0,0,0,0,0,0],690,'First build','Первый ПК'],
 [[1,1,1,0,0,1],1000,'Balanced workstation','Рабочая станция'],
 [[2,1,2,1,1,1],1500,'High power','Максимум мощности']
]
function sampleList(){
 const rows=examples.map(([k,b,en,r],i)=>btn('sample-'+i,'<span>'+txt(en,r)+'<small>'+[0,2,4,5].map(j=>spec(catalog[j][k[j]],ru)).join(' · ')+'</small></span><b>$'+totals(k,b).cost+'</b>','plain')).join('')
 box(txt('Starting points','Примеры сборок'),desc(txt('Load a kit and adjust any part. Your current build stays saved until you start a new one.','Выбери комплект и меняй детали. Текущая сборка сохранится, пока ты не начнёшь новую.'))+stack(rows))
}
function plan(){planning({ui,foot,kit,limit,txt,ru,ico,btn,view,all,save:value=>{limit=value;save()},preview,launch,keep,setKeep:i=>keep=i,group:page,setGroup:g=>page=g})}
function startBuild(isExam){
 exam=isExam;complete=false;working=false;leds=[];tip='';
 positions=targets.map(row=>{let shift=isExam?1+Math.floor(Math.random()*2):0;return row.slice(shift).concat(row.slice(0,shift))});
 if(isExam){n=0;exErrors=[]}
 else if(step===12&&mem.passed){complete=true;leds=post.slice()}
 go('build');view.reset()
}
function dispatch(a){
 if(a==='blind'){pair=shuffled([0,1,2]).slice(0,2);answers=[];round();return}
 if(a==='rethink'){guess='';render();return}
 if(a.startsWith('guess-')){guess=a.slice(6);render();return}
 if(a.startsWith('reason-')&&guess){
  answers.push({id:faultID,key:guess,reason:+a.slice(-1)});round();return
 }
 if(a==='practiceFault'){
  const x=answers.find(x=>x.key!==faults[x.id][0]||x.reason!==x.id)||answers[0]
  a='case-'+x.id
 }

 if(a==='review'){
  const log=exam?exErrors:mem.errors;
  box(txt('Review missed steps','Разбор ошибок'),'<div class="recap">'+keys.filter(k=>log.includes(k)).map(k=>{
   const i=keys.indexOf(k);
   return '<section><small>'+num(i+1)+' · '+name(k)+'</small><p>'+steps[i][ru?4:3]+'</p><b>'+sites[k][+ru]+'</b> · '+sites[k][2+Number(ru)]+'</section>'
  }).join('')+'</div>')
 }
 if(a==='samples'){sampleList();return}
 if(a.startsWith('sample-')){
  const [values,budget]=examples[+a.slice(-1)]
  kit=values.slice();limit=budget;keep=-1;page=0;modal.close();render();ui.scrollTop=0;return
 }
 if(a==='planWide')preview('');
 if(a==='next'||a==='prev'){inspected=keys[(keys.indexOf(inspected)+(a==='next'?1:11))%12];render()}
 if(a==='cancel'){task='';clearError();render();view.reset()}
 if(a==='turn'){turns++;const help=!!errorKey&&!exam;clearError();if(help){errorKey='hint';revealKey=turns%4?'turn':'lock';tip=turns%4?txt('Turns remaining → ','Осталось поворотов → ')+(4-turns%4):txt('Marks aligned. Seat the CPU.','Метки совпали. Установи процессор.')}render()}
 if(a==='lock'){if(turns%4===0)commit();else{
  errorKey='lock';revealKey=exam?'':'turn';
  reject(exam?txt('Incorrect orientation.','Неверное положение.'):txt('The gold triangles are in different corners.','Золотые треугольники в разных углах.')+' '+txt('Turns needed before seating the CPU','Поворотов до установки')+' → '+(4-turns%4)+'.')
 }}
 if(a.startsWith('turn-'))screw(+a.slice(-1));
 if(a==='plug-0'){
  errorKey=a;revealKey=exam?'':'plug-1';
  reject(exam?txt('Incorrect cable.','Кабель не подходит.'):txt('EPS 4+4 powers the CPU. Use PCIe 6+2 for this graphics card.','EPS 4+4 питает процессор. Для этой видеокарты выбери PCIe 6+2.'))
 }
 if(a==='plug-1')commit();
 if(a==='undo'&&(busy||complete||working))return;
 if(['home','leave'].includes(a)){go('home');return}
 if(a==='plan'){page=0;go('plan');view.reset()}
 if(a==='build'||a==='exam')startBuild(a==='exam');
 if(a.startsWith('pick-'))install(a.slice(5));
 if(a==='hint'){const id=keys[count()];errorKey='hint';revealKey=id;tip='<b>'+txt('Point ','Точка ')+(positions[count()].indexOf(id)+1)+' · '+sites[id][+ru]+'</b> '+sites[id][2+Number(ru)]+' '+explain(id);render()}
 if(a==='undo'&&step>0){clearError();step--;complete=false;mem.passed=false;tip='';render()}
 if(a==='restart')box(txt('Start over?','Начать заново?'),'<p>'+txt('This clears the current assembly. Your solved repairs stay saved.','Текущая сборка будет сброшена. Завершённые ремонты сохранятся.')+'</p>'+stack(cta('confirm',txt('Start over','Начать заново'))+mini('close',txt('Cancel','Отмена'))));
 if(a==='confirm'){if(!exam){step=0;mem.passed=false;mem.errors=[]}startBuild(exam)}
 if(a==='power')power(false);
 if(a==='repair'||a.startsWith('case-')){
  stage=a==='repair'?'pick':'start';if(stage==='start')faultID=+a.slice(5);
  working=false;results=false;leds=[];tried=[];suspect='';tip='';twin=false;go('repair');
 }
 if(a==='boot'||a==='verify'){results=a==='verify';power(!results)}
 if(a==='off'){stage='inspect';clearError();twin=false;render()}
 if(a.startsWith('part-'))diagnose(a.slice(5));
 if(a==='twin'){twin=!twin;render()}
 if(a==='fix'&&twin){twin=false;render();return}
 if(a==='fix'){
  const f=faults[faultID];twin=false;
  if(suspect===f[0]){stage='repaired';clearError();}
  else{tried=[...new Set([...tried,suspect])];errorKey='fix';revealKey='off';tip='<b>'+txt('Connection OK · ','Контакт в порядке · ')+name(suspect)+'</b> '+f[1]+' · '+diagnostic[f[1]][2+Number(ru)];}
  render()
 }
}

let hand,dragEnd=-1000;
function follow(e){
 if(!hand||hand.id!==e.pointerId)return;
 const x=e.clientX,y=e.clientY;
 if(!hand.moving&&Math.hypot(x-hand.x,y-hand.y)<5)return;
 hand.moving=true;hand.target=null;
 view.carry(hand.key,x,y);
 let best=72;
 for(const pin of document.querySelectorAll('.pin:not([hidden])')){
   pin.classList.remove('hot');
   const r=pin.getBoundingClientRect(),dist=Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y);
   if(dist<best){best=dist;hand.target=pin}
 }
 if(hand.target)hand.target.classList.add('hot');
}
function release(e){
 if(!hand||hand.id!==e.pointerId)return;
 if(e.type==='pointerup'&&hand.moving)follow(e);
 const h=hand;hand=null;view.carry(null);
 h.target?.classList.remove('hot');
 if(h.moving){
   dragEnd=performance.now();
   if(e.type==='pointerup'&&h.target)install(h.target.dataset.part);
   else if(e.type==='pointerup'){clearError();errorKey='drop';render();}
 }
}
ui.addEventListener('pointerdown',e=>{
 const item=e.target.closest('#item');
 if(!item||!e.isPrimary||e.button!==0)return;
 if(e.pointerType==='touch'&&innerWidth<=900)$('stage').scrollIntoView({block:'nearest'});
 item.setPointerCapture(e.pointerId);hand={x:e.clientX,y:e.clientY,key:keys[count()],id:e.pointerId};
});
ui.addEventListener('pointermove',follow);
for(const ev of ['pointerup','pointercancel','lostpointercapture'])ui.addEventListener(ev,release);
ui.addEventListener('click',e=>{if(e.target.closest('#item')){if(e.detail!==0&&performance.now()-dragEnd<390)return;if(!exam)learn(keys[count()]);else toast(txt('Drag to a numbered point','Перетащи на точку с номером'))}});
let movie=0;
function halt(){
 if(movie){cancelAnimationFrame(movie);movie=0;const b=foot.querySelector('[data-a="demo"]');if(b)b.innerHTML=ico('play')}
}
function tour(intro=false){
 const control=foot.querySelector('[data-a="demo"]');
 if(!control||!view.orbit)return;
 control.innerHTML=ico('pause');
 let start,begin=expl;
 function play(time){
  if(mode!=='home')return;
  start??=time;
  const t=(time-start)/1000;
  let amount,turn;
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  if(intro){
   amount=.89*smooth((t-.35)/2.8);
   turn=.86-.45*smooth(t/3.15);
  }else{
   amount=begin*(1-smooth(t/2.5))+.89*smooth((t-4)/3.2);
   turn=.41+.55*Math.sin(t/7.2*2*Math.PI);
  }
  expl=amount;
  const slider=$('slider');slider.value=Math.round(expl*100);slider.style.setProperty('--progress',expl*100+'%');$('percent').textContent=slider.value+'%';
  view.orbit(turn,.2+.08*Math.sin(t/(intro?3.15:7.2)*Math.PI));
  homeScene(false);
  if(t>=(intro?3.15:7.2))halt();else movie=requestAnimationFrame(play)
 }
 movie=requestAnimationFrame(play)
}
$('world').addEventListener('pointerdown',halt);$('world').addEventListener('wheel',halt);$('world').addEventListener('keydown',halt);
import {schematic} from './schematic.js';
try{view=createView(pick)}catch(err){console.warn(err);view=schematic(pick,txt)}
const intro=view.orbit&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
if(intro)expl=0;
render()
if(location.hash==='#diagnose'){dispatch('repair');dispatch('blind')}
else if(location.hash==='#configure')dispatch('plan')
else if(intro)tour(true);

