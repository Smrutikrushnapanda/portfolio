import * as T from './three.module.js'

// Art-directed miniature sets: layered geometry, architectural trims,
// restrained emissive lighting and small narrative props.
export function artDirection(groups,add,cube,sphere){
 const accents=[0xffb982,0x78d8ff,0xc5a0ff,0xff83b7,0x68f3d0]
 const dark=0x151d30,metal=0x33435b,ivory=0xffe9cb
 const lit=c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.5,metalness:.15,roughness:.28})
 const glass=new T.MeshPhysicalMaterial({color:0x92d9e9,transparent:true,opacity:.37,metalness:.12,roughness:.09,depthWrite:false})
 const polished=new T.MeshStandardMaterial({color:0x28364a,metalness:.78,roughness:.22})
 const torus=(parent,x,y,z,r,t,color,rot=0)=>{
  const mesh=new T.Mesh(new T.TorusGeometry(r,t,8,48),lit(color))
  mesh.position.set(x,y,z);mesh.rotation.x=rot;parent.add(mesh);return mesh
 }
 const ball=(parent,x,y,z,r,color)=>add(x,y,z,r,r,r,color,parent,sphere)
 const column=(g,x,z,h)=>{add(x,-1.4+h/2,z,.075,h,.075,metal,g);ball(g,x,-1.4+h,z,.18,ivory)}
 const platform=(g,i,y=-1.9)=>{
  const a=accents[i]
  add(0,y-.15,0,6.5,.28,5.15,polished,g)
  add(0,y-.01,0,6.2,.055,4.9,0x233148,g)
  add(0,y+.025,2.43,6.15,.024,.05,lit(a),g)
  add(-3.08,y+.025,0,.04,.024,4.85,lit(a),g)
  for(const s of [-1,1]){
   add(s*2.9,y+.09,2.15,.38,.13,.38,metal,g)
   add(s*2.9,y+.16,2.15,.2,.04,.2,lit(a),g)
  }
 }
 // SocietyOS: a more architectural residential campus with layered glazing,
 // entry signage, lane markings, street furniture and a controlled gate.
 {
  const g=groups[0],a=accents[0]
  platform(g,0,-1.75)
  for(const [x,z,n] of [[-1.16,-.66,6],[.87,-1,8],[1.42,.45,4]]){
   add(x,-1.12+n*.225,z-.69,1.57,n*.45,.055,metal,g)
   for(let f=0;f<n;f++){
    const y=-1.18+f*.45
    add(x,y,z+.601,1.35,.345,.017,glass,g)
    for(let k=-1;k<=1;k++){
     add(x+k*.42,y,z+.63,.018,.35,.035,metal,g)
     add(x+k*.42,y-.14,z+.658,.32,.012,.016,k===0?lit(a):ivory,g)
    }
   }
   add(x,-1.08+n*.45,z,1.72,.12,1.43,0x303b51,g)
   add(x,-1.005+n*.45,z,1.76,.018,1.46,lit(a),g)
  }
  for(let k=0;k<5;k++)add(-1.9+k*.89,-1.345,1.58,.45,.012,.032,ivory,g)
  for(const x of [-2.45,2.43]){
   add(x,-.97,1.58,.13,.93,.13,metal,g)
   ball(g,x,-.44,1.58,.22,a)
  }
  add(-1.8,-1.01,2.12,.75,.69,.47,0x344659,g)
  add(-1.8,-.69,2.38,.59,.11,.025,lit(a),g)
  for(let k=0;k<3;k++)add(-1.97+k*.16,-.94,2.38,.1,.07,.025,ivory,g)
  for(const x of [-2.5,2.5])column(g,x,-1.65,1.1)
 }
 // Avinya: premium office diorama, suspended lighting, window mullions,
 // equipment, filing shelves and an open check-in area.
 {
  const g=groups[1],a=accents[1]
  platform(g,1)
  for(let k=0;k<6;k++){
   add(-2.4+k*.91,1.35,-1.7,.66,.045,.17,lit(a),g)
   add(-2.4+k*.91,1.51,-1.7,.028,.32,.028,metal,g)
  }
  for(let k=0;k<4;k++){
   add(-2.36+k*.86,.04,-1.765,.026,2.45,.025,metal,g)
   add(-2.36+k*.86,-.45,-1.735,.65,.03,.024,0x7bb8d4,g)
  }
  for(const x of [-1.45,.85]){
   add(x,-.44,-.26,.76,.028,.22,0x6e829b,g)
   add(x,-.35,-.28,.28,.11,.14,metal,g)
   for(let k=0;k<4;k++)add(x-.25+k*.15,-.55,-.26,.08,.015,.04,ivory,g)
   ball(g,x+.66,-.5,-.52,.13,a)
  }
  for(let k=0;k<5;k++)add(2.36,-1.15+k*.39,-1.25,.34,.04,.5,0x7898ae,g)
  // A second dashboard wall with actual readable UI panels.
  const panel=new T.Group();panel.position.set(-.15,.65,-1.69);g.add(panel)
  add(0,0,0,2.35,.83,.08,polished,panel)
  add(0,0,.05,2.22,.71,.012,0x14273c,panel)
  for(let k=0;k<5;k++){
   add(-.82+k*.41,-.2,.068,.24,.12+.33*(k+1)/5,.014,k===4?lit(a):0x426e9b,panel)
   add(-.82+k*.41,-.42,.069,.31,.015,.015,0x87a5bb,panel)
  }
  add(-.72,.25,.068,.62,.042,.013,lit(a),panel)
  add(.43,.25,.068,.84,.042,.013,ivory,panel)
  // Check-in kiosk: body, optical scanner and glowing confirmation status.
  add(1.83,-.64,1.4,.14,.75,.15,metal,g)
  add(1.83,-.03,1.56,.17,.09,.035,lit(a),g)
  for(let k=0;k<3;k++)add(1.65+k*.18,-.3,1.57,.09,.018,.012,ivory,g)
 }
 // MindLock: an engineered security vault, concentric rings and
 // restrained floating app tiles instead of a plain isolated padlock.
 {
  const g=groups[2],a=accents[2]
  platform(g,2,-2.65)
  const halo=torus(g,-1.1,-.35,-.5,1.52,.035,a)
  halo.scale.y=1.13
  torus(g,-1.1,-.35,-.56,1.76,.014,ivory)
  for(let k=0;k<16;k++){
   const ang=k*Math.PI/8
   ball(g,-1.1+1.88*Math.cos(ang),-.35+1.88*Math.sin(ang),-.6,.09,k%4===0?a:metal)
  }
  add(-1.1,-1.66,.72,1.65,.1,1.26,polished,g)
  add(-1.1,-1.59,.72,1.3,.03,1,lit(a),g)
  for(const s of [-1,1]){
   add(s*2.35,-.4,-1.25,.1,2.45,.1,metal,g)
   ball(g,s*2.35,.9,-1.25,.21,a)
  }
 }
 // BlackLayer: studio-grade listening stage, concentric audio rings,
 // raised speaker columns and a luminous waveform plinth.
 {
  const g=groups[3],a=accents[3]
  platform(g,3,-2.75)
  torus(g,0,.1,-.8,2.5,.025,a)
  torus(g,0,.1,-.85,2.78,.012,0xffd4aa)
  for(const s of [-1,1]){
   add(s*2.45,-.6,-.7,.57,1.55,.54,polished,g)
   for(const y of [-1.04,-.29]){
    const speaker=add(s*2.45,y,-.4,.35,.35,.08,metal,g,sphere)
    speaker.scale.z=.1
    torus(g,s*2.45,y,-.3,.2,.025,a)
   }
  }
  for(let k=0;k<9;k++)add(-2.4+k*.6,-2.38,1.65,.32,.04,.12,lit(a),g)
 }
}
