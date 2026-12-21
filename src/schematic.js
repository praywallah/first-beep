// A flat, keyboard-accessible parts map for browsers without WebGL 2.
import {keys} from './lesson.js'
const layout={
 board:[13,12,65,58],eps:[15,13,12,6],cpu:[28,22,22,22],ram:[59,19,10,30],
 ssd:[24,47,29,6],paste:[36,30,6,6],cooler:[26,20,26,26],atx:[72,24,5,21],
 gpu:[12,56,70,12],pcie:[65,60,10,7],psu:[12,76,39,16],panel:[8,7,84,89]
}
const captions=['MB','CPU','RAM','M.2','•','FAN','PSU','24','4+4','GPU','6+2','']
export function schematic(pick,txt){
 const area=document.getElementById('stage'),tags=document.getElementById('tags')
 document.getElementById('world').hidden=true
 const surface=document.createElement('div')
 surface.className='diagram';area.prepend(surface);surface.append(tags)
 function set(c){
  let body='<div class="shell"></div>'
  for(const [i,key] of keys.entries()){
   if(!(c.home||c.parts.includes(key))||c.align||key==='panel')continue
   let [x,y,w,h]=layout[key]
   if(key===c.fault){x+=4;y-=4}
   const mark=c.focus===key?' selected':''
   body+='<div class="module '+key+mark+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%">'+captions[i]+'</div>'
  }
  if(c.align)body='<div class="chip left">SOCKET</div><div class="chip right" style="transform:rotate('+c.turns*90+'deg)">CPU</div>'
  const desc=txt('2D mode · WebGL 2 unavailable','Схема 2D · WebGL 2 недоступен')
  surface.innerHTML=body+'<small>'+desc+'</small>'
  if(c.screws){surface.classList.add('mount');surface.innerHTML='<div class="chip fan">FAN</div><small>'+desc+'</small>'}
  else surface.classList.remove('mount')
  tags.replaceChildren();surface.append(tags)
  for(const {key,name,text,kind} of c.tags||[]){
    let [x,y,w,h]=layout[key]||[0,0,0,0]
    x+=w/2;y+=h/2
    if(key==='panel'){x=88;y=10}
    if(key==='board'){x=44;y=50}
    if(c.screws)[x,y]=[[25,25],[75,25],[75,75],[25,75]][+key[1]]
    const el=document.createElement('button');el.className='pin '+kind;el.dataset.part=key;el.textContent=text;el.setAttribute('aria-label',name)
    el.style.left=x+'%';el.style.top=y+'%';el.onclick=()=>pick(key);tags.append(el)
    if(kind?.includes('scope'))el.tabIndex=-1
  }
 }
 return {set,reset(){},magnify(){},carry(){},thumb(k){return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="50"><rect x="3" y="3" width="94" height="44" rx="3" fill="#222"/><text x="50" y="31" font-family="monospace" font-size="18" fill="white" text-anchor="middle">'+(captions[keys.indexOf(k)]||'GLASS')+'</text></svg>')}}
}
