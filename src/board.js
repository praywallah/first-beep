import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Individual bits are placed in world coordinates, then baked once per material
// within each removable assembly. The rotor keeps its own axis.
const pi = Math.PI;
function surface(color, metalness = .2, roughness = .48) {
  return new T.MeshStandardMaterial({color, metalness, roughness});
}
function print(w, h, background, paint) {
  const c = document.createElement('canvas');
  c.width=w; c.height=h;
  const g=c.getContext('2d');
  if (background) {g.fillStyle=background; g.fillRect(0,0,w,h)}
  paint(g);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return new T.MeshStandardMaterial({map, roughness:.63,metalness:.18,transparent:!background,depthWrite:!!background});
}
function legend(text, color, size=94) {
  const result=print(768,128,null,g=>{
    g.fillStyle=color;
    g.font='800 '+size+'px Arial, sans-serif';
    g.textBaseline='middle';
    g.textAlign='center';
    g.fillText(text,384,68,754);
  });
  return result;
}
function pcbTexture(frost){
  return print(1490,1725,frost?'#aab5bf':'#181e22',g=>{
    let seed=1209;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    function bus(x,y,n,len,k,a,step) {
      g.save();g.translate(x,y);g.rotate(a);
      for(let i=0;i<n;i++){
        const s=i*step, l=len+s*.53, d=s+k;
        g.beginPath();g.moveTo(0,s);g.lineTo(l,s);g.lineTo(l+k,d);g.lineTo(l+k+random()*265,d);
        g.strokeStyle=frost?(i%6===0?'#84929e':'#c6cfd3'):(i%6===0?'#38404a':'#2e373c');g.lineWidth=step*.48;g.stroke();
        g.fillStyle='#867653';g.fillRect(l+k-1,d-1,3,3);
      }
      g.restore();
    }
    bus(555,324,49,222,115,0,6);bus(492,431,54,149,137,pi/2,6);
    bus(1370,860,48,154,124,pi,5);bus(250,1022,36,393,137,0,7);
    bus(1143,1530,42,110,171,-pi/2,5);bus(690,1662,41,160,119,-pi/2,4);
    bus(370,56,28,158,85,pi/2,6);bus(60,1630,24,370,135,-pi/2,7);
    for(let i=0;i<320;i++){
      const x=random()*1460, y=random()*1710;
      g.fillStyle=i%4?'#42464a':'#85775c';g.fillRect(x,y,4,4);
      if(i%5)continue;
      for(let t=0;t<6;t++){
        const s=x+9*t;
        g.fillStyle='#797a74';g.fillRect(s,y,5,12);
        g.fillStyle='#292826';g.fillRect(s,y+2,5,8);
      }
    }
    for(const [x,y,w,h] of [[462,339,396,395],[302,945,530,149],[52,1200,820,93],[925,1098,374,418],[306,1490,267,176],[1185,120,105,758]]){
      g.strokeStyle='#626566';g.lineWidth=1.5;g.strokeRect(x,y,w,h);
      g.fillStyle='#c9cccb';g.fillRect(x,y,17,4);g.fillRect(x,y,4,17);
    }
    const label=(x,y,n,s=12)=>{g.fillStyle=frost?'#253546':'#c7cbcd';g.font='bold '+s+'px Arial';g.fillText(n,x,y)};
    label(57,1195,'PCIEX16_1'); label(304,931,'M.2_1    /    PCIe 4.0');label(69,1593,'HD AUDIO');
    label(886,75,'SYS_FAN');label(1050,43,'CPU_FAN');label(1340,683,'ATX 24');
    label(431,808,frost?'FROST    /    S2':'SLATE    /    S1',32);label(434,837,'FIRST BEEP     ·     BOARD   REV.   01',14);
    label(1190,1620,'F_PANEL');label(112,738,'LAN');label(490,323,frost?'SOCKET S2':'SOCKET S1');
    label(897,574,'DIMM');label(710,1498,'USB_2');
    for(let i=0;i<4;i++)label(1115+85*i,898,['A1','A2','B1','B2'][i],19);
    for(let i=0;i<85;i++){
      label(40+random()*1350,40+random()*1600,'R'+Math.floor(random()*984),8);
    }
    for (const [x,y,w,h] of [[27,50,239,843],[466,341,391,392],[1090,118,290,756],[914,1103,393,390]]) {
      g.shadowColor='#000';g.shadowBlur=42;g.fillStyle='#13171a';g.fillRect(x,y,w,h);g.shadowBlur=0;
    }
  });
}
function assembly(name){
  const group = new T.Group(), batches = new Map();
  group.name=name;
  function put(mat,geo,x,y,z,rx=0,ry=0,rz=0){
    if(geo.index)geo=geo.toNonIndexed();
    geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(geo);
  }
  function box(mat,x,y,z,w,h,d,r=0,rz=0){
    put(mat,r ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d),x,y,z,0,0,rz);
  }
  function disk(mat,x,y,z,r,d,n=16){
    put(mat,new T.CylinderGeometry(r,r,d,n),x,y,z,pi/2);
  }
  const face=(mat,x,y,z,w,h,rz=0)=>put(mat,new T.PlaneGeometry(w,h),x,y,z,0,0,rz);
  function wire(mat,pts,r=.014){
    const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
    put(mat,new T.TubeGeometry(c,pts.length*5,r,8,false),0,0,0)
  }
  function finish(){
    for(const [mat,batch] of batches){
      const geo=mergeGeometries(batch);
      const m=new T.Mesh(geo,mat);group.add(m);
      batch.forEach(g=>g.dispose());
    }
    batches.clear();
    return group;
  }
  return {group,put,box,disk,face,wire,finish};
}
export function board(kit=[1,1,1,0,0,1]){
  const [cpu,ram,,,frost,tower]=kit;
  const mb=assembly(frost?'Frost S2':'Slate S1'),chip=assembly(['C4','C8','C12'][cpu]),memory=assembly('Memory'),drive=assembly('NVMe'),sink=assembly(tower?'Tower 180':'Air 95'),rotor=assembly('CPU fan');
  const black=surface(0x0d1014), graphite=surface(0x272d34,.4),carbon=surface(0x181a1d),
    ceramic=surface(0xecebe6,.12),pearl=surface(0xfaf9f4,.15),gold=surface(0xe1b357,.52,.34),
    steel=surface(0x9ca3aa,.53,.36),alloy=surface(0xd0d3d5,.56,.31),gun=surface(0x51585e,.46,.39),
    copper=surface(0xc18952,.63,.3),teal=surface(0x214943);
  const {box,disk,face,wire}=mb;
  const X=-.68,Y=1.05;
  function screw(part,x,y,z,r=.033){
    part.disk(steel,x,y,z,r,.016);
    for(let i=0;i<2;i++)part.box(carbon,x,y,z+.008,r*.26,r*1.35,.002,0,.4+pi/2*i);
  }
  box(graphite,-.51,.395,-.834,2.98,3.45,.028,.011);
  face(pcbTexture(frost),-.51,.395,-.819,2.98,3.45);
  for (const x of [-1.925,-.09,.91]) for (const y of [-1.25,.211,2.05]) {
    disk(gold,x,y,-.816,.051,.004);
    disk(black,x,y,-.812,.04,.004);
    screw(mb,x,y,-.806,.032);
  }
  // Rear I/O shield and voltage regulator array.
  box(steel,-1.785,1.14,-.673,.375,1.42,.29,.012);
  for(let i=0;i<6;i++)box(black,-1.98,.56+i*.226,-.69,.026,.153,.17,.008);
  const armor=frost?pearl:graphite;
  box(armor,-1.76,1.15,-.51,.428,1.56,.092,.026);
  for(let i=0;i<11;i++)box(gun,-1.755,1.5+i*.032,-.462,.35,.013,.012,0,-.31);
  face(legend(frost?'FROST   S2':'SLATE   S1',frost?'#14346b':'#eff1ee'),-1.756,.909,-.461,.62,.094,pi/2);
  for(let i=0;i<10;i++)box(steel,-1.502+i*.016,1.228,-.703,.009,1.335,.204);
  for(let i=0;i<13;i++)box(gun,-1.32+i*.091,1.895,-.722,.078,.213,.19,.01);
  if(frost){
    const cobalt=surface(0x34558e,.54,.32);
    // Finned VRM shields and a separately cooled lower expansion bay.
    box(alloy,-.768,1.899,-.589,1.261,.269,.107,.015);
    for(let i=0;i<8;i++)box(i===0?cobalt:pearl,-.768,1.795+i*.031,-.512,1.239,.016,.047);
    box(ceramic,-1.435,1.22,-.578,.166,1.297,.113,.01);
    for(let i=0;i<21;i++)box(i%6?alloy:cobalt,-1.435,.638+i*.058,-.52,.149,.019,.016,0,-.303);
    box(alloy,-1.129,-1.056,-.738,1.211,.248,.096,.018);
    for(let i=0;i<6;i++)box(pearl,-1.12,-1.149+i*.037,-.68,1.132,.016,.022);
    for(const x of [-1.647,-.603])screw(mb,x,-1.053,-.657);
    for(const sign of [-1,1]){
      box(cobalt,X+sign*.316,Y,-.713,.054,.299,.013);
      box(cobalt,X,Y+sign*.316,-.713,.299,.054,.013);
    }
  }
  function cap(x,y){
    disk(carbon,x,y,-.795,.037,.048);
    disk(steel,x,y,-.76,.033,.053);
    disk(alloy,x,y,-.732,.029,.006);
    box(gun,x,y-.009,-.728,.04,.008,.003);
    box(gun,x,y+.006,-.728,.014,.005,.003);
  }
  for(let i=0;i<11;i++){
    box(graphite,-1.26,.586+i*.116,-.773,.106,.1,.092,.007);
    cap(-1.145,.627+i*.099);
    box(graphite,-1.18+i*.105,1.707,-.777,.089,.092,.082,.007);
    cap(-1.12+i*.096,1.597);
  }
  // Open contact bed with alternating banks of plated pins.
  box(black,X,Y,-.789,.71,.695,.058,.021);
  const pins=print(512,512,'#242527',g=>{
    for(let x=6;x<509;x+=10)for(let y=6;y<509;y+=10){
      if(x>152&&x<362&&y>147&&y<366)continue;
      g.fillStyle='#b5945d';g.fillRect(x,y,5,7);
      g.fillStyle='#fff0bb';g.fillRect(x+1,y+(x>256?1:4),4,2);
    }
  });
  face(pins,X,Y,-.755,.54,.54);
  for(let i=0;i<7;i++)for(let j=0;j<5;j++)box(i%2?steel:gun,X-.094+i*.031,Y-.078+j*.04,-.754,.021,.029,.012);
  for(const s of [-1,1]){
    box(steel,X+s*.314,Y,-.756,.07,.694,.072,.009);
    box(alloy,X,Y+s*.316,-.754,.586,.064,.073,.01);
    box(gun,X+s*.334,Y,-.719,.009,.489,.011);
    for(const t of [-1,1]){
      disk(steel,X+s*.391,Y+t*.389,-.812,.039,.012);
      disk(black,X+s*.391,Y+t*.389,-.803,.027,.009);
      screw(mb,X+s*.274,Y+t*.32,-.715,.021);
    }
  }
  wire(alloy,[[X+.22,Y+.341,-.698],[X+.373,Y+.341,-.699],[X+.37,Y+.157,-.711],[X+.37,Y-.30,-.71],[X+.325,Y-.38,-.708],[X+.26,Y-.389,-.71]],.013);
  const mark=new T.Shape();
  mark.moveTo(-.022,.022);mark.lineTo(-.022,-.022);mark.lineTo(.022,.022);mark.closePath();
  mb.put(gold,new T.ShapeGeometry(mark),X-.31,Y+.307,-.713);
  chip.box(cpu===2?surface(0x192944):teal,X,Y,-.742,.55,.548,.02,.007);
  // The lid and exposed substrate change with the package family.
  const lid=cpu===0?.37:cpu===1?.469:.413;
  chip.box(cpu===2?gun:steel,X,Y,-.723,lid+.026,lid+.026,.024,.009);
  chip.box(alloy,X,Y,-.703,lid,lid,.046,.017);
  if(cpu===2){
    for(const side of [-1,1]) for(const i of [-1,0,1]){
      chip.box(alloy,X+side*.221,Y+i*.156,-.707,.064,.089,.054,.01);
      chip.box(alloy,X+i*.156,Y+side*.221,-.707,.089,.064,.054,.01);
    }
  }
  for(const side of [-1,1]){
    for(let j=0;j<8;j++){
      const d=(j-3.5)*.056;
      if(cpu===2&&j%3!==2)continue;
      chip.box(gold,X+side*.255,Y+d,-.729,.017,.03,.007);
      chip.box(gold,X+d,Y+side*.255,-.729,.03,.017,.007);
    }
    if(cpu===0)for(let i=0;i<6;i++){
      chip.box(copper,X+.218*side,Y+(i-2.5)*.049,-.724,.021,.036,.012);
      chip.box(graphite,X+.218*side,Y+(i-2.5)*.049,-.718,.022,.021,.004);
    }
  }
  chip.face(legend(['C4   /   S1','C8   /   S1','C12   /   S2'][cpu],'#25282c'),X,Y+.034,-.679,.328,.061);
  chip.face(legend(['4   CORES','8   CORES','12   CORES'][cpu],'#373d43',66),X,Y-.048,-.679,.237,.046);
  for(let i=0;i<=cpu;i++) chip.box(gun,X+(i-cpu*.5)*.026,Y+.117,-.679,.012,.038,.002,0,-.32);
  chip.put(gold,new T.ShapeGeometry(mark).scale(.78,.78,1),X-.25,Y+.25,-.729);
  // Board connectors.
  function socket(x,y,cols,rows,step,z=-.695,mat=graphite){
    box(mat,x,y,(-.82+z)*.5,cols*step+.014,rows*step+.012,z+.82,.006);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const a=x+(i-(cols-1)/2)*step,b=y+(j-(rows-1)/2)*step;
      box(black,a,b,z+.001,step*.76,step*.76,.003);
      box(steel,a,b,z+.003,step*.196,step*.196,.004);
    }
  }
  socket(-1.65,1.99,4,2,.044);
  socket(.90,.40,2,12,.044);
  socket(.16,1.94,4,1,.033,-.735,ceramic);
  socket(.595,-1.242,5,2,.032,-.747);
  socket(.061,-1.242,10,2,.033,-.740);
  socket(-1.61,-1.24,5,2,.031,-.74);
  for(let j=0;j<3;j++)socket(.865,-.55-.178*j,4,2,.036,-.74);
  const ddr=legend('STUDIO   DDR5',ram?'#24292e':'#eeefef'),gb=legend(ram?'16 GB':'8 GB','#fff');
  for(let i=0;i<4;i++){
    const x=.27+.17*i;
    box(graphite,x,Y,-.758,.095,1.401,.125,.006);
    box(black,x,Y,-.693,.042,1.32,.006);
    for(let k=0;k<65;k++)box(gold,x,Y-.62+k*.019,-.689,.027,.006,.003);
    for(const s of [1,-1])box(i%2?ceramic:gun,x,Y+.713*s,-.732,.115,.084,.173,.013);
    if(!(i%2))continue;
    memory.box(black,x,Y,-.519,.041,1.35,.395,.004);
    memory.box(steel,x,Y,-.494,.084,1.326,.31,.013);
    memory.box(ram?ceramic:graphite,x,Y,-.483,.104,1.311,.278,.01);
    memory.box(ram?pearl:gun,x,Y,-.331,.085,1.245,.04,.018);
    memory.box(graphite,x,Y-.392,-.309,.065,.329,.009,.004);
    memory.face(gb,x,Y-.393,-.304,.219,.053,pi/2);
    if(ram)for(let k=0;k<9;k++)memory.box(steel,x,Y+.348+k*.031,-.32,.103,.015,.069,.004);
    else for(let k=0;k<6;k++)memory.box(copper,x,Y+.169+k*.072,-.321,.108,.025,.048,.004);
    for(const side of [-1,1])memory.put(ddr,new T.PlaneGeometry(.795,.131).rotateZ(pi/2),x+side*.053,Y,-.499,0,side*pi/2);
  }
  // M.2, PCIe, CMOS, audio, chipset.
  box(graphite,-.114,.08,-.784,.09,.286,.07,.004);
  disk(gold,-.97,.08,-.795,.03,.044);
  drive.box(black,-.55,.08,-.753,.87,.231,.019,.005);
  drive.box(gun,-.524,.08,-.713,.743,.213,.059,.009);
  for(let i=0;i<4;i++)drive.box(graphite,-.523,.08+(i-1.5)*.043,-.68,.735,.021,.01);
  drive.box(carbon,-.535,.08,-.675,.408,.178,.017,.007);
  drive.face(legend('1TB   NVMe','#e8ecf1'),-.535,.08,-.665,.34,.075);
  screw(drive,-.973,.08,-.73);
  for(const y of [-.37,-.813]){
    box(y>-.5?alloy:graphite,-1.24,y,-.755,1.38,.094,.129,.006);
    box(black,-1.24,y,-.689,1.334,.041,.005);
    for(let i=0;i<82;i++)box(gold,-1.875+.0158*i,y,-.685,.005,.025,.004);
    box(graphite,-.5,y,-.735,.137,.129,.167,.007);
    box(steel,-1.64,y,-.682,.031,.053,.012);
  }
  disk(black,-.233,-.632,-.784,.137,.068,32);
  disk(alloy,-.233,-.632,-.74,.117,.038,32);
  face(legend('+','#54565c'),-.233,-.632,-.72,.42,.122);
  box(armor,.392,-.553,-.746,.635,.743,.143,.019);
  for(let i=0;i<17;i++)box(frost?alloy:gun,.392,-.873+i*.04,-.664,.61,.017,.027);
  box(carbon,.392,-.525,-.643,.617,.272,.032,.006);
  face(legend(frost?'S2 / FROST':'S1 / SLATE','#ededeb'),.392,-.525,-.625,.422,.069);
  for(let i=0;i<8;i++)cap(-1.885,-.033-i*.132);
  for(const [x,y] of [[-1.442,-1.066],[-.985,-1.05],[-1.362,.196],[.412,-1.055],[-1.145,-.613],[.16,-.032]]){
    box(black,x,y,-.8,.145,.145,.037,.007);
    for(const s of [-1,1])for(let i=0;i<8;i++)box(steel,x+s*.083,y-.055+i*.015,-.804,.029,.005,.02);
  }
  // Heat spreader, pipes routed to the tower, individual aluminium fins.
  sink.box(copper,X,Y,-.644,.509,.49,.068,.015);
  sink.box(alloy,X,Y,-.577,.537,.484,.086,.011);
  for(const side of [-1,1]){
    sink.box(steel,X+side*.382,Y,-.595,.094,.871,.056,.006);
    sink.box(steel,X,Y+side*.178,-.597,.843,.07,.058,.007);
    for(const sy of [-1,1])screw(sink,X+side*.387,Y+sy*.389,-.553,.039);
    if(tower)for(let i=0;i<4;i++){
      const y=Y-.233+.152*i;
      sink.wire(alloy,[[X+side*.142,y,-.624],[X+side*.304,y,-.557],[X+side*.384,y,-.446],[X+side*.384,y,.28]],.045);
    }
  }
  const fanZ=tower?.487:-.148;
  if(!tower){
    // Low profile radial heatsink, copper slug and four open mounting ears.
    sink.disk(copper,X,Y,-.405,.235,.312,48);
    for(let i=0;i<64;i++){
      const a=i*2*pi/64;
      sink.box(i%2?steel:alloy,X+.349*Math.cos(a),Y+.349*Math.sin(a),-.395,.376,.015,.277,0,a+.16);
    }
    sink.disk(black,X,Y,-.268,.521,.02,64);
    sink.put(graphite,new T.TorusGeometry(.541,.032,8,64),X,Y,-.078);
    sink.put(copper,new T.TorusGeometry(.541,.009,6,64),X,Y,-.043);
    for(const a of [-1,1])for(const b of [-1,1]){
      sink.box(graphite,X+.42*a,Y+.42*b,-.162,.246,.115,.209,.017,a*b*pi/4);
      sink.disk(gun,X+.485*a,Y+.485*b,-.056,.061,.018);
      screw(sink,X+.485*a,Y+.485*b,-.042,.037);
    }
  }else{
  sink.box(gun,X,Y,-.058,1.036,1.004,.655);
  for(let i=0;i<32;i++)sink.box(i%2?steel:alloy,X,Y,-.421+i*.024,1.076,1.056,.011);
  sink.box(graphite,X,Y,.336,1.056,1.056,.024,.009);
  for(let i=0;i<22;i++)sink.box(gun,X,Y-.477+.045*i,.351,1.035,.012,.009);
  // Cut-through white frame. A dark inner ring gives the spinning fins depth.
  const sh=new T.Shape();
  sh.moveTo(-.484,-.575);sh.lineTo(.484,-.575);
  sh.quadraticCurveTo(.575,-.575,.575,-.484);sh.lineTo(.575,.484);
  sh.quadraticCurveTo(.575,.575,.484,.575);sh.lineTo(-.484,.575);
  sh.quadraticCurveTo(-.575,.575,-.575,.484);sh.lineTo(-.575,-.484);
  sh.quadraticCurveTo(-.575,-.575,-.484,-.575);
  const hole=new T.Path();
  hole.absarc(0,0,.528,0,2*pi,true);sh.holes.push(hole);
  sink.put(ceramic,new T.ExtrudeGeometry(sh,{depth:.208,bevelSize:.005,bevelThickness:.006,bevelSegments:2,curveSegments:26}),X,Y,.372);
  sink.put(alloy,new T.TorusGeometry(.541,.005,6,80),X,Y,.583);
  sink.disk(carbon,X,Y,.36,.52,.014,64);
  for(const a of [-1,1])for(const b of [-1,1]){
    sink.disk(gun,X+a*.493,Y+b*.493,.587,.048,.009);
    screw(sink,X+a*.493,Y+b*.493,.595,.032);
  }
  }
  // Cambered blades with a twisted radial profile.
  const attr=[];
  const point=(i,j)=>{
    const u=i/9,v=j/5, r=.148+u*(.363-.009*Math.pow(v*2-1,4));
    const a= .16+u*.36-.432*u*u+v*(.65-.155*u);
    return [r*Math.cos(a),r*Math.sin(a),(.51-v)*(.142-.068*u)+.023*Math.sin(v*pi)];
  };
  for(let i=0;i<9;i++)for(let j=0;j<5;j++){
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
    attr.push(...a,...b,...c,...a,...c,...d);
  }
  const blade=new T.BufferGeometry();
  blade.setAttribute('position',new T.Float32BufferAttribute(attr,3));
  blade.setAttribute('uv',new T.BufferAttribute(new Float32Array(attr.length/3*2),2));
  blade.computeVertexNormals();
  const bladeMat=surface(tower?0xa6a7aa:0x3e464c,.28,.37);
  bladeMat.side=T.DoubleSide;
  for(let i=0;i<9;i++)rotor.put(bladeMat,blade.clone(),0,0,0,0,0,i*2*pi/9);
  blade.dispose();
  rotor.disk(graphite,0,0,0,.181,.17,64);
  rotor.disk(tower?alloy:copper,0,0,.087,.164,.012,64);
  rotor.disk(black,0,0,.097,.153,.015,64);
  rotor.put(gun,new T.TorusGeometry(.132,.003,6,48),0,0,.104);
  for(let i=0;i<3;i++)rotor.box(pearl,-.049+i*.05,0,.105,.025,.092,.005,0,-.34);
  rotor.group.position.set(X,Y,fanZ);
  rotor.group.userData.spin=true;
  sink.group.add(rotor.finish());
  return {board:mb.finish(),cpu:chip.finish(),ram:memory.finish(),ssd:drive.finish(),cooler:sink.finish()};
}
