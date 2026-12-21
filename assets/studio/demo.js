const actions=[
 ['Approve visitor','Reset gate'],
 ['Take demo selfie','Reset attendance'],
 ['Block social apps','Request demo OTP','Reset restrictions'],
 ['Play demo track','Activate overlay','Stop playback'],
 ['Scan sample pass','Scan again','Reset scanner']
]
const feedback=[
 ['Car waiting at gate','Approved · entry recorded'],
 ['17 of 20 present','18 of 20 present · selfie check-in recorded'],
 ['Access allowed','Social apps blocked','Enter the demo code 0421','Access restored'],
 ['Paused','Playing','Overlay on · audio continues'],
 ['Pass A17 ready','Admitted · 1 guest','Duplicate · still 1 guest']
]
let audio,loop
export function chime(freq=440){
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)return
 audio??=new Audio()
 if(audio.state==='suspended')audio.resume()
 const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain()
 osc.frequency.value=freq
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.042,t+.025)
 gain.gain.exponentialRampToValueAtTime(.0001,t+.68)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+.7)
}
export function mountDemo(i,host,refresh){
 clearInterval(loop)
 let step=0
 const panel=document.getElementById('demo')
 const label=panel.querySelector('output'),button=panel.querySelector('button'),pin=panel.querySelector('input')
 const method=i===1?document.createElement('select'):null
 if(method){
  method.setAttribute('aria-label','Demo attendance method')
  for(const name of ['Selfie','Face unlock','Fingerprint'])method.add(new Option(name,name))
  method.style.cssText='border:1px solid #73859a;border-radius:20px;background:#142236;color:white;padding:9px;font:inherit;font-size:14px'
  panel.insertBefore(method,button)
  method.onchange=render
 }
 function render(){
  host.dataset.step=step
  host.dataset.changed=performance.now()/1000
  label.textContent='Demo · '+feedback[i][step]
  const otp=i===2&&step===2
  pin.hidden=!otp
  button.textContent=otp?'Unlock':actions[i][step]||'Reset'
  if(method){
   const choice=method.selectedIndex
   method.disabled=step>0
   host.dataset.step=step?choice+1:-choice
   label.textContent=step?'Demo · 18 of 20 present · '+method.value:'Demo · 17 of 20 present'
   if(!step)button.textContent=['Take selfie','Use face unlock','Use fingerprint'][choice]
  }
  refresh()
 }
 panel.onsubmit=e=>{
  e.preventDefault()
  if(i===2&&step===2&&pin.value!=='0421'){label.textContent='Try demo code 0421';pin.focus();return}
  step=(step+1)%feedback[i].length
  if(i===3&&step===1){
   let n=0
   const beat=()=>chime([196,293.66,392,493.88,440,392,293.66,246.94][n++%8])
   beat();loop=setInterval(beat,410)
  }
  if(!step){clearInterval(loop);pin.value=''}
  render()
  if(!pin.hidden)pin.focus()
 }
 const stop=()=>{if(i===3&&step){clearInterval(loop);step=0;render()}}
 document.onvisibilitychange=()=>{if(document.hidden)stop()}
 window.onpagehide=stop
 render()
}
