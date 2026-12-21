import {lab} from './lab.js'
try{lab();document.body.classList.add('lab-ready')}catch(error){console.warn('Lab unavailable',error)}
import {mountDemo,chime} from './demo.js'
const projects=[
 ['SocietyOS','Residential management','A guard logs a visitor at the gate. The resident can review the request on their phone, and the guard sees the decision without calling the flat.','Gate request|Resident approval|Entry log','Next.js · NestJS · PostgreSQL · WebSocket'],
  ['Avinya HRMS','Workforce intelligence','Employees clock in with a fingerprint, face unlock or a selfie. Avinya connects attendance, shifts, leave, overtime and payroll across mobile, web and desktop.','Identity verification|Live attendance|Payroll & HR','React Native · Next.js · NestJS · PostgreSQL · Electron'],
 ['MindLock','Android productivity','A user schedules app restrictions and chooses a trusted person who can approve a temporary override. Native Android code handles enforcement on the device.','Block rule|OTP approval|Timed access','React Native · Kotlin · NestJS'],
 ['BlackLayer','Android media utility','A black overlay keeps controls within reach while audio plays. The app brings together Android media controls, a floating lock and a visualizer.','Audio session|Overlay|Media controls','React Native · Android · Firebase'],
  ['ScanEvent','Event registration & QR scanning','A guest fills out a registration form and receives a personal QR code. At the event, a volunteer opens the scanner app and scans that code to verify the guest.','Register guest|Generate QR code|Volunteer scans','Next.js · React Native · NestJS · PostgreSQL']
]
const $=s=>document.querySelector(s)
const list=$('#list'),project=$('#project'), work=$('#work')
const architecture=[
 [['Guard app','Submit the gate request'],['NestJS API','Check society membership and save the visit'],['WebSocket','Return the resident decision to the gate']],
  [['Mobile check-in','Use a fingerprint, face unlock or a selfie to check in'],['NestJS attendance','Apply shifts, breaks, overtime and corrections'],['HR dashboard','Review live attendance, timesheets and payroll']],
 [['React Native','Choose restricted apps and a schedule'],['Kotlin','Enforce restrictions on the device'],['NestJS API','Verify a trusted override and log access']],
 [['Android','Read the current media session'],['Overlay','Draw a black layer over the player'],['Media controls','Send play or pause to the active session']],
  [['Registration form','Guest submits their details'],['QR pass','Generate a unique guest QR code'],['Volunteer app','Scan the code and verify the registration']]
]
// Each chapter has three scroll beats, followed by a camera move to the next scene.
const chapters=[
 ['#ffc092',['A visitor arrives','At the gate, a guard sends the visitor’s request to the right flat.'],['The resident approves','The resident confirms the visit on their phone. The guard sees the decision immediately.'],['The gate opens','The barrier lifts and the car drives through. The visit becomes an entry in the society log.']],
  ['#94dbff',['Choose how to clock in','Choose fingerprint, face unlock or a selfie. Here the employee takes a selfie to clock in.'],['Track the workday','Punches, breaks, office timing and overtime feed the attendance and timesheet workflow.'],['Operate the workforce','HR reviews live attendance, leave, salary structures and payroll from the admin dashboard.']],
 ['#cbb2ff',['Choose a distraction','A user selects social apps and starts a focused work session.'],['Lock the apps','The Android service enforces the restriction while the timer runs.'],['Allow a short break','A trusted person shares a one-time code. After verification, the user gets temporary access.']],
 ['#ff94b5',['Start listening','A track starts playing. The visualizer follows the beat in this silent preview.'],['Cover the display','A black overlay covers the player while the audio session stays active.'],['Stay in control','Media controls remain accessible. Try the demo to hear a sample track.']],
  ['#84f5d8',['Fill the registration form','The guest enters their name, mobile number and email in the event registration form.'],['Receive a QR pass','The form generates a personal QR code that the guest can show at the venue.'],['Volunteer scans the QR','A volunteer points the scanner app at the pass and verifies the registration.']]
]
const home=$('#home'),stage=$('.stage'),worldEl=$('#world')
const liveMode=()=>document.body.classList.contains('live')
const extent=()=>stage.offsetHeight
const span=()=>Math.max(1,(home.offsetHeight-2*extent())/chapters.length)
const chapterTop=i=>extent()+i*span()
let current=-1,beat=-1,mode=0
function chapterLayout(on){
 if(on&&work.parentNode!==home)home.append(work)
 if(!on&&work.parentNode===home)home.after(work)
 document.body.classList.toggle('live',on)
}
function jump(i){
 if(liveMode())scrollTo(0,Math.round(chapterTop(i)+span()*.04))
 else {show(i);work.scrollIntoView()}
}
function story(i,part){
 const c=chapters[i]
 work.style.setProperty('--tint',c[0])
 const txt=c[part+1]
 $('#explain').innerHTML='<div class="strips" aria-hidden="true"><b></b><b></b><b></b></div><h4>'+txt[0]+'</h4><p>'+txt[1]+'</p>'
 $('#explain').setAttribute('aria-label','Step '+(part+1)+' of 3')
}
function setMode(j){
 mode=j
 const guided=liveMode()&&j===0
 $('#explain').hidden=!guided
 $('.trace').hidden=j!==2
 $('#product').hidden=guided||j===2
 document.querySelectorAll('.tools button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)))
 worldEl.dataset.xray=j===2?'1':'0'
 work.classList.toggle('manual',j!==0)
 dirty=true
}
function tour(position){
 const pos=Math.max(0,Math.min(4.99999,position))
 const i=Math.floor(pos),frac=pos-i
 const part=frac<.29?0:frac<.57?1:2
 if(current!==i)show(i)
 if(beat!==part){
  beat=part;story(i,part)
  if(mode!==0)setMode(0)
 }
 const progress=Math.min(1,frac/.86)
 for(let j=0;j<5;j++)list.children[j].style.setProperty('--fill',Math.max(0,Math.min(1,pos-j))*100+'%')
 const bars=$('#explain .strips').children
 for(let j=0;j<3;j++)bars[j].style.setProperty('--fill',Math.min(1,Math.max(0,progress*3-j))*100+'%')
 work.dataset.chapter=i;work.dataset.beat=part
  worldEl.dataset.travel=pos
  worldEl.dataset.guided=mode===0?'1':'0'
  const journeyFill=$('#journey-fill'),journeyCount=$('#journey-count')
  if(journeyFill)journeyFill.style.height=(Math.max(0,Math.min(1,pos/5))*100).toFixed(2)+'%'
  if(journeyCount)journeyCount.textContent=String(i+1).padStart(2,'0')+' / 05'
 const end=i<4?Math.max(0,(frac-.84)/.16):0
 const start=i>0?Math.max(0,1-frac/.09):0
 project.style.setProperty('--wipe',1-.9*Math.max(start,end))
 project.style.setProperty('--lift',((start-end)*24)+'px')
}
let dirty=true
function show(i){
 current=i;beat=-1

 work.style.setProperty('--poster','url("'+new URL('assets/studio/project-'+i+'.jpg',document.baseURI).href+'")')
 $('#world').dataset.index=i
 $('#world').dataset.rotation=0
 dirty=true
 const [name,category,description,steps,tech]=projects[i]
 for(const [j,b] of [...list.children].entries()) b.setAttribute('aria-pressed',String(i===j))
 project.innerHTML='<small>'+category+'</small><h3>'+name+'</h3><p>'+description+'</p><div class="flow"><b>'+steps.split('|').join('</b><span>→</span><b>')+'</b></div><code>'+tech+'</code>'+(i===3?'<a class="pill" href="https://blacklayer-app.vercel.app/">Visit BlackLayer ↗</a>':'')
 project.insertAdjacentHTML('beforeend','<form id="demo"><output></output><input hidden aria-label="Demo OTP" inputmode="numeric" maxlength="4" placeholder="OTP"><button class="pill solid"></button></form>')
 const world=$('#world')
 world.dataset.xray='0'
 const title=project.querySelector('h3')
 const product=document.createElement('div')
 while(title.nextSibling)product.append(title.nextSibling)
 product.id='product'
 title.insertAdjacentHTML('afterend','<div id="explain" hidden></div><div class="tools"><button class="story-tab">Story</button><button>Try demo</button><button>Engineering X-ray</button></div><ol class="trace" hidden></ol>')
 project.querySelector('small').textContent='0'+(i+1)+' / 05   ·   '+category
 const trace=project.querySelector('.trace')
 trace.innerHTML=architecture[i].map(([name,action],j)=>'<li style="--i:'+j+'"><b>'+name+'</b>'+action+'</li>').join('')
 project.append(product)
 project.querySelectorAll('.tools button').forEach((b,j)=>b.onclick=()=>setMode(j))
 story(i,0);setMode(liveMode()?0:1)
 mountDemo(i,world,()=>dirty=true)
}
projects.forEach(([name],i)=>{
 const button=document.createElement('button')
 button.innerHTML='<code>0'+(i+1)+'</code>'+name
 button.onclick=()=>{jump(i);history.replaceState(null,'','#work-'+name.toLowerCase())}
 list.append(button)
})
project.setAttribute('aria-live','polite')
function route(){
 const i=projects.findIndex(([n])=>location.hash==='#work-'+n.toLowerCase())
 if(i>=0)jump(i)
}
show(0);document.body.classList.add('enhanced');route();addEventListener('hashchange',route)
// The later chapters continue the same visual language without hijacking scrolling.
const revealTargets=document.querySelectorAll('#lab .section-lead,#lab .pair article,#about .section-lead,#about .pair>div,#contact .closing')
const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.isIntersecting){
      entry.target.classList.add('in-view')
      observer.unobserve(entry.target)
    }
  }
},{rootMargin:'0px 0px -8% 0px',threshold:.08})
revealTargets.forEach(el=>observer?observer.observe(el):el.classList.add('in-view'))
let sound=false
const prefs=$('#panel'),gear=$('#settings')
function settings(open){
 prefs.hidden=!open;gear.setAttribute('aria-expanded',String(open))
}
gear.onclick=()=>settings(prefs.hidden)
document.addEventListener('click',e=>{
 if(!e.target.closest('.prefs'))settings(false)
 if(sound&&e.target.closest('button,summary,a')&&!e.target.closest('.prefs'))chime(392)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!prefs.hidden){settings(false);gear.focus()}})
$('#sound').onclick=e=>{
 sound=!sound;e.currentTarget.setAttribute('aria-pressed',String(sound))
 e.currentTarget.textContent=sound?'Effects on':'Effects off'
 if(sound)chime(523)
}
$('#quality').onchange=e=>{$('#world').dataset.quality=e.target.value;dirty=true}
const motion=$('#motion'),intro=$('.intro'),shade=$('.shade'),bar=$('.bar')
let active=!matchMedia('(prefers-reduced-motion: reduce)').matches
const sync=()=>{
 if(stopped)return
 chapterLayout(active && (innerHeight>560||innerWidth>700&&innerHeight>=350))
 $('#freeze').textContent=motion.textContent=active?'Pause motion':'Enable motion'
 $('#enter').textContent=document.body.classList.contains('live')?'↓  Scroll into the laptop':'↓  See projects'
}
$('#enter').textContent='↓  See projects'
let stopped=false
function staticMode(error){
 stopped=true
 chapterLayout(false);show(Math.max(0,current))
 for(const node of [intro,shade,bar,work]){
  node.inert=false
  node.style.removeProperty('opacity')
  node.style.removeProperty('transform')
 }
 work.style.setProperty('--show','1')
 $('#world canvas, #night canvas')?.remove()
 for(const node of [motion,$('#freeze'),$('#rotate'),$('#quality').parentElement])node.hidden=true
 $('#enter').textContent='↓  See projects'
 console.warn('Static portfolio mode',error)
}
import('./room.js').then(({studio})=>{
 const draw=studio($('#world'))
 $('#world canvas').addEventListener('webglcontextlost',()=>staticMode('Graphics context lost'),{once:true})
 const rotate=$('#rotate')
 let drag
 const turn=delta=>{
  const world=$('#world').dataset
  world.rotation=Number(world.rotation||0)+delta
  dirty=true
 }
 rotate.onpointerdown=e=>{rotate.setPointerCapture(e.pointerId);drag=e.clientX}
 rotate.onpointermove=e=>{
  if(drag===undefined)return
  turn((e.clientX-drag)*.009);drag=e.clientX
 }
 rotate.onlostpointercapture=()=>{drag=undefined}
 rotate.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-.24:.24)}
 }
 rotate.onclick=e=>{if(!e.detail)turn(.32)}
 const target=location.hash
 sync();motion.hidden=false
 if(target==='#work')jump(0)
 else if(target.startsWith('#work-'))route()
 else if(['#about','#contact','#lab'].includes(target))$(target).scrollIntoView()
 let last=0,ending=false
 $('#freeze').onclick=motion.onclick=()=>{
  const section=[work,$('#lab'),$('#about'),$('#contact')].reverse().find(x=>x.getBoundingClientRect().top<=innerHeight*.4)
  const before=section?.getBoundingClientRect().top
  active=!active;sync();dirty=true
  if(section===work){jump(current);return}
  if(section)scrollBy(0,section.getBoundingClientRect().top-before)
  else scrollTo(0,0)
 }
 addEventListener('resize',()=>{
  const old=liveMode()
  sync()
  if(old!==liveMode())show(Math.max(0,current))
  dirty=true
 })
 addEventListener('scroll',()=>dirty=true,{passive:true})
 const clamp=x=>Math.min(1,Math.max(0,x))
 function frame(now){
  if(stopped)return
  try{renderFrame(now);requestAnimationFrame(frame)}catch(err){staticMode(err)}
 }
 function renderFrame(now){
  const live=liveMode()
  if(!dirty&&(!active||now-last<30))return
  const exit=clamp(1-$('#contact').getBoundingClientRect().top/innerHeight)
  if(!dirty&&!exit&&scrollY>=$('#home').offsetHeight)return
  if(exit>.45&&!ending&&sound){chime(329.63);chime(493.88)}
  ending=exit>.45
  last=now;dirty=false
  const p=live?clamp(scrollY/extent()):0
  if(live)tour((scrollY-extent())/span())
  else worldEl.dataset.guided='0'
  const fade=clamp(1-p*3), reveal=live?clamp((p-.86)/.13):1
  intro.style.opacity=shade.style.opacity=bar.style.opacity=fade
  intro.style.transform='translateY('+(-p*130)+'px)'
  intro.inert=bar.inert=fade===0
  const preload=live&&scrollY<1
  work.classList.toggle('preload',preload)
  work.style.opacity=preload?1:reveal;work.classList.toggle('ready',reveal>.5)
  work.inert=reveal===0
  rotate.hidden=!live||reveal<.7
  work.style.setProperty('--show',preload?1:reveal)
  if(exit)draw(0,active?now/1000:0,active?exit:1)
  else if(scrollY<$('#home').offsetHeight)draw(p,active?now/1000:0,0,live?clamp(-work.getBoundingClientRect().top/(extent()*.7)):0)
 }
 frame(0)
 document.querySelectorAll('a[href="#work"]').forEach(a=>a.onclick=e=>{
  e.preventDefault();history.pushState(null,'','#work')
  if(liveMode())scrollTo({top:extent(),behavior:scrollY>extent()*2?'instant':'smooth'})
  else jump(0)
 })
}).catch(staticMode)
