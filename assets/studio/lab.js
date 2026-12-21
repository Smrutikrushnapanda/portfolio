const modes=[
 {name:'Retrieval',title:'Find the right policy',buttons:['Visitor access','Lost pass'],steps:['Question','Retrieve','Answer'],results:[
 ['How long does a pass last?','Matched visitor policy §2','A demo pass expires after 30 minutes.'],
 ['Can I replace a lost pass?','No matching policy','No source found. Ask the building manager.']]},
 {name:'Agent tools',title:'Route a visitor request',buttons:['Check access','Notify resident'],steps:['Intent','Tool','Result'],results:[
 ['Verify pass A17','lookupPass("A17")','Pass A17 is valid for Gate 2.'],
 ['Request approval','queueApproval("B-204")','Simulated request queued for flat B-204.']]},
 {name:'Database',title:'Trace a schema change',buttons:['Add a key','Remove a field'],steps:['Schema','Difference','Impact'],results:[
 ['Compare visitor_log v1 and v2','+ resident_id → residents.id','A visit can now link to its approving resident.'],
 ['Inspect visitor_log v3','− approved_at','The approval time report depends on this field. Update the report before removal.']]}
]
export function lab(){
 const el=document.querySelector('#sim'),canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d')
 const tabs=el.querySelector('.tabs'),controls=el.querySelector('.samples'),steps=el.querySelector('ol')
 let current=0,choice=0,start=0,visible=false,raf=0
 const paused=()=>!document.body.classList.contains('live')
 const nodes=Array.from({length:480},(_,i)=>{
  const y=1-2*(i+.5)/480,r=Math.sqrt(1-y*y),a=i*2.39996
  return [r*Math.cos(a),y,r*Math.sin(a)]
 })
 function paint(time){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const scale=Math.min(devicePixelRatio,1.5)
  if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  }
  ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h)
  const t=paused()?1:time*.00036
  const mix=(!visible||paused())?1:Math.max(0,Math.min(1,(innerHeight-canvas.getBoundingClientRect().top)/h))
  const points=nodes.map(([x,y,z],i)=>{
   const a=t+y*.46,dx=x*Math.cos(a)-z*Math.sin(a),dz=z*Math.cos(a)+x*Math.sin(a)
   const depth=3/(3+dz),size=Math.min(w,h)*.39*depth
   let px=dx*size,py=y*size
   if(current===1){px=dx*size;py=(i%3-1)*h*.25+y*size*.26}
   if(current===2){px=((i%3)-1)*w*.29+dx*size*.29;py=y*size*.78}
   return [w/2+px*mix+(1-mix)*Math.sin(i*21)*w*.55,h/2+py*mix-(1-mix)*h*.6,depth]
  })
  ctx.lineWidth=.6
  const rgb=['255,161,105','177,153,255','101,230,208'][current]
  points.forEach(([x,y,d],i)=>{
   ctx.fillStyle='rgba('+rgb+','+Math.min(1,d*.63)+')'
   ctx.beginPath();ctx.arc(x,y,d*(1.25+.55*Math.sin(i+t*7)),0,7);ctx.fill()
   const [a,b]=points[(i+21)%points.length]
   if(Math.hypot(a-x,b-y)<90){
    ctx.strokeStyle='rgba('+rgb+',.26)';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
   }
  })
 }
 function frame(time){
  if(!visible){raf=0;return}
  if(paused()){paint(0);raf=0;return}
  if(time-start>42){paint(time);start=time}
  raf=requestAnimationFrame(frame)
 }
 function resume(){if(visible&&!raf)raf=requestAnimationFrame(frame)}
 new MutationObserver(resume).observe(document.body,{attributes:true,attributeFilter:['class']})
 addEventListener('resize',resume)
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(visible&&!raf)raf=requestAnimationFrame(frame)
 }).observe(canvas)
 function run(j){
  choice=j
  const m=modes[current]
  Array.from(controls.children).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)))
  steps.innerHTML=m.steps.map((label,i)=>'<li style="--i:'+i+'"><b>'+label+'</b>'+m.results[choice][i]+'</li>').join('')
 }
 function select(i){
  current=i;resume()
  Array.from(tabs.children).forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
  el.querySelector('h3').textContent=modes[i].title
  controls.replaceChildren()
  modes[i].buttons.forEach((label,k)=>{
   const b=document.createElement('button');b.textContent=label;b.onclick=()=>run(k);controls.append(b)
  })
  run(0)
 }
 modes.forEach((m,i)=>{
  const b=document.createElement('button');b.textContent=m.name;b.onclick=()=>select(i);tabs.append(b)
 })
 select(0)
 requestAnimationFrame(()=>paint(0))
}
