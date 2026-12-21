import {staff} from './people.js'
import {scanEventScene} from './scanevent-scene.js'
import * as T from './three.module.js'
import {batch} from './batch.js'
export function scenery(groups,add,cube,ball,glow){
 const ink=0x191627,ivory=0xffe2be,ice=glow(0x78ffee),gold=glow(0xffb675)
 const smooth=T.MathUtils.smoothstep
 const part=(g,x,y,z)=>{const child=new T.Group();g.add(child);child.position.set(x,y,z);return child}
 const ring=(p,r,thick,c,x,y,z,arc=Math.PI*2)=>add(x,y,z,1,1,1,c,p,new T.TorusGeometry(r,thick,10,64,arc))
 const dot=(g,x,y,z,r,c)=>add(x,y,z,r,r,r,c,g,ball)
 const updates=[()=>{}]
 // An open floor office, two workstations and mobile attendance
 const office=groups[1],floor=part(office,0,0,0)
 add(0,-1.64,0,5.4,.24,4.4,ink,floor)
 add(0,-1.49,0,5.32,.09,4.32,0xb8d4d8,floor)
 add(0,-.03,-2,5.3,3,.18,0x617693,floor)
 add(2.59,-.04,0,.13,3,4.1,0x7898ae,floor)
 for(let i=-2;i<=2;i++){
  add(i,-.01,-1.89,.92,2.7,.05,0x214164,floor)
  add(i,1.32,-1.84,.85,.05,.06,ice,floor)
 }
 for(const x of [-1.45,.85]){
  add(x,-.66,-.62,1.67,.09,1.04,ivory,floor)
  for(const k of [-.66,.66])add(x+k,-1.04,-.62,.08,.83,.9,0x32445b,floor)
  add(x,-.48,-.9,.1,.36,.09,ink,floor)
  add(x,-.12,-.9,1.02,.64,.08,ink,floor)
  add(x,-.12,-.85,.92,.54,.02,0x22406a,floor)
  for(let j=0;j<4;j++)add(x-.15+j*.03,.045-j*.105,-.83,.4+j*.08,.03,.02,j%2?ice:gold,floor)
  add(x,-.59,-.33,.68,.04,.23,ink,floor)
  add(x,-.94,.29,.64,.15,.62,0x995d49,floor)
  add(x,-1.2,.29,.1,.51,.1,ink,floor)
  add(x,-.62,.58,.64,.7,.11,0x975447,floor)
 }
 for(let j=0;j<3;j++)add(2.49,-.03,j*1.24-1.26,.05,2.62,1.07,0x33607b,floor)
 const employee=staff(office)
 batch(floor,cube)
 updates.push((q,t,device,state)=>{
  employee(q,t,state)
  device.scale.setScalar(.37+.39*smooth(q,.46,.81))
  device.position.set(-.2,.78+.15*smooth(q,.3,.74),-.9+1.89*smooth(q,.46,.81))
  device.rotation.y=-.18
 })
 // App icons orbit a lock with a sliding shackle
 const lock=groups[2],pad=part(lock,-1.1,-.51,1.3),keys=[]
 const hoop=part(pad,0,.43,0)
 ring(hoop,.45,.102,ivory,0,0,0,Math.PI)
 for(const s of [-1,1])add(s*.45,-.21,0,.18,.48,.18,ivory,hoop)
 add(0,-.25,0,1.4,1.05,.44,0x7544bb,pad)
 dot(pad,0,-.15,.238,.27,ink)
 add(0,-.34,.24,.103,.29,.025,ink,pad)
 for(let j=0;j<5;j++){
  const tile=part(lock,0,0,0)
  add(0,0,0,.6,.6,.12,[0xf56b6b,0x4264b9,0xff9847,0x64d3ab,0xae70ed][j],tile)
  if(j%2)ring(tile,.14,.036,ivory,0,0,.084)
  else for(let k=-1;k<=1;k++)add(0,k*.098,.075,.29-.06*Math.abs(k),.036,.025,ivory,tile)
  keys.push(tile)
 }
 updates.push((q,t,d,state)=>{
  const unlocked=state===3||state===0
  hoop.position.y=.43+(unlocked?.28:0)
  hoop.rotation.y=unlocked?.5:0
  pad.rotation.y=-.24;pad.position.x=-1.16+.7*Math.sin(q*Math.PI)
  d.position.x=.38;d.rotation.y=-.28
  keys.forEach((m,j)=>{
   const a=j*1.257+q*2.2+t*.11
   m.position.set(Math.cos(a)*2.21,Math.sin(a)*1.93,Math.sin(a)*.55-.68)
   m.rotation.z=.22*Math.sin(a);m.rotation.y=-.26
  })
 })
 // Headphones and a spatial audio waveform
 const sound=groups[3],phones=part(sound,0,.06,-.18),bars=[]
 ring(phones,1.99,.145,0x34253e,0,0,0,Math.PI)
 ring(phones,1.99,.025,glow(0xfa90ab),0,0,.15,Math.PI)
 for(const s of [-1,1]){
  add(s*1.99,-.42,0,.21,1,.24,ink,phones)
  const ear=part(phones,s*1.9,-.78,.05)
  ear.rotation.z=-s*.24
  add(0,0,0,.8,1.68,1.39,ink,ear,ball)
  add(-s*.31,0,0,.55,1.52,1.28,0x583d55,ear,ball)
  ring(ear,.44,.045,glow(0xff739c),s*.34,0,0).rotation.y=Math.PI/2
 }
 for(let j=0;j<29;j++)bars.push(add((j-14)*.18,-1.93,1.22,.096,.52,.094,glow(j%3?0xff709b:0xffc18f),sound))
 updates.push((q,t,d,state)=>{
  d.scale.setScalar(.78);d.rotation.y=-.3;d.position.z=.56
  phones.rotation.z=.085*Math.sin(t*.9)
  bars.forEach((bar,j)=>bar.scale.y=.1+(state===0?.06:.92)*Math.abs(Math.sin(j*.45+t*3)*Math.cos(j+t)))
 })
 // Focused three-stage 3D guest registration and volunteer scanning story.
 updates.push(scanEventScene(groups[4],add,cube,ball))
 return updates
}
