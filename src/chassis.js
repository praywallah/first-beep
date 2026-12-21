import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The tray is the datum for all modules. Local +Z of a fan always points
// out of its face, even when mounted on the intake or exhaust wall.
export function chassis(kit=[1,1,1,0,0,1]) {
  const pro=kit[3];
  const frame = new T.Group(), panel = new T.Group(), psu = new T.Group();
  frame.name = 'F1 / Chassis'; panel.name = 'Tempered glass'; psu.name = pro?'850 W / Modular':'650 W / Modular';
  const pi = Math.PI, half = pi / 2;
  const mat = (color, metalness = .18, roughness = .47, extra = {}) =>
    new T.MeshStandardMaterial({color, metalness, roughness, ...extra});
  const pearl = mat(0xece9e3,.23,.34), enamel = mat(0xd6d2cb,.25,.43);
  const frost = mat(0xf9f8f2,.09,.38), steel = mat(0x858483,.65,.31);
  const edge = mat(0xadaaa4,.35,.42), interior = mat(0x878686,.24,.52);
  const ink = mat(0x1d1e21,.27,.39), black = mat(0x090b0d,.1,.63);
  const bolt = mat(0x49494b,.55,.3), silver = mat(0xd1cdc9,.69,.27);
  const blue = mat(0x2744ea,.25,.31,{emissive:0x0719a3});
  const paint = (w,h,draw,options={}) => {
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return mat(0xffffff,.12,.48,{map,...options});
  };
  const perforated = (color,bg,step=22) => paint(1024,512,(g,w,h)=>{
    g.fillStyle=color;g.fillRect(0,0,w,h);
    for(let i=0;i<Math.floor(h/step);i++) for(let j=0;j<w/step-1;j++){
      const x=(j+.6+(i%2)*.5)*step, y=(i+.66)*step;
      g.beginPath();g.arc(x,y+1.1,step*.355,0,2*pi);
      g.fillStyle='#edebe5';g.fill();
      g.beginPath();g.arc(x,y,step*.36,0,2*pi);
      if(bg){g.fillStyle=bg;g.fill()} else {
        g.globalCompositeOperation='destination-out';g.fill();g.globalCompositeOperation='source-over';
      }
    }
  },bg?{}:{alphaTest:.47,side:T.DoubleSide});
  const mesh = (g,geo,m,x,y,z,rx=0,ry=0,rz=0) => {
    const o=new T.Mesh(geo,m); o.position.set(x,y,z);o.rotation.set(rx,ry,rz);
    g.add(o);return o;
  };
  const box=(g,m,x,y,z,w,h,d,r=0)=>mesh(g,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z);
  const sheet=(g,m,x,y,z,w,h,rx=0,ry=0)=>mesh(g,new T.PlaneGeometry(w,h),m,x,y,z,rx,ry);
  const disc=(g,m,x,y,z,r,h,rx=0,ry=0,n=20)=>mesh(g,new T.CylinderGeometry(r,r,h,n).rotateX(half),m,x,y,z,rx,ry);
  const rim=(g,m,x,y,z,r,t,rx=0,ry=0)=>mesh(g,new T.TorusGeometry(r,t,5,48),m,x,y,z,rx,ry);
  function screw(g,x,y,z,r=.029) {
    disc(g,bolt,x,y,z,r,.016,0,0,12);
    disc(g,black,x,y,z+.008,r*.47,.004,0,0,6);
  }
  function plate(g,m,x,y,z,w,h,depth,cuts,rx=0,ry=0,curveSegments=5) {
    const shape=new T.Shape();
    shape.moveTo(-w/2,-h/2);shape.lineTo(-w/2,h/2);shape.lineTo(w/2,h/2);shape.lineTo(w/2,-h/2);shape.closePath();
    shape.holes=cuts;
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments});
    return mesh(g,geo.translate(0,0,-depth/2),m,x,y,z,rx,ry);
  }
  function aperture(x,y,w,h,r=.05) {
    const p=new T.Path(), X=x-w/2,Y=y-h/2,R=x+w/2,U=y+h/2;
    p.moveTo(X+r,Y);p.lineTo(R-r,Y);p.quadraticCurveTo(R,Y,R,Y+r);
    p.lineTo(R,U-r);p.quadraticCurveTo(R,U,R-r,U);p.lineTo(X+r,U);
    p.quadraticCurveTo(X,U,X,U-r);p.lineTo(X,Y+r);p.quadraticCurveTo(X,Y,X+r,Y);p.closePath();return p;
  }
  // Hollow sheet metal carcass, folded returns and a removable right wall.
  box(frame,pearl,.005,-2.35,0,4.32,.072,2.2,.027);
  box(frame,pearl,-.027,.023,-1.082,4.225,4.65,.069,.026);
  for(const z of [-1.004,1.016]) {
    for(const y of [-2.268,2.302]){
      box(frame,enamel,-.015,y,z,4.25,.126,.112,.014);
      box(frame,edge,-.015,y,z,4.23,.045,.12);
    }
    for(const x of [-2.069,1.994]){
      box(frame,pearl,x,.01,z,.131,4.66,.111,.012);
      if(z>0)for(const y of [-1.13,.34,1.97]) screw(frame,x,y,1.073,.022);
    }
    if(z>0)for(const x of [-1.74,-.37,.64,1.64]) for (const y of [-2.27,2.305]) screw(frame,x,y,1.078,.024);
  }
  for(const x of [-1.793,1.822])for(const z of [-.815,.815]){
    disc(frame,edge,x,-2.386,z,.2,.049,half);
    mesh(frame,new T.CylinderGeometry(.166,.142,.06,24),ink,x,-2.426,z);
    disc(frame,black,x,-2.45,z,.138,.016,half);
  }
  const trayHoles=[
    aperture(-.66,1.01,1.33,1.19,.1),aperture(-1.65,2.19,.32,.14,.054),
    aperture(1.34,.52,.396,1.34,.18),aperture(1.34,1.695,.396,.61,.16),
    aperture(1.34,-.81,.396,.94,.18),
    aperture(.15,-1.85,.85,.74,.06),aperture(-.72,-1.405,1.1,.118,.043), aperture(.54,-1.405,.68,.118,.043)
  ];
  plate(frame,interior,0,0,-.897,4.05,4.56,.054,trayHoles);
  for(const [y,h] of [[.52,1.34],[1.695,.61],[-.81,.94]]){
    box(frame,ink,1.34,y,-.985,.46,h+.024,.037,.015);
    for(const side of [-1,1])box(frame,bolt,1.34+side*.078,y,-.951,.142,h-.045,.034,.01);
    for(let i=0;i<h-.24;i+=.12)box(frame,black,1.34,y-h/2+.155+i,-.932,.32,.018,.009);
  }
  for(const x of [-1.895,-.59,.885])for(const y of [-1.23,.285,2.035]){
    disc(frame,steel,x,y,-.856,.046,.026,0,0,6);
    disc(frame,ink,x,y,-.842,.019,.004,0,0,10);
  }
  for(const x of [-1.976,1.061,1.7])box(frame,edge,x,.445,-.863,.033,3.575,.018,.006);
  // A pierced front fascia. Each diagonal capsule is clipped to the same
  // rectangle; individual slots remain visibly hollow even at oblique views.
  const cuts=[];
  for(let n=-18;n<=18;n++){
    const b=n*.153, slope=.91, r=.036;
    const left=Math.max(-.726,(-1.804-b)/slope), right=Math.min(.726,(1.804-b)/slope);
    if(right-left<.02)continue;
    const a=Math.atan(slope),p=new T.Path();
    p.absarc(right,b+slope*right,r,a-half,a+half,false);
    p.absarc(left,b+slope*left,r,a+half,a+3*half,false);p.closePath();cuts.push(p);
  }
  const filter = mat(0x050608,.05,.95,{transparent:false,opacity:1,side:T.DoubleSide});
  filter.forceSinglePass=true;
  sheet(frame,filter,2.191,.033,0,2.157,4.684,0,half);
  plate(frame,pearl,2.224,.035,0,2.19,4.744,.052,cuts,0,half);
  for(const z of [-1.07,1.07])box(frame,pearl,2.149,.035,z,.137,4.738,.054,.013);
  for(const y of [-2.311,2.38])box(frame,pearl,2.154,y,0,.14,.052,2.18,.012);
  // Intake fans mounted inside toward +X, rear exhaust toward -X.
  function fan(x,y,z,angle,size){
    const mount=new T.Group();mount.rotation.y=angle;mount.position.set(x,y,z);
    mount.scale.setScalar(size);frame.add(mount);
    const circle = new T.Path();circle.absarc(0,0,.47,0,pi*2,false);
    plate(mount,enamel,0,0,0,.997,.997,.157,[circle],0,0,26);
    for(const sign of [-1,1]){
      rim(mount,frost,0,0,sign*.08,.473,.015);
      for(const i of [-1,1])for(const j of [-1,1])
        disc(mount,bolt,i*.44,j*.44,sign*.081,.024,.016,0,0,8);
    }
    for(let i=0;i<4;i++) {
      const a=i*half+.59;
      box(mount,edge,.24*Math.cos(a),.24*Math.sin(a),-.069,.48,.036,.027,.008).rotation.z=a;
    }
    const rotor=new T.Group();rotor.userData.spin=true;rotor.name='Rotor';
    mount.add(rotor);
    const profile=new T.Shape();
    profile.moveTo(.104,-.055);profile.quadraticCurveTo(.298,-.08,.448,.012);
    profile.bezierCurveTo(.47,.043,.423,.204,.378,.236);
    profile.bezierCurveTo(.365,.112,.214,.083,.101,.063);
    profile.closePath();
    for(let i=0;i<9;i++){
      const geo=new T.ExtrudeGeometry(profile,{depth:.014,bevelEnabled:false,curveSegments:5});
      geo.translate(0,0,-.014).rotateX(-.265).rotateZ(i*pi*2/9);
      mesh(rotor,geo,pearl,0,0,.023);
    }
    disc(rotor,edge,0,0,0,.146,.142);
    disc(rotor,frost,0,0,.073,.136,.011);
    disc(rotor,steel,0,0,-.079,.128,.012);
    disc(rotor,black,0,0,-.088,.111,.009);
    disc(rotor,enamel,0,0,-.094,.035,.01);
  }
  for(const y of [-1.38,.025,1.43])fan(1.939,y,.054,half,1.365);
  fan(-1.979,1.515,.364,-half,1.184);
  // Rear panel with separate expansion-slot blanks and an open PSU recess.
  const rearHoles=[aperture(.364,1.515,1.139,1.139),aperture(-.509,1.129,.449,1.702),
    aperture(.064,-.583,1.579,1.384),aperture(-.055,-1.85,1.647,.857,.024)];
  plate(frame,enamel,-2.135,0,0,2.167,4.68,.04,rearHoles,0,-half);
  const grate=perforated('#c4c0b9',null,27);
  for(const y of [1.23,1.8])sheet(frame,grate,-2.156,y,.364,1.14,.571,0,-half);
  box(frame,steel,-2.103,1.129,-.509,.031,1.7,.45);
  for(let i=0;i<5;i++){
    box(frame,ink,-2.128,.48+i*.302,-.537,.031,.173,.206,.014);
    box(frame,i===3?blue:bolt,-2.15,.48+i*.302,-.533,.016,.095,.15);
  }
  for(let i=0;i<7;i++){
    const y=.003-i*.195;
    box(frame,edge,-2.126,y,.065,.033,.179,1.611,.013);
    for(let j=0;j<13;j++)box(frame,ink,-2.129,y,-.6+j*.097,.038,.061,.063);
    disc(frame,bolt,-2.148,y,.718,.034,.018,0,-half,8);
  }
  // Top filter, I/O recesses, controls.
  plate(frame,pearl,-.02,2.416,0,4.248,2.19,.058,[aperture(-.25,0,3.17,1.577,.05)],-half);
  sheet(frame,perforated('#eae7df',null,17),-.27,2.429,0,3.187,1.585,-half);
  for(const x of [-1.74,-.77,.25,1.205])for(const z of [-.912,.912])disc(frame,bolt,x,2.447,z,.029,.006,-half,0,8);
  disc(frame,ink,2.03,2.447,.82,.127,.013,-half);
  disc(frame,silver,2.03,2.454,.82,.109,.012,-half);
  rim(frame,blue,2.03,2.458,.82,.067,.007,-half);
  box(frame,blue,2.03,2.461,.765,.012,.008,.072);
  for(const z of [-.685,-.309,.065]){
    box(frame,steel,2.03,2.445,z,.112,.01,.238,.004);
    box(frame,black,2.03,2.451,z,.089,.009,.214);
    box(frame,z<0?blue:edge,2.055,2.456,z,.022,.006,.178);
  }
  disc(frame,bolt,2.03,2.448,.417,.057,.011,-half);
  disc(frame,black,2.03,2.455,.417,.04,.007,-half);
  // Compartment behind the PSU and an exit in the divider for the harness.
  box(frame,enamel,1.282,-1.877,-.785,1.42,.826,.12,.02);
  plate(frame,pearl,-.025,-1.369,0,4.073,1.872,.043,[aperture(.076,-.084,.69,.7,.089),aperture(1.294,.345,.45,.676,.1)],-half);
  box(frame,edge,-.025,-1.397,.913,4.071,.068,.066,.013);
  box(frame,enamel,.851,-1.889,.718,2.312,.815,.066,.031);
  const miniVent=perforated('#d5d2cb','#303136',25);
  sheet(frame,miniVent,.836,-1.881,.753,1.373,.62);
  for(const x of [-.187,1.87])for(const y of [-2.17,-1.583])screw(frame,x,y,.76);
  // Glass and the four knurled corner fasteners leave the case as a single unit.
  const glass=paint(96,96,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(w*.35,0,w*.7,h);
    g.addColorStop(0,'#939caa');g.addColorStop(.42,'#9da8b9');
    g.addColorStop(.425,'#4e5864');g.addColorStop(1,'#76808b');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  },{transparent:true,opacity:.072,metalness:.15,roughness:.2,depthWrite:false,side:T.DoubleSide});
  glass.forceSinglePass=true;glass.side=T.FrontSide;
  const border=mat(0x5d6164,.58,.23,{transparent:true,opacity:.62,depthWrite:false});
  box(panel,glass,-.037,.018,1.099,4.212,4.69,.035,.016);
  for(const x of [-2.123,2.048])box(panel,border,x,.018,1.111,.023,4.674,.01);
  for(const y of [-2.309,2.345])box(panel,border,-.037,y,1.111,4.186,.023,.01);
  for(const x of [-2.008,1.937])for(const y of [-2.197,2.241]){
    disc(panel,black,x,y,1.099,.074,.071);
    disc(panel,bolt,x,y,1.138,.061,.033);
    disc(panel,ink,x,y,1.154,.047,.012);
    disc(panel,silver,x,y,1.161,.021,.005,0,0,6);
    disc(panel,black,x,y,1.165,.013,.004,0,0,6);
  }
  // Modular PSU, visible label, embossed lid, rear grille and IEC socket.
  box(psu,pro?ink:pearl,-1.2,-1.86,-.055,1.7,.89,1.57,.032);
  const labelPSU=(g,w,h,watts)=>{
    g.fillStyle=pro?'#161c29':'#22242a';g.fillRect(0,0,w,h);
    g.fillStyle='#efeee7';g.font='800 52px Arial';g.fillText('FIRST BEEP',55,90);
    g.font='800 186px Arial';g.fillText(String(watts),43,314);g.font='700 92px Arial';g.fillText('W',367,313);
    g.fillStyle='#a5a9ae';g.font='500 29px Arial';g.fillText('MODULAR  /  ATX',55,385);
    g.fillRect(55,433,906,3);
    for(let i=0;i<11;i++){g.fillStyle=i<(pro?10:8)?(pro?'#fabe61':'#efeee7'):'#4a4b4c';g.fillRect(592+i*34,97,14,282)}
    g.fillStyle='#efeee7';g.font='22px monospace';g.fillText('FB-P'+(watts/10)+'   •   POWER SUPPLY',55,478);
  };
  const decal=paint(1024,512,(g,w,h)=>labelPSU(g,w,h,pro?850:650));
  if(pro){
    const trim=mat(0xd3a045,.65,.31);
    for(const side of [-1,1]){
      box(psu,trim,-1.2,-1.86+side*.388,.736,1.492,.019,.016,.005);
      for(let j=0;j<21;j++)box(psu,bolt,-1.927+j*.073,-1.411,-.055+side*.52,.032,.014,.379,.004);
    }
    for(const x of [-1.987,-.417])box(psu,bolt,x,-1.86,.74,.069,.539,.033,.011);
  }
  sheet(psu,decal,-1.2,-1.862,.731,1.445,.723);
  for(const x of [-1.968,-.43])for(const y of [-2.195,-1.522])screw(psu,x,y,.733,.025);
  sheet(psu,perforated('#dedad4','#141519',31),-2.052,-1.855,-.335,.947,.733,0,-half);
  box(psu,black,-2.063,-1.931,.419,.042,.335,.433,.018);
  box(psu,bolt,-2.086,-1.931,.419,.019,.261,.346);
  for(const z of [.33,.419,.508])box(psu,silver,-2.111,z===.419?-1.882:-1.958,z,.045,.071,.016);
  box(psu,ink,-2.084,-1.596,.411,.069,.157,.298,.012);
  box(psu,bolt,-2.124,-1.596,.411,.03,.127,.26,.009).rotation.y=-.12;
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const a=-.575+i*.343,b=-2.049+j*.338;
    box(psu,ink,-.344,b,a,.024,.231,.291,.01);
    for(let row=0;row<2;row++)for(let pin=0;pin<4;pin++)
      box(psu,black,-.327,b+(row-.5)*.084,a+(pin-1.5)*.061,.014,.063,.045);
  }
  for(let i=0;i<(pro?8:5);i++)rim(psu,steel,-1.2,-2.309,-.055,.111+i*(pro?.07:.116),.012,half);
  disc(psu,ink,-1.2,-2.304,-.055,.624,.008,half);
  // Merge each rigid assembly by material. Rotor pivots are kept independent.
  function batch(group) {
    group.updateMatrixWorld(true);
    const pieces=new Map(),moving=[];
    group.traverse(o=>{
      if(o.userData.spin){moving.push(o);return;}
      if(!o.isMesh||o.parent.userData.spin)return;
      const geo=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld);
      if(!pieces.has(o.material))pieces.set(o.material,[]);
      pieces.get(o.material).push(geo);
    });
    for(const pivot of moving)group.attach(pivot);
    for(const child of [...group.children])if(!child.userData.spin)group.remove(child);
    for(const [material,geos] of pieces)group.add(new T.Mesh(mergeGeometries(geos),material));
    for(const pivot of moving){
      const blades=pivot.children.slice(0,9);
      pivot.remove(...blades);
      pivot.add(new T.Mesh(mergeGeometries(blades.map(o=>o.geometry.clone().applyMatrix4(o.matrix))),pearl));
    }
  }
  for(const group of [frame,panel,psu])batch(group);
  return {case:frame,panel,psu};
}
