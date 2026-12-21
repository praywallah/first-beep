import {reference} from './config.js';
import {depthPass} from './depth.js';
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {board} from './board.js';
import {chassis} from './chassis.js';
import {graphics} from './graphics.js';
const v=(...p)=>new T.Vector3(...p), V=T.Vector3;
export const centers={case:[0,0,0],board:[-.51,.395,-.8],gpu:[-.325,-.655,-.045],cpu:[-.68,1.05,-.68],cooler:[-.68,1.05,.08],ram:[.61,1.05,-.58],ssd:[-.55,.08,-.71],psu:[-1.2,-1.86,0],panel:[0,0,1.12],eps:[-1.65,1.99,-.67],pcie:[.85,-.6,.65],atx:[.90,.40,-.68],paste:[-.68,1.05,-.645]};
const spread={case:[3.05,0,-1.8],panel:[-4.9,.05,1.3,0,-.58],board:[-.46,.14,0],cpu:[-.63,.15,.25],cooler:[-1.98,.43,1.35],ram:[.4,.58,1.03,0,-.1],ssd:[.18,.16,.3],psu:[-.75,-.53,1.35,-.3],gpu:[.58,-.06,2.4,-1.45,.05]};
const clamp=T.MathUtils.clamp;
export function createView(onPick){
 const el=document.querySelector('#world'),area=el.parentElement,tagbox=document.querySelector('#tags');
 const rend=new T.WebGLRenderer({canvas:el,alpha:true,antialias:true,powerPreference:'low-power'});
 rend.toneMapping=T.ACESFilmicToneMapping;rend.toneMappingExposure=1.0;rend.shadowMap.enabled=true;rend.shadowMap.type=T.PCFSoftShadowMap;rend.shadowMap.autoUpdate=false;
 const renderDepth=rend.capabilities.maxSamples?depthPass(rend):(world,lens)=>rend.render(world,lens);
 const sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,80),env=new RoomEnvironment(),pm=new T.PMREMGenerator(rend);
 sc.environment=pm.fromScene(env,.04).texture;sc.environmentIntensity=.68;pm.dispose();env.dispose();
 const sun=new T.DirectionalLight(0xfff3e5,2.35);sun.position.set(-4,8,7);sc.add(sun);
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
 Object.assign(sun.shadow.camera,{left:-7.7,right:7.7,top:6,bottom:-6,near:.5,far:23});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.012;sun.shadow.bias=-.00017;
 const fill=new T.DirectionalLight(0xfffaf3,.96);fill.position.set(6,3,-1);sc.add(fill);
 const lights=new T.Group();sc.add(lights);
 const neon=new T.MeshBasicMaterial({color:0x83aaff}), ring=new T.TorusGeometry(.575,.014,5,50), strip=new T.BoxGeometry(.045,1.27,.022);
 function light(geo,x,y,z,rot=0){const led=new T.Mesh(geo,neon);led.position.set(x,y,z);led.rotation.y=rot;lights.add(led)}
 for(const y of [-1.38,.025,1.43])light(ring,1.81,y,.054,Math.PI/2);
 for(const x of [.44,.78])light(strip,x,1.05,-.322);
 light(new T.TorusGeometry(.504,.012,6,64),-.68,1.05,.60);
 const lit=new T.PointLight(0x567dff,2.1,3.8,1.3);lit.position.set(.9,1,1.16);lights.add(lit);
 const glassMats=[];
 const probes=new T.Group();sc.add(probes);
 const routes={
   CPU:[[-.4,-1.84,.22],[1.56,-1.62,.26],[1.56,2.19,.25],[-1.65,2.19,-.45],[-1.65,1.99,-.48],[-.68,1.05,.72]],
   DRAM:[[-.68,1.05,.72],[.17,1.05,.7],[.61,1.05,-.21]],
   VGA:[[-.4,-1.84,.22],[.56,-1.57,.82],[.86,-.65,.85],[-.38,-.65,.82]],
   BOOT:[[-.68,1.05,.72],[-.68,.22,.71],[-.55,.08,-.54]]
 };
 let lines={};
 for(let [key,coords] of Object.entries(routes)){
   const verts=coords.map(a=>v(...a)),mat=new T.MeshBasicMaterial({color:0xb8ff32,depthTest:false,transparent:true,opacity:.88});
   const line=new T.Line(new T.BufferGeometry().setFromPoints(verts),new T.LineDashedMaterial({color:0xc0ff6a,dashSize:.078,gapSize:.04,depthTest:false,transparent:true}));
   line.computeLineDistances();line.renderOrder=5;
   const node=new T.Mesh(new T.SphereGeometry(.068,16,12),mat);
   node.position.copy(verts.at(-1));node.renderOrder=6;
   const group=new T.Group();group.add(line,node);probes.add(group);lines[key]={group,line,node}
 }
 const rim=new T.DirectionalLight(0xe4eeff,1.45);rim.position.set(-5,4,-3);sc.add(rim,new T.HemisphereLight(0xfffaff,0x787272,.54));
 const parts={paste:new T.Group()};
 const dab=new T.Mesh(new T.SphereGeometry(.062,18,12),new T.MeshStandardMaterial({color:0xbdb7af,roughness:.65}));dab.position.set(...centers.paste);dab.scale.z=.48;parts.paste.add(dab);
 const items={},fans=[];let current=[]
 const gold=new T.MeshBasicMaterial({color:0xffba04});
 const badges=new T.Group();sc.add(badges);
 function marker(x,y,z){
  const tri=new T.Shape();tri.moveTo(0,0);tri.lineTo(.103,0);tri.lineTo(0,-.103);tri.lineTo(0,0);
  const a=new T.Mesh(new T.ShapeGeometry(tri),gold);a.position.set(x,y,z);badges.add(a);return a;
 }
 marker(-1.04,1.42,-.57);
 const corner=marker(-.27,.27,.11);
 function loadKit(kit){
  const models={}
  if(!items.paste)models.paste=parts.paste
  if(current[3]!==kit[3])Object.assign(models,chassis(kit))
  if([0,1,4,5].some(i=>kit[i]!==current[i]))Object.assign(models,board(kit))
  if(current[2]!==kit[2])Object.assign(models,graphics(kit))
  current=kit.slice()
  if(!Object.keys(models).length)return
  lights.children[5].position.z=kit[5]?.6:-.035
  const waste=new Set()
  for(let [key,model] of Object.entries(models)){
   const old=items[key]
   if(old){
    sc.remove(old.pivot)
    old.pivot.traverse(o=>{if(o.isMesh){waste.add(o.geometry);waste.add(o.material);if(o.material.map)waste.add(o.material.map)}})
   }

   const pivot=new T.Group(),p=v(...centers[key]);model.position.sub(p);pivot.add(model);pivot.position.copy(p);sc.add(pivot);
   model.traverse(o=>{if(o.isMesh){o.userData.part=key;o.castShadow=!o.material.transparent&&key!=='panel';o.receiveShadow=key!=='panel'}})
   items[key]={pivot,p,key,goal:p.clone(),rot:v()};
  }
  for(const res of waste)res.dispose()
  glassMats.length=fans.length=0
  for(const {pivot,key} of Object.values(items))pivot.traverse(o=>{
   if(o.userData.spin)fans.push(o)
   if(key==='panel'&&o.isMesh&&o.material.map)glassMats.push(o.material)
  })
 }
 let fresh=null,flying=null,when=0,config={home:true},w=0,h=0,yaw=.44,tilt=.20,zoom=1,aim=v(),width=13,goal=v(),span=13,drag,dirty=true,frame=0,last=0,labels=[],speed=0,first=true;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const ray=new T.Raycaster();
 function dirtyScene(){dirty=true;if(!frame)frame=requestAnimationFrame(loop)}
 function size(){
   w=area.clientWidth;h=area.clientHeight;
   if(!w||!h)return;
   rend.setPixelRatio(Math.min(window.devicePixelRatio,1.7,1550/w));rend.setSize(w,h,false);dirtyScene()
 }
 function defaultPose(){yaw=config.dark&&config.focus==='board'?0:config.align?0:config.inspect?.47:config.home?.41:config.focus?({ram:-.63,eps:.18,pcie:.61,ssd:.15}[config.focus]??.22):.22;tilt=config.dark&&config.focus==='board'?0:config.align?0:config.home?.20:config.focus==='eps'?-.17:config.focus?.19:.14;zoom=1;dirtyScene()}
 function set(c,reset=true){
  loadKit(c.kit||reference)
  const prev=config;config=c;rend.shadowMap.needsUpdate=true;if(reset)defaultPose();const t=c.home?c.explode:0;
  sc.environmentIntensity=c.dark?.31:.37;sun.intensity=c.dark?1.92:2.40;
  for(const [key,{group,line,node}] of Object.entries(lines)){
   group.visible=c.check===key;const color=c.stalled?0xff653b:0xb8ff32;
   line.material.color.setHex(color);node.material.color.setHex(color)
  }
  lights.visible=!!(c.power||(c.home&&t<.08));for(const m of glassMats)m.opacity=.08+.21*t;
  if(!c.install||prev.parts?.length!==c.parts?.length||c.align||prev.align||c.screws||prev.screws)fresh=null;
  if(c.install&&!c.align&&!c.screws&&prev.install&&prev.parts?.length===c.parts.length-1&&!reduce.matches){
    fresh=c.parts.at(-1);when=performance.now()
  }
  badges.visible=!!c.align;
  for(const a of Object.values(items)){
   const {key,p,pivot}=a,was=pivot.visible,offset=spread[key]||[0,0,0];
   pivot.visible=c.home?key!=='paste'&&(!!spread[key]||t<.12):c.parts.includes(key);
   if(!pivot.visible)continue;
   const lag={panel:0,case:.08,psu:.18,gpu:.16,cooler:.23,ram:.32,ssd:.29,cpu:.4,board:.13}[key]??0;
   const progress=T.MathUtils.smoothstep(t,lag,.91+lag*.15);
   a.goal.copy(p).addScaledVector(v(...offset.slice(0,3)),progress);
   a.rot.set((offset[3]||0)*progress,(offset[4]||0)*progress,0);
   
   if(c.inspect&&key==='gpu')a.rot.x=-1.52;
   if(c.layout&&c.inspect&&reset&&!reduce.matches){pivot.rotation.y=-.44;pivot.position.z+=.38}
   if(key==='cpu'&&prev.align&&!c.align)pivot.rotation.z=0;
   if(c.align&&key==='cpu'){
    a.goal.set(.22,1.05,-.25);a.rot.z=-c.turns*Math.PI/2;
    if(!was)pivot.rotation.z=a.rot.z;
   }
   if(c.fault===key){
    if(key==='ram'){a.goal.z+=.32;a.rot.x=-.14};
    if(key==='ssd'){a.goal.y+=.21;a.rot.z=-.42}
    if(key==='pcie'||key==='eps'){a.goal.z+=key==='eps'?.33:.26;a.goal.x+=key==='eps'?.27:.12}
   }
   if(first||reduce.matches){pivot.position.copy(a.goal);pivot.rotation.set(...a.rot.toArray())}
   else if(!was){pivot.position.copy(a.goal);pivot.position.z+=c.home?.4:1.55;pivot.rotation.set(0,0,0);if(fresh===key){pivot.position.x-=.4;pivot.rotation.x=key==='gpu'?-1.48:-.3;pivot.rotation.y=-.42}}
  }
  goal.set(0,0,0);span=c.home?7.2+6.6*T.MathUtils.smoothstep(t,.005,.93):7;
  if(fresh){const a=items[fresh];a.start=a.pivot.position.clone();a.startRot=a.pivot.rotation.clone()}
  if(c.focus){goal.copy(v(...(c.center||centers[c.focus])));span=c.span||3.6}
  if(first){aim.copy(goal);width=span}first=false;
  tagbox.replaceChildren();
  labels=(c.tags||[]).map(({key,text,pos,name,lift=0,kind=''})=>{
   const b=document.createElement('button');b.type='button';b.className='pin '+kind;b.textContent=text;b.setAttribute('aria-label',name);b.title=name;b.dataset.part=key;
   if(kind.includes('scope')){b.tabIndex=-1;b.setAttribute('aria-hidden','true')}else b.onclick=()=>onPick(key);tagbox.append(b);return {b,key,pos,lift}
  });
  dirtyScene()
 }
 function loop(now){
  frame=0;if(!w||!h||document.hidden)return;
  const dt=Math.min(.09,(now-last)/1000);last=now;
  let more=false;
  const phase=clamp((now-when)/1350,0,1);
  if(fresh&&phase===1)fresh=null;
  const f=reduce.matches?1:1-Math.exp(-dt*10);
  for(const {key,pivot:o,goal:g,rot:r,start,startRot} of Object.values(items)){
   if(!o.visible)continue;
   if(key===fresh&&start){
    const t=T.MathUtils.smootherstep(phase,.16,.73);
    o.position.lerpVectors(start,g,t);
    o.rotation.set(startRot.x*(1-t),startRot.y*(1-t),0);
    if(key==='ram'||key==='gpu'||key==='ssd'){
      const lift=Math.sin(t*Math.PI)
      o.position.z+=lift*.28;o.position.y+=lift*.14
    }
    more=true;continue
   }
   o.position.lerp(g,f);o.rotation.x+=(r.x-o.rotation.x)*f;o.rotation.y+=(r.y-o.rotation.y)*f;o.rotation.z+=(r.z-o.rotation.z)*f;
   if(o.position.distanceTo(g)+Math.abs(r.x-o.rotation.x)+Math.abs(r.y-o.rotation.y)+Math.abs(r.z-o.rotation.z)>.002)more=true;
  }
  aim.lerp(goal,f);width+=(span-width)*f;
  if(aim.distanceTo(goal)+Math.abs(width-span)>.002)more=true;
  if(badges.visible){const cpu=items.cpu.pivot;corner.position.set(-.27,.27,.11).applyQuaternion(cpu.quaternion).add(cpu.position);corner.rotation.copy(cpu.rotation)}
  const aspect=w/h;
  const track=aim.clone();
  let scale=Math.max(width/aspect,config.focus?width*.72:config.home?6.55:6.25)/zoom;
  if(fresh){
   const push=T.MathUtils.smoothstep(phase,0,.26)*(1-T.MathUtils.smootherstep(phase,.65,1));
   track.lerp(items[fresh].p,.87*push);
   scale*=1-push*(['panel','board','gpu','psu'].includes(fresh)?.17:.54);
   more=true;
  }
  cam.left=-scale*aspect*.5;cam.right=-cam.left;cam.top=scale*.5;cam.bottom=-cam.top;cam.updateProjectionMatrix();
  cam.position.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(23).add(track);cam.lookAt(track);cam.updateMatrixWorld();
  const run=lights.visible&&!reduce.matches;
  if(run){neon.color.setHSL(.61+Math.sin(now*.0009)*.055,.95,.7);lit.color.copy(neon.color)}
  speed+=((run?1:0)-speed)*f;
  if(speed>.015){for(const fan of fans)fan.rotation.z-=dt*speed*5;more=true}
  if((more&&speed<.1)||fresh)rend.shadowMap.needsUpdate=true;
  if(flying){
    const a=items[flying.key],ndc=v(flying.x/w*2-1,1-flying.y/h*2,0).unproject(cam);
    a.pivot.position.copy(ndc).addScaledVector(cam.getWorldDirection(v()),-25);
    a.pivot.rotation.set(a.key==='gpu'?-1.4:-.12,yaw-.15,0);
    a.pivot.visible=true;
    a.pivot.scale.setScalar(Math.min(1,scale*.21/({board:3.4,psu:1.7,gpu:3.4,panel:4.7,ram:1.4,cooler:1.25,eps:3.7,atx:2,pcie:1.8}[a.key]||.6)));
  }
  renderDepth(sc,cam,scale);
  for(const {key,pos,b,lift} of labels){
    const it=items[key],world=pos?v(...pos):it.pivot.position.clone();
    const ndc=world.project(cam);
    const x=(ndc.x+1)*w/2,y=(1-ndc.y)*h/2;
    const dy=key==='gpu'&&config.home?-Math.min(h-y-27,.22*h):Math.max(0,Math.min(lift*Math.min(h,w*.72),y-23));b.classList.toggle('below',dy<0);
    b.style.left=x+'px';b.style.top=(y-dy)+'px';b.style.setProperty('--lineH',Math.max(0,Math.abs(dy)-14)+'px');
    b.style.opacity=fresh?'0':'1';b.style.pointerEvents=fresh?'none':'auto';b.hidden=x<10||x>w-10||y<10||y>h-10; b.disabled=!!fresh
  }
  dirty=false;
  if(more)dirtyScene()
 }
 function pick(x,y){
  const r=el.getBoundingClientRect();ray.setFromCamera({x:(x-r.left)/r.width*2-1,y:1-(y-r.top)/r.height*2},cam);
  const hits=ray.intersectObjects(Object.values(items).filter(a=>a.pivot.visible).map(a=>a.pivot),true);
  const hit=hits.find(i=>i.object.userData.part!=='panel')||hits[0];if(hit)onPick(hit.object.userData.part);
 }
 el.onpointerdown=e=>{if(e.isPrimary){drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,b:tilt};el.setPointerCapture(e.pointerId)}};
 el.onpointermove=e=>{if(drag?.id===e.pointerId){yaw=drag.a-(e.clientX-drag.x)*.008;tilt=clamp(drag.b+(e.clientY-drag.y)*.007,-1.4,1.4);dirtyScene()}};
 el.onpointerup=e=>{if(drag?.id===e.pointerId){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)pick(e.clientX,e.clientY);drag=null}};
 el.onlostpointercapture=()=>drag=null;
 function magnify(k){zoom=clamp(zoom*k,.55,3.8);dirtyScene()}
 el.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();magnify(Math.exp(-e.deltaY*.0012))},{passive:false});
 el.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','+','-'].includes(e.key))return;e.preventDefault();
 if(e.key==='Home')defaultPose();else if(e.key==='+'||e.key==='-')magnify(e.key==='+'?1.2:.83);
 else{yaw+=(e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0)*.15;tilt=clamp(tilt+(e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0)*.12,-1.4,1.4)}dirtyScene()};
 new ResizeObserver(size).observe(area);document.addEventListener('visibilitychange',dirtyScene);size();
 function guide(key,wrong){
   const b=labels.find(a=>a.key===key)?.b;
   if(!b)return;
   const box=b.getBoundingClientRect();
   if(b.hidden||box.left<5||box.top<5)defaultPose()
 }
 function carry(key,x,y){
  if(flying&&!key){const o=items[flying.key].pivot;o.visible=false;o.scale.setScalar(1);flying=null}
  if(key){const box=el.getBoundingClientRect();flying={key,x:x-box.left,y:y-box.top}}
  dirtyScene()
 }
 function thumb(key){
  const model=items[key].pivot.clone(true);model.visible=true;model.position.set(0,0,0);
  model.rotation.set(key==='gpu'?-1.4:0,0,0);
  const scene=new T.Scene();scene.environment=sc.environment;scene.environmentIntensity=.74;
  const lamp=new T.DirectionalLight(0xfffaff,2.4);lamp.position.set(4,4,5);scene.add(model,lamp,new T.AmbientLight(0xffffff,.48));
  const size=new T.Box3().setFromObject(model),center=size.getCenter(v()),ext=size.getSize(v());
  model.position.sub(center);
  const span=Math.max(ext.y*.65,ext.x*.52,ext.z*.66,.105);
  const lens=new T.OrthographicCamera(-1.28*span,1.28*span,span,-span,.01,30);
  lens.position.set(3.1,2.7,9);lens.lookAt(0,0,0);
  const rt=new T.WebGLRenderTarget(280,220,{samples:4});rt.texture.colorSpace=T.SRGBColorSpace;
  rend.setRenderTarget(rt);rend.render(scene,lens);
  const pixels=new Uint8Array(280*220*4);rend.readRenderTargetPixels(rt,0,0,280,220,pixels);rend.setRenderTarget(null);rt.dispose();
  const cv=document.createElement('canvas');cv.width=280;cv.height=220;
  const ctx=cv.getContext('2d'),im=ctx.createImageData(280,220);
  for(let i=0;i<220;i++)im.data.set(pixels.subarray(i*1120,(i+1)*1120),(219-i)*1120);
  ctx.putImageData(im,0,0);return cv.toDataURL()
 }
 function orbit(angle,elevation){yaw=angle;tilt=elevation;dirtyScene()}
 return {loadKit,set,reset:defaultPose,magnify,carry,thumb,orbit,guide,stats:()=>rend.info.render}
}
