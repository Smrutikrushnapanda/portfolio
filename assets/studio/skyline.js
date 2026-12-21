// Layered dusk panorama. A seeded skyline keeps the view stable on resize.
export function skyline(ctx,rand){
 const w=3072,h=1536
 const grad=ctx.createLinearGradient(0,0,0,1260)
 ;['#151337','#342662','#894792','#f77778','#ffb263','#533264','#110e27'].forEach((c,i)=>grad.addColorStop(i/6,c))
 ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
 function haze(x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 const sun=1590
 haze(sun,638,510,'#ff9244')
 ctx.shadowColor='#ff9833';ctx.shadowBlur=55
 ctx.fillStyle='#ffefba';ctx.beginPath();ctx.arc(sun,638,149,0,7);ctx.fill();ctx.shadowBlur=0
 for(let i=0;i<1000;i++){
  ctx.fillStyle='#fff8df88';ctx.fillRect(rand()*w,rand()*530,rand()*2,2)
 }
 for(let i=0;i<75;i++){
  const x=rand()*w,y=rand()*600+80,size=rand()*180+25
  for(let j=0;j<25;j++){
   ctx.fillStyle=j<3?'#ffbf9677':y<400?'#51408099':'#f28b8888'
   ctx.beginPath();ctx.ellipse(x+(rand()-.5)*size*2,y-rand()*size*.08,size*rand()*.6,rand()*size*.025,-.044,0,7);ctx.fill()
  }
 }
 for(let layer=0;layer<5;layer++){
  const color=['#df7975','#ac5471','#623668','#33234f','#181332'][layer]
  for(let x=-50;x<w;){
   const size=(.45+rand())*(22+layer*16)
   const y=735+layer*86-rand()*(120+50*layer)+Math.max(0,120-Math.abs(x-sun)*.35)
   ctx.fillStyle=color;ctx.fillRect(x,y,size,1200)
   ctx.fillRect(x+5,y-8,size*.52,9);ctx.fillRect(x+size*.43,y-24,2,40)
   ctx.fillStyle='#21153744';ctx.fillRect(x,y,size*.23,700)
   const stride=4+layer*2
   for(let a=x+size*.28;a<x+size-6;a+=stride)for(let b=y+10;b<1350;b+=stride*1.45){
    ctx.fillStyle=rand()>.87?'#ffbb72':rand()>.69?'#f77e84aa':'#49366466'
    ctx.fillRect(a,b,stride*.53,stride*.85)
   }
   if(layer>2&&rand()>.6)haze(x,y,60,'#ff467875')
   x+=size+rand()*7
  }
 }
 // Lattice radio mast
 const line=(x,y,a,b,c,s)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=s;ctx.stroke()}
 for(let side of [-1,1]){
  let prev=0
  for(let j=0;j<22;j++){
   const r=4+Math.pow(j/22,3)*93,y=518+j*21
   line(1260+prev*side,y-21,1260+r*side,y,'#402044',6)
   line(1260-prev*side,y-21,1260+r*side,y,'#402044',2)
   prev=r
  }
 }
 line(1260,417,1260,550,'#43234c',4)
 for(let y of [417,530,675,805]){
  const r=y===417?3:y===805?48:23
  line(1260-r,y,1260+r,y,'#382045',11)
  line(1260-r,y,1260+r,y,'#ff956a',3);haze(1260,y,36,'#ff7338')
 }
 for(let i=0;i<90000;i++){
  ctx.fillStyle=rand()>.5?'#fff7c410':'#16062218'
  ctx.fillRect(rand()*w,rand()*h,2,2)
 }
}
