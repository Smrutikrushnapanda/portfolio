import {attendancePanel} from './attendance-panel.js'
import * as T from './three.module.js'
// CC0 models from https://grab3d.com/models/characters/man-in-t-shirt/
// and https://grab3d.com/models/characters/business-woman/
// Decimated meshes, quantized attributes and embedded textures support offline viewing.
import casual from './shirt-rig.js'
import office from './office-rig.js'
const v=(...a)=>new T.Vector3(...a)
const cache=new Map()
function unpack(str,Type){
 const raw=atob(str),bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 return new Type(bytes.buffer)
}
function skin(data){
 if(cache.has(data))return cache.get(data)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(unpack(data.POSITION,Int16Array),n=>n/17000),3))
 geo.setAttribute('normal',new T.BufferAttribute(unpack(data.NORMAL,Int8Array),3,true))
 geo.setAttribute('uv',new T.BufferAttribute(unpack(data.TEXCOORD_0,Uint16Array),2,true))
 geo.setAttribute('skinIndex',new T.BufferAttribute(unpack(data.JOINTS_0,Uint8Array),4))
 geo.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(unpack(data.WEIGHTS_0,Uint8Array),n=>n/255),4))
 geo.setIndex(new T.BufferAttribute(unpack(data.indices,Uint16Array),1))
 const map=new T.TextureLoader().load('data:image/jpeg;base64,'+data.diffuse)
 map.flipY=false;map.colorSpace=T.SRGBColorSpace
 const shared={geo,map};cache.set(data,shared);return shared
}
function rig(parent,data,scale){
 const {geo,map}=skin(data)
 const mat=new T.MeshStandardMaterial({map,roughness:.83})
 const body=new T.SkinnedMesh(geo,mat),root=new T.Group()
 const joints={},bones=data.joints.map(([name])=>{const b=new T.Bone();joints[name]=b;b.name=name;return b})
 data.joints.forEach(([,index,x,y,z],i)=>{
  const b=bones[i];b.position.set(x,y,z)
  if(index>=0)b.position.sub(v(...data.joints[index].slice(2)))
  ;(bones[index]||body).add(b)
 })
 body.bind(new T.Skeleton(bones));body.normalizeSkinWeights();body.frustumCulled=false
 root.add(body);root.scale.setScalar(scale);parent.add(root)
 // Solve in the actor's local space, independent of the rotating exhibit.
 const orientation=b=>b.isBone?orientation(b.parent).multiply(b.quaternion):new T.Quaternion()
 const jointPosition=b=>b.isBone?b.position.clone().applyQuaternion(orientation(b.parent)).add(jointPosition(b.parent)):v()
 function aim(b,rest,goal){
  b.quaternion.copy(orientation(b.parent)).invert().multiply(new T.Quaternion().setFromUnitVectors(rest.clone().normalize(),goal.clone().normalize()))
 }
 function arm(side,target,handDir,pole){
  const a=joints[side+'Arm'],e=joints[side+'ForeArm'],w=joints[side+'Hand']
  const vec=target.clone().sub(jointPosition(a))
  const first=e.position.length(),second=w.position.length()
  const length=T.MathUtils.clamp(vec.length(),Math.abs(first-second)+.002,first+second-.002)
  const axis=vec.normalize(),offset=(first*first-second*second+length*length)/(2*length)
  const elbow=pole.addScaledVector(axis,-pole.dot(axis)).normalize().multiplyScalar(Math.sqrt(Math.max(0,first*first-offset*offset))).addScaledVector(axis,offset)
  aim(a,e.position,elbow);aim(e,w.position,axis.multiplyScalar(length).sub(elbow));aim(w,w.position,handDir)
 }
 function leg(side,thigh,shin){
  const hip=joints[side+'UpLeg'],knee=joints[side+'Leg'],ankle=joints[side+'Foot']
  aim(hip,knee.position,thigh);aim(knee,ankle.position,shin)
  ankle.quaternion.copy(orientation(knee)).invert()
 }
 return {root,body,joints,arm,leg,jointPosition,orientation}
}
export function developer(scene){
 const actor=rig(scene,casual,3.38),{root,joints:b,leg,arm}=actor
 root.position.set(.69,-3.81,2.22);root.rotation.y=Math.PI+.325
 const cups=new T.Group();b.Head.add(cups)
 const shell=new T.MeshStandardMaterial({color:0x13141e,roughness:.36,metalness:.32})
 const trim=new T.MeshStandardMaterial({color:0x737681,metalness:.52})
 function detail(geo,material,x,y,z){
  const m=new T.Mesh(geo,material);m.position.set(x,y,z);cups.add(m);return m
 }
 detail(new T.TorusGeometry(.113,.010,10,40,Math.PI),shell,0,.095,.06).scale.y=1.12
 for(const [side,s] of [['Left',1],['Right',-1]]){
  leg(side,v(s*.16,-.1,1),v(s*.01,-1,.12))
  for(const [radius,x,depth,material] of [[.068,.093,.038,shell],[.059,.117,.014,trim],[.054,.128,.015,shell]]){
   detail(new T.CylinderGeometry(radius,radius,depth,36),material,s*x,.086,.06).rotation.z=Math.PI/2
  }
  detail(new T.TorusGeometry(.043,.0028,8,40),new T.MeshBasicMaterial({color:0xffb671}),s*.137,.086,.06).rotation.y=Math.PI/2
 }
 // Keep the band on the forearm as the palm flexes over the keys.
 const watch=new T.Group(),axis=b.LeftHand.position.clone().normalize()
 b.LeftForeArm.add(watch)
 watch.position.copy(b.LeftHand.position).addScaledVector(axis,-.036)
 function piece(geometry,material,x,y,z){
  const m=new T.Mesh(geometry,material)
  m.position.set(x,y,z);watch.add(m);return m
 }
 const titanium=new T.MeshStandardMaterial({color:0xd8dbe3,metalness:.45,roughness:.28})
 const amber=new T.MeshBasicMaterial({color:0xffb56e})
 const ice=new T.MeshBasicMaterial({color:0xd8f8ff})
 piece(new T.CylinderGeometry(.040,.041,.025,40),shell,0,0,0).scale.z=.774
 function dial(radius,height,z,material){
  piece(new T.CylinderGeometry(radius,radius,height,48),material,0,0,z).rotation.x=Math.PI/2
 }
 dial(.024,.009,.036,titanium)
 dial(.0215,.002,.041,new T.MeshBasicMaterial({color:0x080f1a}))
 piece(new T.TorusGeometry(.018,.0016,8,40,5.4),amber,0,0,.0425)
 piece(new T.CylinderGeometry(.004,.004,.005,16),titanium,.024,0,.036).rotation.z=Math.PI/2
 for(const [angle,length] of [[1.04,.011],[-.95,.015]]){
  piece(new T.BoxGeometry(.0027,length,.001),ice,-Math.sin(angle)*length/2,Math.cos(angle)*length/2,.043).rotation.z=angle
 }
 const glow=new T.PointLight(0xa7cfff,2.6,4);glow.position.set(-.6,1.46,2.95);scene.add(glow)
 return (time,exit,mouse)=>{
  b.Spine02.rotation.x=.155+.013*Math.sin(time*1.65)
  b.Head.rotation.set(.115+.028*Math.sin(time*1.8),-.07+.06*Math.sin(time*.91)+mouse*.085,.025)
  for(const [side,s] of [['Left',1],['Right',-1]]){
   const stroke=Math.sin(time*10+s*1.25+.55*Math.sin(time*4+s))
   const pt=v(.064+s*.137+.009*Math.sin(time*2+s),1.219+.002*stroke,.37+.031*s+.009*Math.sin(time*3+s))
   arm(side,pt,v(-s*.16,-.14+.085*stroke,1),v(s*.77,-.94,-.33))
   const hand=b[side+'Hand']
   const palm=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(v(0,s,0),v(0,0,-1),v(-s,0,0)))
   palm.multiply(new T.Quaternion().setFromAxisAngle(v(0,0,1),-s*.26))
   palm.premultiply(new T.Quaternion().setFromAxisAngle(v(1,0,0),.203+.036*stroke))
   palm.premultiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),-.115-s*.235+.025*Math.sin(time*2+s)))
   // Spread the palm's rotation along the forearm to avoid pinching the wrist.
   const fore=hand.parent,along=hand.position.clone().normalize()
   const delta=actor.orientation(fore).invert().multiply(palm)
   const twist=along.clone().multiplyScalar(along.dot(v(delta.x,delta.y,delta.z)))
   const roll=new T.Quaternion(twist.x,twist.y,twist.z,delta.w).normalize()
   fore.quaternion.multiply(new T.Quaternion().slerp(roll,.68))
   if(side==='Left'){
    const up=v(0,1,0).applyQuaternion(actor.orientation(b.LeftForeArm).invert())
    const across=v().crossVectors(axis,up).normalize()
    const normal=v().crossVectors(across,axis)
    watch.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(across,axis,normal))
    watch.position.copy(b.LeftHand.position).addScaledVector(axis,-.036).addScaledVector(across,-.004).addScaledVector(normal,.010)
   }
   hand.quaternion.copy(actor.orientation(hand.parent)).invert().multiply(palm)
  }
 }
}
function grounding(root){
 const c=document.createElement('canvas')
 c.width=128;c.height=128
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#130e2299');g.addColorStop(1,'#130e2200')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const m=new T.Mesh(new T.PlaneGeometry(.88,.56),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
 m.rotation.x=-Math.PI/2;m.position.y=.009;root.add(m)
 return m
}
export function staff(parent){
 const {root,arm,leg,joints:b,jointPosition}=rig(parent,office,1.28)
 const shade=grounding(root)
 const phone=new T.Group()
 root.add(phone)
 function part(geo,color,x,y,z,lit=false){
  const mat=lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,metalness:.28})
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);phone.add(m);return m
 }
 part(new T.BoxGeometry(.091,.18,.014),0x202939,0,0,0)
 part(new T.BoxGeometry(.083,.168,.003),0x99eaff,0,0,-.008,true)
 for(const y of [.049,.071])part(new T.CircleGeometry(.009,16),0x060a16,-.028,y,.008)
 const flash=part(new T.CircleGeometry(.005,16),0xfffbea,-.007,.07,.009,true)
 const panel=attendancePanel(parent,scene=>rig(scene,office,1))
 return (q,t,state)=>{
  const ease=T.MathUtils.smoothstep
  const path=ease(q,0,.19),stride=path*Math.PI*4
  const walk=Math.sin(Math.PI*path)
  const reach=(state===3||state===-2?.60:1)*ease(q,.09,.215)*(1-ease(q,.51,.68))
  root.position.set(-.35+1.74*path,-1.445+.022*walk*Math.abs(Math.sin(stride)),1.29)
  shade.position.y=(-1.44-root.position.y)/1.28
  root.rotation.y=1.54-2.03*ease(q,.10,.23)
  b.Head.rotation.set(.08+.038*reach,-.22*reach,.02*reach)
  b.Spine02.rotation.x=.025+.012*Math.sin(t*1.7)
  for(const [name,s] of [['Left',1],['Right',-1]]){
   const swing=Math.sin(stride)*s*walk,bend=Math.max(0,Math.cos(stride)*s)*walk
   leg(name,v(.052*s,-1,.43*swing+.35*bend),v(.045*s,-1,.42*swing-.52*bend))
   const k=s===-1?reach:0
   arm(name,v(s*.206,.89+k*.49,.015-swing*.135+k*.425),v(-.04*s+.15*k,-1+1.95*k,.25),v(.36*s,-1,-.35))
  }
  phone.position.copy(jointPosition(b.RightHand)).add(v(.034,.087,.043))
  phone.rotation.set(-.08,-.36,.04)
  flash.visible=panel(q,t,state)
 }
}
export function volunteer(parent){
 const {root,body,arm,leg,joints:b,jointPosition}=rig(parent,casual,1.87)
 // Tint the fabric but preserve skin, hair and denim.
 const geometry=body.geometry.clone(),pos=geometry.attributes.position
 const colors=[]
 for(let k=0;k<pos.count;k++){
  const x=Math.abs(pos.getX(k)),y=pos.getY(k)
  const shirt=y>.946&&y<1.455&&x<.32&&(x<.211||y>1.228)&&!(x<.105&&y>1.393)
  colors.push(...(shirt?[.06,.83,.99]:[1,1,1]))
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 body.geometry=geometry;body.material.vertexColors=true
 grounding(root)
 const scanner=new T.Group();root.add(scanner)
 for(const [side,s] of [['Left',1],['Right',-1]])leg(side,v(.13*s,-1,.08*s),v(.07*s,-1,-.03*s))
 const cord=new T.MeshStandardMaterial({color:0x101e30})
 for(const s of [-1,1]){
  const line=new T.Mesh(new T.CylinderGeometry(.0065,.0065,.251,8),cord)
  line.position.set(s*.053,1.293,.121);line.rotation.z=-s*.41;line.rotation.x=-.14
  root.add(line)
 }
 const card=new T.Mesh(new T.BoxGeometry(.094,.126,.009),new T.MeshStandardMaterial({color:0xfaf4da}))
 card.position.set(0,1.117,.135);root.add(card)
 const stripe=new T.Mesh(new T.BoxGeometry(.093,.029,.005),cord)
 stripe.position.set(0,1.15,.142);root.add(stripe)
 function move(scan,t){
  root.position.set(2.17-.09*scan,-2.075,.14);root.rotation.y=-.62-.22*scan
  b.Spine02.rotation.x=.025+.09*scan+.01*Math.sin(t)
  b.Head.rotation.set(.14+.1*scan,-.22,.03)
  arm('Right',v(-.155,1.11+.09*scan,.238+.143*scan),v(.13,.36,.91),v(-.5,-1,-.5))
  arm('Left',v(.231,.91,.008+.023*Math.sin(t)),v(-.06,-1,.1),v(.6,-.42,-1))
  scanner.position.copy(jointPosition(b.RightHand)).add(v(.007,.065,.084))
  scanner.rotation.set(-.28+.12*scan,-.1,-.035)
 }
 return {scanner,move}
}
