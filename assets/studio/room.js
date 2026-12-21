import {developer} from './people.js'
import {codingDesk} from './coding-desk.js'
import {batch} from './batch.js'
import {skyline} from './skyline.js'
import {exhibits} from './exhibits.js'
import * as T from './three.module.js'

export function studio(host){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false})
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(45,1,.015,60)
 host.append(renderer.domElement)
 scene.background=new T.Color(0x15274a)
 scene.fog=new T.FogExp2(0x183361,.038)
 const cube=new T.BoxGeometry(), ball=new T.SphereGeometry(.5,24,16)
 const materials=new Map()
 function mesh(geo,color,x,y,z,w,h,d,parent=scene){
  if(!materials.has(color))materials.set(color,color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.67}))
  const m=new T.Mesh(geo,materials.get(color))
  m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 const box=(...a)=>mesh(cube,...a), oval=(...a)=>mesh(ball,...a)
 const glow=color=>new T.MeshBasicMaterial({color})
 const dark=0x101728,steel=0x435372, mint=glow(0xffba7b),gold=glow(0xffc272)
 const cyl=(c,x,y,z,r,h)=>mesh(new T.CylinderGeometry(.5,.5,1,32),c,x,y,z,r,h,r)
 function light(color,power,x,y,z){
  const l=new T.PointLight(color,power,9);l.position.set(x,y,z);scene.add(l);return l
 }
 scene.add(new T.HemisphereLight(0x9073bc,0x452958,.88))
 const sunlight=light(0xff7c45,49,.85,3,-1.9)
 light(0xff863b,9,-1.5,1.18,.4)
 light(0xff8265,1.7,0,1,.85)
 function texture(w,h){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  return [canvas.getContext('2d'),new T.MeshBasicMaterial({map})]
 }
 // Paint the city once, keeping the windows in a single draw call.
 const [city,sky]=texture(3072,1536)
 let seed=71
 const random=()=>((seed=seed*16807%2147483647)/2147483647)

 skyline(city,random)
 sky.fog=false
 const panorama=box(sky,.9,.2,-6,25,12.5,.05)
 for(let x of [-4.8,-1.23,4.18,7.25]){
  box(dark,x,2,-2.63,.106,12,.17)
  box(0x8c5362,x+.06,2,-2.63,.015,12,.14)
 }
 for(let y of [-.16,3.47,3.59,3.71,3.83,3.95,4.07,4.19,4.31,4.43,4.55,4.67,4.79]){
  box(0x181125,0,y,-2.6,22,.053,.23).rotation.x=-.27
 }
 box(0x131128,0,-2,-2.63,22,3.62,.3)
 const thread=(points,c,r,parent=scene)=>{
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),32,r,6,false)
  return mesh(geo,c,0,0,0,1,1,1,parent)
 }
 for(let i=0;i<3;i++)thread([[-6,2+i*.18,-4],[0,1.16+i*.17,-4],[6,2.52+i*.09,-4],[10,3.8,-4]],0x261529,.008)
 const flock=[]
 for(let j=0;j<9;j++){
  const g=new T.Group();scene.add(g)
  const wings=[-1,1].map(s=>thread([[0,0,0],[s*.065,.042,0],[s*.145,.038,0]],dark,.011,g))
  flock.push(t=>{
   g.position.set((j*.29+t*.24+4)%10-4,1.89+Math.sin(j*42)*.31+.12*Math.sin(t+j),-5)
   wings.forEach((w,k)=>w.rotation.z=(k?1:-1)*.46*Math.cos(j+5*t))
  })
 }
 const rain=new Float32Array(900)
 for(let i=0;i<rain.length;i+=3){rain[i]=random()*14-6;rain[i+1]=random()*9-1;rain[i+2]=-3-random()*2}
 const drops=new T.BufferGeometry()
 drops.setAttribute('position',new T.BufferAttribute(rain,3))
 const points=new T.Points(drops,new T.PointsMaterial({color:0xbcddff,size:.018,transparent:true,opacity:.6}))
 scene.add(points)
 // Walnut desk and lamp
 box(0x603e39,0,-.12,.2,8,.24,3.65)
 box(0x231a25,0,-.27,.2,8,.08,3.63)
 box(0x162437,.1,.006,.5,3.5,.018,2.25)

 const daytime=new T.Group();scene.add(daytime)
 const coding=codingDesk(scene)
 // Articulated task lamp
 cyl(dark,-2.04,.07,-.51,.61,.12)
 thread([[-2.04,.07,-.51],[-2.36,1.02,-.51],[-1.61,1.77,-.51]],dark,.044)
 for(let x of [-2.36,-1.61])oval(steel,x,x===-2.36?1.02:1.77,-.51,.14,.14,.14)
 const lamp=mesh(new T.CylinderGeometry(.108,.32,.42,40),dark,-1.48,1.58,-.51,1,1,1)
 lamp.rotation.z=.55
 mesh(new T.CylinderGeometry(.315,.315,.02,40),gold,-1.37,1.398,-.51,1,1,1).rotation.z=.55
 for(let i=0;i<3;i++){
  box([steel,0x96483a,0x266866][i],-2.1,.08+i*.135,.85,.86,.13,.64).rotation.y=i*.13
 }
 cyl(0xe2d7ca,-1.51,.24,1.2,.33,.45)
 cyl(0x281719,-1.51,.469,1.2,.29,.01)
 mesh(new T.TorusGeometry(.125,.032,12,32),0xddd5c6,-1.69,.24,1.2,1,1,1)
 cyl(0xddd1b3,1.79,.26,-.54,.51,.5)
 for(let i=0;i<14;i++){
  const a=i*2.4
  oval(0x28816d,1.79+Math.cos(a)*.22,.74+random()*.32,-.54+Math.sin(a)*.22,.16,.86,.13).rotation.z=-Math.cos(a)*.72
 }
 // Laptop display
 box(steel,0,.073,.68,2.19,.1,1.43,daytime)
 box(dark,0,.798,-.033,2.19,1.46,.092,daytime)

 const project=exhibits(), output=new T.WebGLRenderTarget(960,600)
 const screen=new T.MeshBasicMaterial({map:output.texture,fog:false})
 box(screen,0,.8,.017,2.08,1.3,.006,daytime)
 box(mint,0,1.49,.019,.025,.014,.01,daytime)
 box(dark,0,.13,.48,1.99,.018,.75,daytime)
 const keys=new T.InstancedMesh(cube,new T.MeshStandardMaterial({color:0xffffff}),60)
 const key=new T.Object3D()
 for(let j=0;j<60;j++){
  key.position.set((j%12-5.5)*.162,.15,.2+Math.floor(j/12)*.14)
  key.scale.set(.144,.03,.115);key.updateMatrix();keys.setMatrixAt(j,key.matrix)
 }
 daytime.add(keys);box(0x2a364a,0,.126,1.1,.74,.01,.38,daytime)
 // A single animated skeleton is shared by the intro and closing shot.
 const poseDeveloper=developer(scene)
 oval(dark,.87,-.18,2.68,1.75,2.16,.35)
 oval(dark,.71,-1.04,2.14,1.57,.34,1.48)
 // Soft contact shadows and steam share a radial opacity map.
 const [mist,soft]=texture(128,128)
 const fade=mist.createRadialGradient(64,64,0,64,64,64)
 fade.addColorStop(0,'white');fade.addColorStop(1,'transparent')
 mist.fillStyle=fade;mist.fillRect(0,0,128,128)
 const shadow=new T.MeshBasicMaterial({color:0x09071b,map:soft.map,transparent:true,opacity:.82,depthWrite:false})
 for(const [x,z,w,d] of [[-1.55,1.2,.8,.55],[-2.04,-.51,1,.8],[1.78,-.55,1,.73],[0,.67,3,2.2],[-2.13,.85,1.64,1.16]]){
  mesh(new T.PlaneGeometry(),shadow,x,.022,z,w,d,1).rotation.x=-Math.PI/2
 }
 const steam=Array.from({length:8},()=>{
  const puff=new T.Sprite(new T.SpriteMaterial({map:soft.map,transparent:true,depthWrite:false}))
  scene.add(puff);return puff
 })
 const mouse=new T.Vector2(),tilt=new T.Vector2()
 addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse')mouse.set(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5)
 })
 const keyLight=new T.Color(),baseKey=new T.Color(0x596582),litKey=new T.Color(0xffb370)
 function atmosphere(t){
  tilt.lerp(mouse,.07)
  steam.forEach((p,i)=>{
   const age=(i/8+t*.52)%1
   p.position.set(-1.51+.083*Math.sin(5*age+t*2)*age,.46+.63*age,1.2+.031*Math.cos(i+t))
   p.scale.set(.085+age*.19,.22+age*.15,1)
   p.material.opacity=.19*Math.sin(Math.PI*age)
  })
  for(let j=0;j<60;j++){
   const wave=Math.pow(Math.max(0,Math.cos(j*7.7+8*t)),12)
   keys.setColorAt(j,keyLight.copy(baseKey).lerp(litKey,wave))
  }
  keys.instanceColor.needsUpdate=true
 }

 batch(daytime,cube);batch(scene,cube)
 const night=document.querySelector('#night')
 const [stars,evening]=texture(1536,768)
 const nightGradient=stars.createLinearGradient(0,0,0,590)
 nightGradient.addColorStop(0,'#03031d');nightGradient.addColorStop(1,'#3f416e')
 stars.fillStyle=nightGradient;stars.fillRect(0,0,1536,768)
 for(let i=0;i<1300;i++){
  stars.fillStyle=i%7?'#d3cbef70':'#fff'
  stars.fillRect(random()*1536,random()*430,1.3,1.3)
 }
 stars.shadowBlur=42;stars.shadowColor='#aba5ff';stars.fillStyle='#fff4dd'
 stars.beginPath();stars.arc(818,308,39,0,7);stars.fill();stars.shadowBlur=0
 for(let i=0;i<65;i++){
  const x=i*24,y=359+random()*145
  stars.fillStyle='#0c0c29';stars.fillRect(x,y,25,480)
  for(let j=0;j<3;j++)for(let k=y+6;k<680;k+=11){
   stars.fillStyle=random()>.75?'#ffb771':'#434477';stars.fillRect(x+4+j*7,k,3,5)
  }
 }
 evening.fog=false
 const dusk=new T.Color(0xff7c45),blue=new T.Color(0x607aff)
 let width,height,tick=-1,quality
 const lerp=T.MathUtils.lerp
 return function draw(p,t,exit=0,drift=0){
  const surface=exit?night:host
  if(renderer.domElement.parentNode!==surface)surface.append(renderer.domElement)
  if(width!==surface.clientWidth||height!==surface.clientHeight||quality!==host.dataset.quality){
   width=surface.clientWidth;height=surface.clientHeight;quality=host.dataset.quality
   const cap=quality==='high'?2:quality==='low'?.8:width<760?1.25:1.5
   renderer.setPixelRatio(Math.min(devicePixelRatio,cap,Math.sqrt(2600000/(width*height))))
   renderer.setSize(width,height,false);camera.aspect=width/height
  }

  const mobile=width<=760&&height>width,aspect=camera.aspect
  daytime.visible=!exit
  coding(Boolean(exit),t)
  if(exit)p=.54*(1-T.MathUtils.smoothstep(exit,0,.95))
  panorama.material=exit?evening:sky
  sunlight.color.copy(exit?blue:dusk)
  sunlight.intensity=exit?21:49
  const smooth=(a,b)=>T.MathUtils.smoothstep(p,a,b)
  const u=smooth(0,.84), enter=smooth(mobile?.32:.62,mobile?.77:.85), shift=smooth(.84,1)
  const index=exit||p<.82?0:Number(host.dataset.index||0)
  const ratio=lerp(1.6,aspect,enter)
  if(!exit)project.update(index,t,ratio,shift,mobile,Number(host.dataset.rotation||0),p<.82?-1:Number(host.dataset.step||0),t?t-Number(host.dataset.changed||0):5,host.dataset.xray==='1'&&p>.82,drift,exit||p<.82?0:Number(host.dataset.travel||index),!exit&&p>=.82&&host.dataset.guided==='1')
  if(p>=.85){
   renderer.render(project.scene,project.camera)
   return
  }
  const d=mobile?Math.max(5,3.8/aspect):Math.max(5.07,7.95/aspect)
  const end=Math.min(1.04/aspect,.65)/Math.tan(24*Math.PI/180)*.995+.02
  camera.fov=lerp(mobile?52:44,48,u);camera.updateProjectionMatrix()
  const offset=mobile?-.25:Math.min(3,aspect*d*.158)
  const roll=Math.sin(u*Math.PI)
  camera.position.set(lerp(-2.62,0,u)-roll*.64+.065*Math.sin(t*.39)*(1-u),lerp(2.14,.8,u)+.52*roll,lerp(d,end,u))
  atmosphere(t)
  camera.position.x+=tilt.x*.34*(1-u);camera.position.y-=tilt.y*.2*(1-u)
  camera.lookAt(-offset*(1-u),lerp(mobile?.89+d*.21:1.03,.8,u),.02)
  camera.rotateZ(-.042*roll)
  panorama.position.y=mobile?1.34:.2
  panorama.position.x=(mobile?1.92:.9)+.09*Math.sin(t*.075)
  poseDeveloper(t,exit,tilt.x);flock.forEach(f=>f(exit?200:t))
  points.position.y=-(t*.095%2)
  if(exit){renderer.render(scene,camera);return}
  const m=output.texture
  m.repeat.set(Math.max(1,1.6/ratio),Math.max(1,ratio/1.6))
  m.offset.set((1-m.repeat.x)/2,(1-m.repeat.y)/2)
  const next=Math.floor(t*(p>.32?30:12))
  if(next!==tick||p>.3||index!==output.last){
   tick=next;output.last=index
   renderer.setRenderTarget(output);renderer.render(project.scene,project.camera);renderer.setRenderTarget(null)
  }
  renderer.render(scene,camera)
 }
}
