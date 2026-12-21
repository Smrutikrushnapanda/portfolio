import * as T from './three.module.js'

// Render a portrait of the same employee once, without using the visitor's camera.
function portrait(renderer,makeEmployee){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-.22,.22,.22,-.22,.01,5)
 const {body,joints}=makeEmployee(scene)
 if(!body.material.map.image)return
 const h=joints.Head.getWorldPosition(new T.Vector3())
 camera.position.set(h.x,h.y+.02,h.z+1.2)
 scene.background=new T.Color(0x284967)
 scene.add(new T.HemisphereLight(0xfff9ef,0xbedfff,2))
 const key=new T.DirectionalLight(0xffeddf,2.2);key.position.set(2,3,4);scene.add(key)
 const prev=renderer.getRenderTarget(),target=new T.WebGLRenderTarget(320,320)
 target.texture.colorSpace=T.SRGBColorSpace
 const pixels=new Uint8Array(320*320*4)
 try{
  renderer.setRenderTarget(target);renderer.render(scene,camera)
  renderer.readRenderTargetPixels(target,0,0,320,320,pixels)
 }finally{
  renderer.setRenderTarget(prev);target.dispose();body.material.dispose();body.skeleton.dispose()
 }
 const c=document.createElement('canvas');c.width=c.height=320
 const ctx=c.getContext('2d'),img=ctx.createImageData(320,320)
 for(let y=0;y<320;y++)img.data.set(pixels.subarray(y*1280,(y+1)*1280),(319-y)*1280)
 ctx.putImageData(img,0,0);return c
}
export function attendancePanel(parent,makeEmployee){
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=800
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 const panel=new T.Mesh(new T.PlaneGeometry(2.24,2.8),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}))
 parent.add(panel);panel.position.set(-1.02,.04,1.85)
 let photo,last=''
 panel.onBeforeRender=renderer=>{
  if(!photo){photo=portrait(renderer,makeEmployee);if(photo)last=''}
 }
 function box(x,y,w,h,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 function text(s,x,y,size,color='#f2f8ff'){
  ctx.font='600 '+size+'px Arial';ctx.fillStyle=color;ctx.fillText(s,x,y)
 }
 const mint='#7ff3d5'
 return (q,t,step)=>{
  const confirmed=step>0
  const choice=step>0?step-1:-step
  const selected=2-choice
  const method=['selfie','face unlock','fingerprint'][choice]
  const scale=1-T.MathUtils.smoothstep(q,.49,.64)
  panel.visible=scale>.01
  if(!panel.visible)return false
  panel.scale.setScalar(scale)
  const done=confirmed
  const snap=choice===0&&q>=.256&&q<.29&&!confirmed
  const state=[choice,done,snap,!!photo].join()
  if(last===state)return snap
  last=state
  ctx.clearRect(0,0,640,800)
  box(0,0,640,800,46,'#759cb3');box(4,4,632,792,42,'#0c1c30')
  text('AVINYA   /   HRMS',38,63,28,'#92d4ff')
  text(done?'Checked in':'Punch in',36,134,56)
  text(done?'Verified by '+method:'Choose one method',38,188,32,'#bfd2e4')
  ;['Fingerprint','Face unlock','Selfie'].forEach((label,i)=>{
   const y=223+i*88
   box(32,y,576,76,21,i===selected?'#144849':'#1b3048')
   text(label,61,y+51,37,i===selected?mint:'#e4edff')
   ctx.beginPath();ctx.arc(558,y+38,15,0,Math.PI*2);ctx.strokeStyle=i===selected?mint:'#8faac5';ctx.lineWidth=3;ctx.stroke()
   if(i===selected){ctx.beginPath();ctx.arc(558,y+38,8,0,Math.PI*2);ctx.fillStyle=mint;ctx.fill()}
  })
  ctx.save();ctx.beginPath();ctx.roundRect(32,494,240,268,26);ctx.clip()
  if(choice===2){
   box(32,494,240,268,26,'#143f48')
   ctx.lineWidth=6;ctx.strokeStyle=mint;ctx.lineCap='round'
   for(let i=0;i<6;i++){
    ctx.beginPath();ctx.ellipse(152,624,14+13*i,20+13*i,0,2.9,6.35);ctx.stroke()
    ctx.beginPath();ctx.moveTo(166+13*i,628);ctx.quadraticCurveTo(166+13*i,670,144+13*i,680+4*i);ctx.stroke()
   }
  }else if(photo)ctx.drawImage(photo,18,494,268,268)
  if(snap)box(32,494,240,268,26,'#ffffffcc')
  ctx.restore()
  text(done?'Verified':['Take a selfie','Face unlock','Fingerprint'][choice],298,568,39)
  text(done?'Punch recorded':choice===2?'Touch sensor':'Front camera',298,619,34,'#b6cce0')
  box(296,662,282,75,37,mint)
  text(done?'✓ Present':choice?'Verify':'Capture',350,713,37,'#0b2c34')
  texture.needsUpdate=true
  return snap
 }
}
