import {scenery} from './scenery.js'
import {batch} from './batch.js'
import {artDirection} from './art-direction.js'
import * as T from './three.module.js'
export function exhibits(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.05,80)
 const cube=new T.BoxGeometry(), sphere=new T.IcosahedronGeometry(.5,1)
 const groups=[], anim=[]
 const bg=document.createElement('canvas');bg.width=1024;bg.height=768
 const ctx=bg.getContext('2d'), sky=new T.CanvasTexture(bg);sky.colorSpace=T.SRGBColorSpace
 scene.background=sky
  const key=new T.DirectionalLight(0xffecd2,3.3)
 key.position.set(5,8,4);scene.add(key,new T.HemisphereLight(0xffeaff,0x84609c,1.48))
  const rim=new T.DirectionalLight(0xff7466,3);rim.position.set(-6,3,-5);scene.add(rim)
  const fill=new T.DirectionalLight(0x8fdcff,1.15);fill.position.set(2,-1,5);scene.add(fill)
  const kicker=new T.DirectionalLight(0xffad77,1.25);kicker.position.set(-4,5,2);scene.add(kicker)
 const mats=new Map()
 const glow=c=>new T.MeshBasicMaterial({color:c})
 const lamp=glow(0xffcc72),white=0xfff2d6,ink=0x1b1930,red=0xf95342
 let root
 function add(x,y,z,w,h,d,c,parent=root,g=cube){
  if(!mats.has(c))mats.set(c,c.isMaterial?c:new T.MeshStandardMaterial({color:c}))
  const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 function start(){
  root=new T.Group();groups.push(root);scene.add(root)
 }
 // Residential compound with moving barrier
 start()
 add(0,-1.62,0,5,.28,4.5,ink);add(0,-1.45,0,4.95,.09,4.45,0x609383)
 add(0,-1.39,1.55,4.96,.04,.94,0x383651)
 for(let i=-2;i<=2;i++)add(i,-1.36,1.55,.49,.015,.035,white)
 for(const [x,z,n] of [[-1.16,-.66,6],[.87,-1,8],[1.42,.45,4]]){
  for(let j=0;j<n;j++){
   const y=-1.18+j*.45
   add(x,y,z,1.32,.44,1.13,white)
   add(x,y+.22,z,1.53,.055,1.32,0xf8cb9b)
   for(let i=-1;i<=1;i++){
    add(x+i*.4,y,z+.57,.31,.32,.035,(i+j)%3?0x34314a:lamp)
    add(x-.67,y,z+i*.34,.035,.26,.23,j%3?0x333255:lamp)
   }
   add(x,y-.09,z+.646,1.38,.126,.035,0xad6860)
  }
  add(x,-1.29+n*.45,z,.67,.22,.54,0xb3634c)
 }
 for(const x of [-2.14,-1.65,-1.1,.81,2.13]){
  add(x,-1.1,.77,.07,.65,.07,0x673f34)
  add(x,-.71,.77,.55,.84,.56,0x33816d,root,sphere)
 }
 const arm=new T.Group();arm.position.set(-.43,-1,1.06);root.add(arm)
 add(-.43,-1.18,1.06,.1,.51,.11,ink)
 add(0,0,.48,.053,.053,.98,white,arm)
 for(let i=0;i<4;i++)add(0,0,.23*i,.06,.06,.12,red,arm)
 const car=new T.Group();root.add(car)
 add(0,0,0,.72,.17,.36,red,car);add(.03,.14,0,.4,.15,.32,ink,car)
 for(let i of [-1,1]){
  add(-.37,0,i*.12,.02,.05,.08,lamp,car)
  for(let j of [-1,1])add(i*.23,-.08,j*.17,.15,.15,.09,ink,car,sphere)
 }
 anim.push(t=>{
  let u=guided?2.94*T.MathUtils.smoothstep(local,0,.28)+1.1*T.MathUtils.smoothstep(local,.29,.54)+3.57*T.MathUtils.smoothstep(local,.57,.85):demo<0?t%8:demo?Math.min(8,3+elapsed*1.8):2.94
  car.position.set(1.98-(u<3?u*.56:u<4?1.68:1.68+(u-4)*.63),-1.21,1.57)
  arm.rotation.x=-1.5*T.MathUtils.smoothstep(u,2.7,4)*(1-T.MathUtils.smoothstep(u,6.4,7.6))
 })
 // Product displays rendered on physical surfaces
 const devices=[null]
 for(let i=1;i<5;i++){
  start()
  const device=new T.Group()
  root.add(device);devices.push(device);root=device
  const c=document.createElement('canvas');c.width=i===1?960:480;c.height=i===1?640:920
  const a=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  const screen=new T.MeshBasicMaterial({map:tex})
  const w=i===1?5:2.26,h=i===1?3.35:4.33
  add(0,0,0,w+.14,h+.14,.17,0x695774)
  add(0,0,.1,w+.105,h+.105,.09,ink)
  add(0,0,.151,w,h,.012,screen)
  if(i===1){
   add(0,-1.95,-.1,.46,.56,.3,ink)
   add(0,-2.23,0,1.91,.09,.88,ink)
  }else{
   add(0,2,.18,.56,.089,.023,ink)
   add(-1.23,.68,0,.04,.58,.084,white)
  }
  let prev=-1,lastDemo=-2
  anim.push(t=>{
   if(prev===Math.floor(t*14)&&lastDemo===demo)return
   lastDemo=demo
   prev=Math.floor(t*14)
   const accent=['','#ff966a','#ab9ffc','#fa718d','#6adfcd'][i],cx=c.width/2
   const text=(txt,x,y,s,col='#fff')=>{a.fillStyle=col;a.font='bold '+s+'px Arial';a.fillText(txt,x,y)}
   a.fillStyle='#100e20';a.fillRect(0,0,c.width,c.height)
   text(['','AVINYA    /    HRMS','MINDLOCK','BLACKLAYER','SCANEVENT'][i],35,92,23,accent)
   text(['','Attendance overview','Focus session','Now playing','Event check-in'][i],35,169,48)
   if(i===1){
    for(let j=0;j<12;j++){
     const v=j===11?((demo>0?18:17)*15):80+180*Math.abs(Math.sin(j*23))
     a.fillStyle=j%3?'#625587':accent;a.fillRect(46+j*74,508-v,46,v)
    }
    text(demo>0?'18 PRESENT     /     PUNCH RECORDED':'17 PRESENT     /     20 EMPLOYEES',40,590,24)
   }else if(i===2){
    a.strokeStyle=accent;a.lineWidth=16;a.beginPath();a.arc(cx,445,165,-1.57,3.9+.6*Math.sin(t*.5));a.stroke()
    text(demo===3?'OPEN':demo===2?'0421':'25:00',118,476,88)
    text(demo===3?'Unlocked':demo===1?'Blocked':demo===2?'OTP required':'Ready',120,785,29,accent)
   }else if(i===3){
    if(demo===2){a.fillStyle='#000';a.fillRect(0,0,c.width,c.height)}
    for(let j=0;j<36;j++){
     const size=14+(demo===0?0:1)*Math.abs(Math.cos(j+t*3)*Math.sin(j*.102))*285
     a.fillStyle=accent;a.fillRect(43+j*11,445-size/2,6,size)
    }
    text(demo===0?'Play':demo===2?'Audio only':'Playing',115,780,44)
   }else{
    for(let j=0;j<23;j++)for(let k=0;k<23;k++)if(Math.sin(j*67+k*11)>0){
     a.fillStyle='#fff';a.fillRect(56+j*16,268+k*16,15,15)
    }
    a.fillStyle=accent;a.fillRect(38,452+190*Math.sin(t*2),404,9)
    text(demo===2?'Duplicate pass':demo===1?'Guest admitted':'Ready to scan',92,791,29,accent)
   }
   tex.needsUpdate=true
  })
 }
  const motion=scenery(groups,add,cube,sphere,glow)
  artDirection(groups,add,cube,sphere)
 batch(groups[0],cube);batch(groups[0],sphere);batch(car,cube);batch(arm,cube)
 // Sample actual project vertices for the transition into the lab.
 const dustGeometry=new T.BufferGeometry()
 const coords=new Float32Array(720*3)
 dustGeometry.setAttribute('position',new T.BufferAttribute(coords,3))
 const dust=new T.Points(dustGeometry,new T.PointsMaterial({size:.033,color:0xffbf88,transparent:true,depthWrite:false}))
 dust.frustumCulled=false;scene.add(dust)
 const origins=groups.map(g=>{
  const pts=[],v=new T.Vector3(),m=new T.Matrix4()
  g.updateMatrixWorld(true)
  g.traverse(obj=>{
   if(!obj.isMesh||obj.isSkinnedMesh)return
   const pos=obj.geometry.attributes.position
   for(let j=0;j<(obj.count||1);j++){
    if(obj.isInstancedMesh)obj.getMatrixAt(j,m)
    for(let k=0;k<pos.count;k+=2){
     v.fromBufferAttribute(pos,k)
     if(obj.isInstancedMesh)v.applyMatrix4(m)
     pts.push(v.clone().applyMatrix4(obj.matrixWorld))
    }
   }
  })
  return pts
 })
 const palettes=['#b75d50','#2b6488','#584494','#8e3050','#176669']
 const backgrounds=palettes.map(color=>{
  const c=bg.cloneNode(false),a=c.getContext('2d')
  const gradient=a.createRadialGradient(535,324,0,535,324,600)
  gradient.addColorStop(0,color);gradient.addColorStop(.68,'#211832');gradient.addColorStop(1,'#0c0b14')
  a.fillStyle=gradient;a.fillRect(0,0,c.width,c.height)
  for(let k=0;k<680;k++){
   a.fillStyle='#ffefe450';a.fillRect((k*173)%1024,(k*k*37)%768,1.6,1.6)
  }
  return c
 })
 let demo=-1,elapsed=0,wasXray=false,local=0,guided=false,previous=''
 function update(i,t,aspect,shift,mobile,rotation,step,age,xray,drift,path,auto){
  if(wasXray!==xray){
   for(const material of mats.values())if(material.isMeshStandardMaterial)material.wireframe=xray
   wasXray=xray
  }
  const ease=T.MathUtils.smoothstep
  // Keep both scenes in the frustum at a chapter boundary, in either direction.
  const boundary=Math.min(4,Math.max(1,Math.round(path)))
  const right=ease(path,boundary-.16,boundary+.16)
  const leftIndex=boundary-1
  const key=boundary+'-'+Math.round(right*60)
  if(previous!==key){
   ctx.globalAlpha=1;ctx.drawImage(backgrounds[leftIndex],0,0)
   ctx.globalAlpha=right;ctx.drawImage(backgrounds[boundary],0,0)
   ctx.globalAlpha=1;sky.needsUpdate=true;previous=key
  }
  const model=groups[i]
  groups.forEach((g,j)=>{
   const delta=j-leftIndex-right
   g.visible=Math.abs(delta)<1
   if(!g.visible)return
   local=T.MathUtils.clamp(path-j,0,1)
   guided=auto||j!==i
   const beat=local<.29?0:local<.57?1:2
   demo=guided?[[0,1,1],[0,1,1],[0,1,3],[1,2,1],[0,1,2]][j][beat]:step
   elapsed=age
   anim[j](t)
   // Keep manual selfie capture independent of the scroll position.
   const stage=j===1&&!guided?(demo>0?.27+.48*ease(age,.65,2.3):.235):local
   motion[j](stage,t,devices[j],demo)
   const angle=[.58,.5,.35,.48,.41][j]
   g.rotation.y=angle-(j===0?1.04:.59)*ease(local,0,.87)+Math.sin(t*.58)*.085+delta*1.5+(i===j?rotation:0)
   g.rotation.x=(j<2?.36-.16*ease(local,.1,.85):.035)+delta*.35
   g.rotation.z=delta*.25
   g.position.set(delta*5.5,Math.sin(t)*.064+delta*.5,-Math.abs(delta)*2.2)
   const zoom=Math.sin(Math.PI*ease(local,.02,.88))
   g.scale.setScalar((1+zoom*.075)*(1-.48*Math.abs(delta)))
  })
  dust.visible=drift>0
  if(dust.visible){
   const source=origins[i]
   for(let k=0;k<720;k++){
    const v=source[(k*131)%source.length],a=k*2.4
    coords[3*k]=v.x+drift*3*Math.cos(a)
    coords[3*k+1]=v.y+drift*(3*Math.sin(a)-2)
    coords[3*k+2]=v.z+drift*Math.sin(7*a)
   }
   dustGeometry.attributes.position.needsUpdate=true
   dust.rotation.copy(model.rotation)
   dust.material.opacity=Math.min(1,drift*5)
   model.scale.multiplyScalar(1-drift*.98)
  }
  camera.aspect=aspect;camera.position.z=T.MathUtils.lerp(Math.max(11,15/aspect),mobile?Math.max(23,13.6/aspect):Math.max(13.65,18/aspect),shift)
  camera.setViewOffset(1000,1000,mobile?0:-shift*210,mobile?shift*224:0,1000,1000)
  camera.aspect=aspect;camera.updateProjectionMatrix()
 }
 return {scene,camera,update}
}
