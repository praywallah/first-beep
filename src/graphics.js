import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Build in chassis coordinates. The adapter's own XY plane is its fan side.
export function graphics(kit=[1,1,1,0,0,1]) {
  const model=kit[2], blower=model===0, dual=model===1;
  const gpu = new T.Group(), atx = new T.Group(), eps = new T.Group(), pcie = new T.Group();
  const face = new T.Group();
  face.position.set(-.325, -.655, -.045);
  face.rotation.x = Math.PI / 2;
  gpu.add(face);
  const surface = (color, metalness = .4, roughness = .4, extra = {}) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, ...extra });
  const graphite = surface(0x282b30,.45,.32);
  const black = surface(0x101116,.12,.48);
  const rotor = surface(0x303339,.54,.33,{side:T.DoubleSide});
  const silver = surface(0xd5d6d4,.58,.29);
  const steel = surface(0x878d94,.64,.34);
  const mirror = surface(0xe4e6eb,.78,.21);
  const gold = surface(0xd79835,.64,.26);
  const accent = surface([0xef7940,0x93a2b3,0x5778e4][model],.32,.32);
  const shell = blower ? graphite : dual ? surface(0xf4f2ee,.25,.32) : steel;
  const board = surface(0x172123,.22,.59);
  const nylon = surface(0x22242a,.16,.56);
  const nylon2 = surface(0x35373e,.14,.53);
  const pi = Math.PI;
  const V = T.Vector3;
  // Each static assembly shares a draw call per finish, even its cable strands.
  const bins = new Map();
  function add(owner, mat, geom, x=0, y=0, z=0, rx=0, ry=0, rz=0) {
    if (!bins.has(owner)) bins.set(owner, new Map());
    const batch = bins.get(owner);
    if (!batch.has(mat)) batch.set(mat, []);
    if (geom.index) geom = geom.toNonIndexed();
    if (rx) geom.rotateX(rx);
    if (ry) geom.rotateY(ry);
    if (rz) geom.rotateZ(rz);
    geom.translate(x,y,z);
    batch.get(mat).push(geom);
  }
  function box(owner,mat,x,y,z,w,h,d,r=0,rz=0){
    const g=r ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d);
    add(owner,mat,g,x,y,z,0,0,rz);
  }
  const block=(...args)=>box(face,...args);
  const cylinder=(owner,m,x,y,z,r,h,n=32)=>add(owner,m,new T.CylinderGeometry(r,r,h,n),x,y,z,pi/2);
  const ring=(owner,m,x,y,z,r,t,n=48)=>add(owner,m,new T.TorusGeometry(r,t,6,n),x,y,z);
  function decal(text,ink='#e8e7e2',size=70) {
    const canvas=document.createElement('canvas');
    canvas.width=768; canvas.height=96;
    const c=canvas.getContext('2d');
    c.fillStyle=ink;
    c.font='900 '+size+'px Arial, sans-serif';
    c.textAlign='center'; c.textBaseline='middle';
    c.fillText(text.replace('V 6 0',['V 4 0','V 6 0','V 9 0'][model])
      .replace('12 GB',['8 GB','12 GB','24 GB'][model]),384,51,752);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;
    const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,alphaTest:.14});
    return mat;
  }
  const wordmark=decal('V E C T O R     /     V 6 0');
  const darkword=decal('V E C T O R     /     V 6 0','#262931');
  const micro=decal('GEN  4.0      •      PCIe  x16      •      12 GB','#adb3b9',45);
  gpu.name=['V40 / Radial','V60 / Twin','V90 / Triple'][model];
  // Board sandwich and the two keyed, hard-gold PCIe contact banks.
  block(graphite,0,0,-.269,3.239,1.30,.034,.012);
  block(board,-.08,0,-.285,3.14,1.32,.024);
  for(const [x,w,count] of [[-1.304,.159,7],[-.83,.73,31]]){
    block(board,x,-.71,-.285,w,.12,.019);
    for(let i=0;i<count;i++){
      const u=x-w/2+w*(i+.5)/count;
      block(gold,u,-.724,-.285,w/count*.7,.079,.023);
    }
  }
  // Heat sink core and tightly spaced stamped fins behind the spine.
  block(black,-.02,0,-.057,3.225,1.089,.37,.017);
  for(let bank=0;bank<3;bank++){
    const x0=-1.569+1.068*bank;
    for(let i=0;i<36;i++){
      const x=x0+i*.0284;
      block(steel,x,0,-.063,.008,1.218,.352);
    }
    block(graphite,x0+.5,0,.123,1.028,1.01,.028);
  }
  // Brushed backplate, vent slots, perimeter screws and recessed die bracket.
  block(shell,0,0,-.307,3.27,1.318,.032,.016);
  block(graphite,-.493,0,-.325,2.24,1.291,.029,.012);
  block(black,1.129,0,-.326,.924,1.18,.027,.009);
  for(let j=0;j<14;j++)block(steel,1.148,-.518+.078*j,-.34,.791,.028,.012,0,.047);
  for(let i=0;i<model+1;i++) block(accent,.256+i*.066,.326,-.343,.037,.426,.01,0,-.35);
  block(black,-.536,0,-.336,.669,.66,.017,.007);
  block(steel,-.536,0,-.344,.564,.569,.019,.009);
  block(graphite,-.536,0,-.352,.477,.482,.017,.006);
  for(const x of [-1.533,-.774,-.299,.52,1.574])for(const side of [-1,1]){
    const y=side*((x===-.774||x===-.299)?.237:.563);
    const z=Math.abs(y)<.3?-.363:-.345;
    cylinder(face,mirror,x,y,z,.033,.014,10);
    cylinder(face,black,x,y,z-.007,.018,.006,6);
  }
  add(face,wordmark,new T.PlaneGeometry(.854,.111),.046,-.42,-.342,pi);
  add(face,micro,new T.PlaneGeometry(.754,.08),-1.102,.421,-.342,pi);
  // Recessed horizontal branding rail, facing the case window.
  block(black,-.334,.612,-.098,1.414,.108,.279,.027);
  block(dual?silver:graphite,-.334,.673,-.098,1.394,.031,.256,.013);
  add(face,dual?darkword:wordmark,new T.PlaneGeometry(1.333,.177),-.334,.69,-.098,-pi/2);
  block(shell,-.01,.642,.128,3.237,.054,.071,.016);
  block(accent,-.01,.671,.133,3.182,.007,.022);
  for(let j=0;j<=model;j++) block(accent,-1.322+.076*j,.674,-.046,.044,.023,.24);
  for(let j=0;j<2+model;j++){
    const pipe=new T.CatmullRomCurve3([
      new V(-1.06+j*.04,-.557,-.24),new V(-1.102+j*.055,-.623,.004),
      new V(-.79+j*.055,-.623,.027*j),new V(.61+j*.085,-.623,.027*j),
      new V(.806+j*.085,-.544,-.056)]);
    add(face,blower?gold:mirror,new T.TubeGeometry(pipe,22,.013,6,false));
  }
  for(const x of [-1.477,.741,1.498])block(silver,x,.621,-.078,.075,.09,.401,.016);
  block(black,1.175,.635,-.055,.248,.111,.145,.013);
  for(const dy of [-.028,.028])for(let i=0;i<4;i++){
    block(graphite,1.097+i*.052,.693,-.055+dy,.044,.035,.045);
    block(black,1.097+i*.052,.711,-.055+dy,.034,.002,.035);
  }
  // Rear display outputs and stamped exhaust grille.
  block(steel,-1.647,0,-.056,.032,1.328,.55,.009);
  block(steel,-1.59,.66,-.056,.153,.032,.55,.009);
  for(let i=0;i<4;i++){
    const y=-.46+i*.304;
    block(mirror,-1.666,y,-.211,.022,.215,.106,.009);
    block(black,-1.679,y,-.211,.006,.173,.077);
    block(graphite,-1.685,y,-.211,.008,.15,.022);
  }
  for(let i=0;i<17;i++) block(black,-1.667,-.562+i*.07,.04,.011,.036,.25);
  // Machined aluminium fan surround. Chamfered outer corners & circular cutouts.
  const outline=new T.Shape();
  const corners=[[-1.55,-.646],[1.5,-.646],[1.63,-.516],[1.63,.536],[1.515,.651],[-1.548,.651],[-1.627,.572],[-1.627,-.569]];
  corners.forEach(([x,y],i)=>i ? outline.lineTo(x,y) : outline.moveTo(x,y));
  outline.closePath();
  // The slot and power connector share a common datum across coolers.
  const centers=blower?[.94]:dual?[-.82,.82]:[-1.044,0,1.044];
  const radius=dual?.558:.495;
  for(const x of centers){
    const cutout=new T.Path();
    cutout.absarc(x,0,radius,0,pi*2,false);
    outline.holes.push(cutout);
  }
  add(face,shell,new T.ExtrudeGeometry(outline,{depth:.157,bevelEnabled:true,bevelSegments:2,bevelSize:.014,bevelThickness:.018,curveSegments:26}),0,0,.163);
  for(const k of [-1,1]){
    block(graphite,.003,k*.598,.34,2.87,.036,.006);
    for(const x of (dual?[-1.52,-.16,.16,1.52]:[-1.52,-.527,.527,1.52])){
      cylinder(face,graphite,x,k*.501,.34,.037,.014,12);
      cylinder(face,black,x,k*.501,.348,.016,.005,6);
    }
    if(model===2)for(let i=0;i<5;i++)block(accent,k*.533+.047*(i-2),k*.337,.34,.022,.164,.007,0,-.39);
  }
  if(blower){
    // Stamped blower duct with a radial impeller and rear exhaust.
    block(black,-.598,0,.342,1.836,1.018,.021,.009);
    block(steel,-.614,0,.356,1.798,.068,.015);
    for(let side of [-1,1]){
      for(let j=0;j<22;j++)block(steel,-1.41+j*.077,.268*side,.36,.027,.41,.026,0,-.248*side);
      block(accent,-.59,.523*side,.348,1.868,.033,.019);
    }
    block(graphite,-.61,0,.374,1.201,.268,.025,.012);
    add(face,wordmark,new T.PlaneGeometry(1.03,.15),-.61,0,.389);
  }else if(dual){
    for(let side of [-1,1]){
      block(steel,.076*side,0,.344,.074,.78,.013,0,-side*.17);
      block(graphite,1.506*side,0,.344,.049,.595,.014,0,-.19);
    }
    cylinder(face,graphite,0,0,.353,.176,.022);
    for(let side of [-1,1]) block(silver,side*.039,0,.367,.035,.152,.007,0,-side*.51);
  }else{
    for(let side of [-1,1])block(black,0,.572*side,.343,2.88,.022,.017);

  }
  // A fan blade is a continuous twisted airfoil, curved both radially and across its chord.
  function blade(angle){
    const coords=[],uv=[],indices=[];
    const nr=9,nc=4;
    for(let i=0;i<=nr;i++){
      const u=i/nr;
      for(let j=0;j<=nc;j++){
        const v=j/nc, r=.13+.343*u-.014*v*u;
        const t=angle+.67*u*u-.084*u+(.622-.23*u)*v;
        const z=.032+.08*(v-.5)+.023*Math.sin(pi*v)-.013*u;
        coords.push(r*Math.cos(t),r*Math.sin(t),z);
        uv.push(u,v);
        if(i<nr&&j<nc){
          const a=i*(nc+1)+j,b=a+nc+1;
          indices.push(a,b,a+1,b,b+1,a+1);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();
    return g;
  }
  centers.forEach((x,i)=>{
    cylinder(face,black,x,0,.159,radius+.004,.021,48);
    ring(face,graphite,x,0,.312,radius-.005,.013,56);
    ring(face,dual?steel:accent,x,0,.34,radius+.011,.01,56);
    const hub=new T.Group();
    hub.position.set(x,0,.239);
    hub.userData.spin=true;
    face.add(hub);
    if(blower){
      cylinder(hub,graphite,0,0,-.038,.47,.03,48);
      cylinder(hub,black,0,0,.012,.292,.112,48);
      for(let j=0;j<46;j++){
        const a=2*pi*j/46;
        box(hub,steel,.373*Math.cos(a),.373*Math.sin(a),.012,.202,.015,.133,0,a+.358);
      }
      ring(hub,accent,0,0,.084,.307,.009);
    }else{
      const k=radius/.495;
      for(let j=0;j<10;j++)add(hub,rotor,blade(2*pi*j/10+i*.18).scale(k,k,1));
    }
    cylinder(hub,graphite,0,0,.036,.154,.103);
    cylinder(hub,black,0,0,.094,.127,.016);
    ring(hub,steel,0,0,.098,.128,.004,32);
    for(const sign of [-1,1])box(hub,silver,sign*.028,0,.104,.018,.116,.005,0,-sign*.51);
  });

  // Flexible sleeved cable looms. Each wire follows the same bend with offsets
  // along its fixed comb axis and the local cross-axis normal.
  function loom(owner, paths, width, axis, spacing, radius, rows=2){
    const curve=new T.CatmullRomCurve3(paths.map(p=>new V(...p)));
    const n=paths.length*4;
    const line=curve.getPoints(n);
    const widths=[],normals=[];
    // Turn the comb as the bundle enters the modular end of the supply.
    for(let k=0;k<=n;k++){
      const tangent=line[Math.min(n,k+1)].clone().sub(line[Math.max(0,k-1)]).normalize();
      const f=T.MathUtils.smoothstep(k/n,owner===atx ? .78 : .51,owner===atx ? .98 : .89);
      const comb=axis.clone().lerp(new V(0,0,1),f);
      const normal=new V().crossVectors(tangent,comb).normalize();
      widths.push(new V().crossVectors(normal,tangent).normalize());
      normals.push(normal);
    }
    for(let i=0;i<width;i++){
      for(let j=0;j<rows;j++){
        const offset=spacing*(i-(width-1)/2);
        const strand=line.map((p,k)=>p.clone().addScaledVector(widths[k],offset).addScaledVector(normals[k],(j-(rows-1)/2)*spacing));
        // Flatten the loom between the tray and the steel back panel.
        for(const p of strand){
          if(p.z<-.986)p.z=-.986-.037*Math.tanh((-.986-p.z)/.037);
        }
        const path=new T.CatmullRomCurve3(strand);
        add(owner,(i===1||i===width-2)?nylon2:nylon,new T.TubeGeometry(path,n,radius,7,false));
      }
    }
  }
  const up=new V(0,1,0), right=new V(1,0,0);
  loom(atx,[[.9,.4,-.54],[.9,.4,-.367],[1.01,.4,-.248],[1.239,.4,-.344],[1.31,.4,-.75],[1.31,.4,-.966],[1.035,-.028,-.995],[.457,-1.12,-.995],[.337,-1.749,-.995],[.293,-2.047,-.84],[.117,-2.049,-.422],[-.077,-2.049,-.404],[-.28,-2.049,-.404]],12,up,.041,.018);
  loom(eps,[[-1.65,1.99,-.54],[-1.65,1.99,-.376],[-1.65,2.117,-.299],[-1.65,2.181,-.455],[-1.65,2.19,-.869],[-1.65,2.154,-1.011],[-1.65,1.625,-1.012],[-1.64,-1.181,-1.012],[-.407,-1.64,-.986],[-.057,-1.711,-.737],[-.18,-1.711,-.295],[-.298,-1.711,-.232]],4,right,.039,.0175);
  loom(pcie,[[.85,-.6,.788],[.85,-.6,.893],[.85,-.695,.961],[.85,-.91,.956],[1.012,-1.104,.87],[1.242,-1.217,.676],[1.275,-1.38,.381],[1.198,-1.681,.214],[.831,-1.715,.136],[.146,-1.711,.111],[-.289,-1.711,.111]],4,right,.045,.02);
  for(const [owner,y,z,width] of [[atx,-2.049,-.404,.575],[eps,-1.711,-.232,.244],[pcie,-1.711,.111,.244]]){
    box(owner,black,-.27,y,z,.131,.148,width,.008);
    box(owner,nylon2,-.228,y,z,.026,.162,width+.014,.008);
  }
  function plug(owner,x,y,z,count,vertical,spacing){
    const w=vertical?.126:count*spacing+.039;
    const h=vertical?count*spacing+.039:.126;
    box(owner,graphite,x,y,z,w,h,.161,.011);
    box(owner,black,x,y,z+.065,w+.016,h+.016,.025,.005);
    for(let side of [-1,1])for(let i=0;i<count;i++){
      const offset=(i-(count-1)*.5)*spacing;
      box(owner,nylon,x+(vertical?side*.027:offset),y+(vertical?offset:side*.027),z+.083,.032,.032,.033);
    }
    box(owner,steel,x+(vertical?w*.52:0),y+(vertical?0:h*.52),z,vertical?.012:.067,vertical?.068:.012,.108);
  }
  plug(atx,.9,.4,-.607,12,true,.041);
  plug(eps,-1.65,1.99,-.607,4,false,.039);
  plug(pcie,.85,-.6,.731,4,false,.045);
  box(atx,black,.91,.4,-.39,.102,.509,.036,.007);
  box(pcie,black,.85,-.91,.956,.209,.035,.107,.008);
  box(eps,black,-1.65,2.19,-.649,.188,.104,.033,.007);
  for(const [owner,batch] of bins){
    for(const [material,geometries] of batch){
      const combined=mergeGeometries(geometries,false);
      owner.add(new T.Mesh(combined,material));
    }
  }
  return {gpu,atx,eps,pcie};
}
