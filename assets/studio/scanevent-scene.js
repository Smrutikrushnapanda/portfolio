import {volunteer} from './people.js'
import * as T from './three.module.js'

// Three clear physical story beats: registration -> QR pass -> volunteer scan.
export function scanEventScene(group,add,cube,ball){
 const navy=0x14243b,teal=0x46e5c5,white=0xf4fafb,steel=0x60778b
 const glow=new T.MeshBasicMaterial({color:teal})
 const plane=(parent,x,y,z,w,h,draw)=>{
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=640
  const c=canvas.getContext('2d');draw(c)
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,side:T.DoubleSide}))
  mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 const text=(c,s,x,y,size=27,color='#14243b')=>{c.fillStyle=color;c.font='600 '+size+'px Arial';c.fillText(s,x,y)}
 const panel=(parent,x,y,z,w,h)=>add(x,y,z,w,h,.13,navy,parent)
 const floor=add(0,-2.17,0,6.6,.18,4.6,0x233e4a,group)
 add(0,-2.065,2.25,6.35,.035,.04,glow,group)
 for(let k=0;k<5;k++)add(-2.3+k*1.16,-2.055,1.48,.42,.015,.035,white,group)
 // Registration kiosk on the left.
 const registration=new T.Group();group.add(registration);registration.position.set(-1.75,.02,0)
 panel(registration,0,0,0,2.36,3.12)
 plane(registration,0,0,.075,2.2,2.95,c=>{
  c.fillStyle='#f6fafb';c.fillRect(0,0,512,640)
  c.fillStyle='#0f756c';c.fillRect(0,0,512,104)
  text(c,'SCANEVENT',28,46,27,'#ffffff');text(c,'Guest registration',28,83,22,'#c9fff2')
  text(c,'REGISTER FOR EVENT',32,153,28)
  ;['Full name','Mobile number','Email address'].forEach((s,i)=>{
   const y=195+i*104;text(c,s,35,y,20,'#506476')
   c.strokeStyle='#b8cbd2';c.lineWidth=3;c.strokeRect(33,y+14,446,58)
   text(c,['Aarav Sharma','98765 43210','aarav@example.com'][i],49,y+54,23,'#253e51')
  })
  c.fillStyle='#078b7a';c.fillRect(32,532,448,68)
  text(c,'GENERATE MY QR PASS',83,574,27,'#ffffff')
 })
 add(0,-1.68,.14,1.16,.15,.75,steel,registration)
 add(0,-1.86,.14,.16,.45,.16,steel,registration)
 // QR pass, generated after the form is submitted.
 const pass=new T.Group();group.add(pass);pass.position.set(.06,.15,1.05)
 panel(pass,0,0,0,1.9,2.75)
 plane(pass,0,0,.075,1.8,2.64,c=>{
  c.fillStyle='#ffffff';c.fillRect(0,0,512,640)
  c.fillStyle='#0d766c';c.fillRect(0,0,512,110)
  text(c,'YOUR EVENT PASS',48,68,31,'#ffffff')
  text(c,'Aarav Sharma',48,159,30)
  text(c,'GUEST  /  A17',48,195,19,'#557181')
  // Illustrative QR pattern, not an encoded/scannable credential.
  c.fillStyle='#ffffff';c.fillRect(82,220,348,344)
  const square=(x,y,n,col='#122534')=>{c.fillStyle=col;c.fillRect(x,y,n,n)}
  const finder=(x,y)=>{square(x,y,91);square(x+14,y+14,63,'#fff');square(x+27,y+27,37)}
  finder(106,244);finder(314,244);finder(106,450)
  for(let x=0;x<21;x++)for(let y=0;y<21;y++){
   if((x<7&&y<7)||(x>13&&y<7)||(x<7&&y>13))continue
   if(((x*31+y*17+x*y*7+13)%11+11)%11<5)square(106+x*14.3,244+y*14.3,13)
  }
  text(c,'SHOW TO A VOLUNTEER',91,603,24,'#087f71')
 })
 // Volunteer holding a real handheld scanner on the right.
 const {scanner,move}=volunteer(group)
 add(0,0,0,.155,.237,.027,navy,scanner)
 add(0,.015,.017,.138,.175,.009,glow,scanner)
 add(0,.09,-.016,.049,.033,.012,steel,scanner)
 const beam=add(0,0,0,1,.015,.015,glow,group)
 const red=new T.MeshBasicMaterial({color:0xff766c})
 const laser=add(0,0,.098,1.13,.032,.009,glow,pass)
 const origin=new T.Vector3(),target=new T.Vector3(),direction=new T.Vector3(),axis=new T.Vector3(1,0,0)
 const indicator=add(0,.106,.024,.1,.012,.01,glow,scanner)
 return (q,t,device,step)=>{
  const smooth=T.MathUtils.smoothstep
  const generate=smooth(q,.2,.48),scan=smooth(q,.55,.84)
  registration.position.y=.02+.12*(1-generate)
  registration.scale.setScalar(1-.17*scan)
  pass.position.set(.06+.27*scan,.15+.11*Math.sin(t*1.5),1.05+.17*generate)
  pass.scale.setScalar(.18+.82*generate)
  pass.rotation.y=-.16+.17*Math.sin(t*.55)
  move(scan,t)
  laser.visible=beam.visible=scan>.12
  laser.position.y=-.41+.39*Math.sin(t*3)
  if(beam.visible){
   group.worldToLocal(scanner.localToWorld(origin.set(0,.095,.023)))
   pass.localToWorld(target.set(0,-.41+.39*Math.sin(t*3),.099))
   group.worldToLocal(target)
   beam.position.lerpVectors(origin,target,.5)
   direction.subVectors(target,origin)
   beam.scale.x=direction.length()
   beam.quaternion.setFromUnitVectors(axis,direction.normalize())
  }
  indicator.material=step===2?glow:red


  device.visible=false
 }
}