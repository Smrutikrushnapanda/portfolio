import * as T from './three.module.js'

// A separate notebook prevents the project texture from appearing in the closing shot.
export function codingDesk(scene){
 const mac=new T.Group()
 scene.add(mac)
 const alloy=new T.MeshStandardMaterial({color:0xd3d7e2,metalness:.34,roughness:.32})
 const black=new T.MeshStandardMaterial({color:0x080a11,roughness:.5})
 function panel(w,h,depth,r,x,y,z,material,flat=false){
  const s=new T.Shape()
  const a=w/2,b=h/2
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r)
  s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b)
  s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
  const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:5})
  geo.translate(0,0,-depth/2)
  const m=new T.Mesh(geo,material)
  m.position.set(x,y,z)
  if(flat)m.rotation.x=-Math.PI/2
  mac.add(m);return m
 }
 panel(2.33,1.5,.079,.09,0,.066,.68,alloy,true)
 panel(2.33,1.52,.047,.085,0,.837,-.022,alloy)
 panel(2.307,1.493,.012,.075,0,.837,.006,black)
 panel(2,.718,.007,.04,0,.109,.484,black,true)
 panel(.948,.504,.005,.034,0,.107,1.135,new T.MeshStandardMaterial({color:0x939aa7}),true)
 panel(.934,.49,.003,.032,0,.111,1.135,alloy,true)
 const keys=new T.InstancedMesh(new T.BoxGeometry(.132,.014,.107),new T.MeshStandardMaterial({color:0x171821}),66)
 let n=0
 for(let row=0;row<5;row++)for(let col=0;col<13;col++){
  if(row===4&&col>3&&col<9)continue
  keys.setMatrixAt(n++,new T.Matrix4().makeTranslation((col-6)*.151,.121,.212+row*.134))
 }
 keys.count=n;mac.add(keys)
 panel(.725,.107,.014,.012,0,.121,.748,black,true)
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640
 const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const display=new T.Mesh(new T.PlaneGeometry(2.222,1.389),new T.MeshBasicMaterial({map,fog:false}))
 display.position.set(0,.85,.014);mac.add(display)
 panel(.35,.049,.006,.018,0,1.525,.021,black)
 const mark=document.createElement('canvas');mark.width=512;mark.height=60
 const pen=mark.getContext('2d');pen.fillStyle='#dadde4';pen.textAlign='center'
 pen.font='500 51px Arial';pen.fillText('MacBook Pro',256,49)
 const label=new T.Mesh(new T.PlaneGeometry(.46,.054),new T.MeshBasicMaterial({map:new T.CanvasTexture(mark),transparent:true}))
 label.position.set(0,.121,.017);mac.add(label)
 const light=new T.PointLight(0x97c5ff,1.4,2.65);light.position.set(0,.82,.47);mac.add(light)
 const code=[
  'from ollama import generate',
  '',
  'def ask_ai(question):',
  '    reply = generate(',
  '        model="llama3.2",',
  '        prompt=question',
  '    )',
  '    return reply.response',
  'print(ask_ai("What is RAG?"))'
 ]
 const source=code.join('\n')
 const token=/("[^"]*"|\b(?:def|import|from|return)\b|\b\d+\b|[A-Za-z_]+(?=\())/g
 let start=-1,last=''
 return (active,t)=>{
  mac.visible=active
  if(!active){start=-1;return}
  if(start<0)start=t
  const count=t===0?source.length:Math.min(source.length,66+Math.floor(((t-start)%15)*13))
  const blink=Math.floor(t*2)%2
  const stamp=count+'-'+blink
  if(stamp===last)return
  last=stamp
  c.fillStyle='#0a1022';c.fillRect(0,0,1024,640)
  c.fillStyle='#202942';c.fillRect(0,0,1024,63)
  ;['#ff635d','#ffc44d','#36d67a'].forEach((color,j)=>{
   c.fillStyle=color;c.beginPath();c.arc(37+j*34,32,11,0,7);c.fill()
  })
  c.font='bold 26px monospace';c.fillStyle='#dce7ff';c.fillText('ai_assistant.py',182,42)
  const lines=source.slice(0,count).split('\n')
  c.font='bold 42px monospace'
  lines.forEach((line,i)=>{
   const y=119+i*59
   if(i===lines.length-1){c.fillStyle='#1b2740';c.fillRect(0,y-44,1024,56)}
   c.fillStyle='#7789aa';c.fillText(String(i+1),23,y)
   let x=87
   line.split(token).forEach((part,k)=>{
    c.fillStyle=k%2===0?'#d5e6ff':part.startsWith('"')?'#abf6ae':/^\d/.test(part)?'#ffc583':/^(def|import|from|return)$/.test(part)?'#ff92ca':'#67dfff'
    c.fillText(part,x,y);x+=c.measureText(part).width
   })
   if(i===lines.length-1&&!blink){c.fillStyle='#fff';c.fillRect(x+3,y-35,5,42)}
  })
  map.needsUpdate=true
 }
}
