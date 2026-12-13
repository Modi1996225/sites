// Geometry is calibrated in the coordinates of each original illustration.
;(()=>{
const {sin,cos,PI,exp}=Math, tau=PI*2
const sat=x=>Math.max(0,Math.min(1,x))
const smooth=x=>sat(x)**2*(3-2*sat(x))
const labels=['转动胶片','拨动耳坠','按下快门','唤醒石像','放大瞳孔']
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const animate=document.querySelector('#animate'),gesture=document.querySelector('#gesture')
let enabled=!reduce.matches,large=null,request=0
const shown=new Set(), gallery=document.querySelector('#gallery')
const irisData=[
 // corners, control points of upper and lower lids, iris center & radius, skin, iris, shadow
 [[881,100,915,95,890,93,904,84,890,103,907,97,898,95,7.7,'#b87962','#23e2bd','#142926']],
 [[650,492,751,497,687,473,734,459,674,495,730,496,703,483,22,'#885198','#e5c863','#331546']],
 [[509,241,594,259,534,235,577,236,528,252,570,257,550,245,18,'#ec8755','#ffab58','#431429'],
  [707,306,764,347,730,305,751,318,717,317,749,338,735,320,13,'#de7341','#ffab58','#431429']],
 [[830,221,929,221,851,192,913,180,860,239,897,224,867,207,21,'#df4d7a','#00f0b5','#022320']],
 [[670,533,1042,503,753,399,927,361,780,592,940,627,869,499,108,'#352c43','#ff2714','#4a0000']]
]
function path(g,d,fill,stroke,w=1){
 const p=typeof d==='string'?new Path2D(d):d
 if(fill){g.fillStyle=fill;g.fill(p)}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
 return p
}
function disk(g,x,y,r,color){
 g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill()
}
function shine(g,x,y,r,k=1){
 if(k<=0)return
 g.save();g.translate(x,y);g.globalAlpha*=sat(k)
 const halo=g.createRadialGradient(0,0,0,0,0,r)
 halo.addColorStop(0,'#ffffff');halo.addColorStop(.22,'#fff5de99');halo.addColorStop(1,'#ffffff00')
 disk(g,0,0,r,halo)
 g.rotate(-.34);g.scale(r*.64,r*.64)
 path(g,'M-1 0 L-.055 -.05 0 -1.45 .055 -.05 1 0 .055 .05 0 1.45 -.055 .05Z','#fff')
 g.restore()
}
function makeIris(r,color,shade){
 const cvs=document.createElement('canvas');cvs.width=cvs.height=256
 const g=cvs.getContext('2d')
 const tint=g.createRadialGradient(125,182,5,128,128,128)
 tint.addColorStop(0,'#ffedde');tint.addColorStop(.33,color);tint.addColorStop(.94,shade);tint.addColorStop(1,'#080414')
 disk(g,128,128,128,tint)
 for(let i=0;i<156;i++){
  const a=i*tau/156,l=105+17*cos(13*i)
  g.beginPath();g.moveTo(128+cos(a)*46,128+sin(a)*46);g.lineTo(128+cos(a+.025)*l,128+sin(a+.025)*l)
  g.lineWidth=2;g.strokeStyle=i%4===0?'#ffeccc66':'#10001066';g.stroke()
 }
 return cvs
}
function eyeLayer(spec,i){
 const [x1,y1,x2,y2,ax,ay,bx,by,dx,dy,ex,ey,x,y,r,skin,tint,shade]=spec
 const iris=makeIris(r,tint,shade)
 const ink=i===4?'#181326':'#14091a'
 const rim=new Path2D('M'+x1+' '+y1+' C'+[ax,ay,bx,by,x2,y2]+' C'+[ex,ey,dx,dy,x1,y1]+'Z')
 const mix=(a,b,t)=>a+(b-a)*t
 return (g,m)=>{
  const {blink,lookX,lookY,pulse}=m
  const t=blink*.76,lo=blink*.24
  const top=[mix(ax,dx,t),mix(ay,dy,t),mix(bx,ex,t),mix(by,ey,t)]
  const bottom=[mix(ex,bx,lo),mix(ey,by,lo),mix(dx,ax,lo),mix(dy,ay,lo)]
  const upper='M'+x1+' '+y1+' C'+[...top,x2,y2]
  const opening=new Path2D(upper+' C'+[...bottom,x1,y1]+'Z')
  g.save()
  const lid=g.createLinearGradient(x,y-r,x,y+r)
  lid.addColorStop(0,shade);lid.addColorStop(.78,skin);lid.addColorStop(1,ink)
  path(g,rim,lid,ink,r*.085)
  g.save();g.clip(opening)
  const light=g.createLinearGradient(x,y-r,x,y+r)
  light.addColorStop(.04,i===4?'#1b122b':'#6b3d58');light.addColorStop(.73,i===4?'#c7caed':'#fff3db')
  path(g,opening,light)
  const offsetX=lookX*r*(i===4?.41:.65)
  const offsetY=lookY*r*.19+offsetX*(y2-y1)/(x2-x1)
  g.translate(x+offsetX,y+offsetY)
  if(i===4){
   g.beginPath();g.arc(0,0,107,0,tau);g.clip();g.drawImage(m.image,781,410,177,177,-111,-111,222,222)
   disk(g,0,-2,48+pulse*20,'#04030b');disk(g,22,-45,5,'#fff')
   g.restore();g.restore()
   return
  }
  g.drawImage(iris,-r,-r,r*2,r*2)
  disk(g,0,0,r*(.48+sin(m.time*2)*.044-pulse*.21),'#070411')
  g.translate(-offsetX*.2,-offsetY*.4)
  disk(g,-.32*r,-.09*r,.125*r,'#fff')
  disk(g,.31*r,.21*r,.061*r,'#fff')
  
  g.restore()
  path(g,upper,null,ink,r*(i===4?.036:.145))
  if(i<4){
   // Eyelashes hinge with the moving upper lid.
   for(let j=1;j<=7;j++){
    const u=j/9,v=1-u
    const px=v**3*x1+3*v*v*u*top[0]+3*u*u*v*top[2]+u**3*x2
    const py=v**3*y1+3*v*v*u*top[1]+3*u*u*v*top[3]+u**3*y2
    const lift=r*(.34+.12*sin(j))*(1-2*blink)
    path(g,'M'+px+' '+py+' q0 '+(-lift*.6)+' '+r*(u-.65)*.55+' '+(-lift)+' L'+(px+.13*r)+' '+py+'Z',ink)
   }
  }
  g.restore()
 }
}
// Transparent areas are cut out of the ornament. Rotate the metal only,
// keeping its mounting point fixed and drawing the shadow underneath it.
const jewel=new Path2D('M458 768 Q447 873 331 929 Q328 936 338 933 Q455 893 466 1134 Q470 1143 473 1135 Q478 911 571 877 Q576 872 568 873 Q476 895 466 768 Z M421 884 C415 825 474 834 470 879 C468 904 424 907 421 884 Z M428 929 C446 902 467 925 452 956 C442 968 423 943 428 929 Z')
const pendant=new Path2D('M828 190L849 223L807 261L795 225Z')
function swing(g,m,small){
 const {time:t,image,age}=m
 const theta=.037*sin(3.2*t)+.017*sin(t*1.32)+.04*m.lookX+exp(-age*1.34)*sin(7.7*age)*(small?.27:.24)
 const [cx,cy,p]=small?[829,191,pendant]:[463,765,jewel]
 g.save()
 g.lineJoin='round'
 // Deep purple crosshatched cast shadow in the wake of the swinging earring.
 g.save();g.clip(p,'evenodd')
 const dark=small?'#190d13':'#482451'
 g.fillStyle=dark;g.fillRect(0,0,1700,1500)
 if(!small){
  path(g,'M321 814 L464 834 L367 1032 L320 1000Z','#d898a1')
  path(g,'M395 868 L527 852 L498 1000 L453 1040 L383 1010Z','#a45983')
  path(g,'M430 1024 Q475 920 493 862 L526 888 L453 1040Z','#582550')
  path(g,'M380 1028 Q440 1012 540 1035 L530 1148 L380 1148Z','#512073')
  path(g,'M421 1024 L496 1029 L436 1054Z','#f3e4ff')
 }
 for(let j=-100;j<390;j+=4){
  path(g,'M'+(cx-210+j)+' '+(cy-20)+'l-110 470',null,'#180b27aa',1.5)
 }
 g.restore()
 g.translate(cx,cy);g.rotate(theta);g.translate(-cx,-cy)
 g.save();g.clip(p,'evenodd')
 if(small)g.drawImage(image,790,187,67,80,790,187,67,80)
 else g.drawImage(image,320,760,270,390,320,760,270,390)
 g.restore()
 path(g,p,null,small?'#190a04':'#271637',small?1:2)
 const glint=(1+cos(5*t))*.5
 shine(g,small?814:474,small?213:901,small?13:53,glint)
 g.restore()
}
const filmGate=new Path2D('M345 653 Q356 593 390 560 C483 501 689 581 880 674 L846 868 Q751 826 636 773 Q442 660 345 653Z')
function transport(g,m){
 const step=m.age%7.5
 const alpha=smooth(step/.3)*(1-smooth((step-2.62)/.49))
 if(alpha>0 && cards.every(card=>card.querySelector('img').naturalWidth)){
  g.save();g.clip(filmGate);g.globalAlpha=alpha
  g.fillStyle='#201125';g.fillRect(320,500,780,445)
  const offset=260*(smooth(step/.62)+smooth((step-.84)/.58)+smooth((step-1.66)/.64))
  const list=[3,1,4,2,3,4,0]
  for(let j=-1;j<7;j++){
   const x=458+260*j-offset
   if(x<180||x>1220)continue
   const img=cards[list[(j+7)%7]].querySelector('img')
   if(!img.complete||!img.naturalWidth)continue
   const w=img.naturalWidth,h=img.naturalHeight,size=Math.min(w,h)
   g.save();g.translate(x,677+(x-480)*.354);g.rotate(.323)
   g.drawImage(img,(w-size)/2,(h-size)*.20,size,size,-125,-162,246,333)
   g.restore()
  }
  g.restore()
 }
 const x=391+563*((m.time*.26)%1)
 shine(g,x,511+.00046*(x-382)**2,42,sin((x-391)/563*PI)**2)
}
function locks(g,m,finder){
 const {time:t,age}=m
 const gust=1+exp(-age*1.42)*1.55
 // Tapered flyaways, individually rooted inside the existing curls.
 const curves=finder?
 [[235,65,310,-31,96,83,41,218],[180,120,177,223,17,218,2,148],[200,94,210,193,46,158,55,274]]:
 [[625,121,548,99,535,-17,466,103],[604,155,532,128,491,160,467,213],[706,171,619,284,569,108,512,246],[667,178,600,255,528,138,484,147]]
 curves.forEach(([x,y,a,b,c,d,e,f],j)=>{
  const wy=sin(t*2.5+j*1.33)*16*gust
  const wx=cos(t*2.5+j*1.33)*7*gust
  const q=finder?'#f70769':'#049b93'
  g.beginPath();g.moveTo(x,y)
  g.bezierCurveTo(a,b,c+wx,d+wy,e+wx*2,f+wy)
  g.bezierCurveTo(c+wx,d+wy+4,a-2,b+9,x,y)
  g.fillStyle=q;g.fill();g.strokeStyle='#100819';g.lineWidth=1.1;g.stroke()
  g.beginPath();g.moveTo(x,y);g.bezierCurveTo(a,b+4,c+wx,d+wy+1,e+wx*2,f+wy)
  g.strokeStyle=finder?'#ff78b4':'#89eae4';g.lineWidth=.95;g.stroke()
 })
}
function haloLight(g,m){
 const p=(m.time/3.8)%1
 const x=62+p*988
 const y=668-340*p-146*sin(PI*p)-30*sin(2*PI*p)
 shine(g,x,y,61,sin(PI*p)**2)
 shine(g,460+28*sin(m.time),360,28,Math.max(0,sin(m.time*2.2)))
}
function camera(g,m){
 const t=m.time,s=m.age%6.4
 const shut=smooth(s/.25)*(1-smooth((s-.31)/.42))
 g.save();g.translate(873,1205);g.rotate(-.25);g.scale(.94,1)
 g.beginPath();g.arc(0,0,190,0,tau);g.clip()
 const focus=.6*sin(t*1.8)+m.lookX*.27
 g.rotate(focus)
 for(let j=0;j<4;j++){
  g.beginPath();g.arc(0,0,162+j*5,j*1.49,j*1.49+.82)
  g.lineWidth=j%2?2:5;g.strokeStyle='#fff7f89a';g.stroke()
 }
 if(shut>0){
  const r=205*(1-shut)
  g.rotate(shut*.61)
  for(let k=0;k<9;k++){
   g.rotate(tau/9)
   const grad=g.createLinearGradient(r,0,r+159,65)
   grad.addColorStop(0,'#0b071d');grad.addColorStop(1,'#434063')
   path(g,'M'+r+' 0 l155 -160 L340 265 L'+(r*cos(tau/9))+' '+(r*sin(tau/9))+'Z',grad,'#928abfcc',1.3)
  }
 }
 g.restore()
 shine(g,772+36*cos(t),1061+19*sin(t),72,.35+.32*sin(t*2))
 const flash=smooth((s-.29)/.08)*(1-smooth((s-.38)/.39))
 shine(g,876,1200,235,flash*.75)
 shine(g,569+34*cos(t*1.5),176+14*cos(t*1.5),34,.46+.44*sin(t*2))
}
function scene(g,m){
 switch(m.id){
  case 0: transport(g,m);locks(g,m,false);swing(g,m,true);break
  case 1: swing(g,m,false);haloLight(g,m);break
  case 2: locks(g,m,true);camera(g,m);break
  case 3: shine(g,804,421,32,.37+.36*cos(m.time*2));break
  case 4: shine(g,982,63,44,.55+.36*sin(m.time*2));shine(g,553,586,54,.5+.43*sin(m.time*1.8));break
 }
}
function prepare(el,id){
 const image=el.querySelector('img')
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 canvas.className='live-art'
 el.append(canvas)
 const g=canvas.getContext('2d')
 const eyeFns=irisData[id].map(spec=>eyeLayer(spec,id))
 const state={id,image,time:0,age:0,lookX:0,lookY:0,blink:0,pulse:0}
 let last=0,trigger=0,started=false
 function activate(){
  trigger=performance.now()
  if(id===0){
   for(const key of [1,2,3,4])cards[key].querySelector('img').loading='eager'
  }
 }
 function draw(now){
  const w=image.naturalWidth,h=image.naturalHeight
  if(!w||!image.complete)return
  if(!started){
   started=true;activate()
   canvas.width=w;canvas.height=h
  }
  if(now-last<1000/55)return
  const step=Math.min(.07,(now-last)/1000)
  last=now
  state.time+=step
  const t=state.time
  state.age=(now-trigger)/1000
  const rect=el.getBoundingClientRect()
  const [x,y]=irisData[id][0].slice(10,12)
  const active=now-inputTime<2000
  const aimX=active?Math.tanh((mouseX-rect.left-rect.width*x/w)/(rect.width*.32)):[.63,-.7,.11,.74,-.49][(Math.floor(t*.83)+id)%5]
  const aimY=active?Math.tanh((mouseY-rect.top-rect.height*y/h)/(rect.height*.38)):.58*sin(t*1.41+id)
  state.lookX+=(aimX-state.lookX)*(1-exp(-step*13))
  state.lookY+=(aimY-state.lookY)*(1-exp(-step*13))
  const cycle=(t+id*.11)%(3.91+id*.13)
  const blinkTime=state.age<.9?state.age-(id===2?.25:.38):cycle-1.91
  state.blink=id===4?0:smooth(blinkTime/.098)*(1-smooth((blinkTime-.112)/.165))
  state.pulse=smooth(state.age/.28)*(1-smooth((state.age-.47)/.84))
  g.clearRect(0,0,w,h)
  scene(g,state)
  for(const paintEye of eyeFns)paintEye(g,state)
 }
 return {draw,activate,canvas}
}
let mouseX=0,mouseY=0,inputTime=-5000
function track(e){mouseX=e.clientX;mouseY=e.clientY;inputTime=performance.now()}
addEventListener('pointermove',track,{passive:true})
addEventListener('pointerdown',track,{passive:true})
function render(now){
 request=0
 if(!enabled||document.hidden)return
 if(modal.open){
  if(!large||!viewer.contains(large.canvas))return
  large.draw(now)
 }else{
  if(!shown.size||gallery.classList.contains('catalog'))return
  for(const item of shown)item.draw(now)
 }
 wake()
}
function wake(){if(!request)request=requestAnimationFrame(render)}
const items=cards.map(prepare)
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
  const item=items[cards.indexOf(entry.target)]
  if(entry.isIntersecting)shown.add(item)
  else shown.delete(item)
 }
 wake()
})
cards.forEach((el,i)=>{
 observer.observe(el)
 el.addEventListener('pointerenter',()=>{if(enabled)items[i].activate()})
})
window.mountPortrait=(el,id)=>{
 large=prepare(el,id)
 gesture.textContent=labels[id]
 wake()
}
function mode(value){
 enabled=value
 document.body.classList.toggle('still',!value)
 animate.textContent=value?'暂停':'播放'
 animate.setAttribute('aria-pressed',value)
 animate.setAttribute('aria-label',value?'暂停图集动效':'播放图集动效')
 wake()
}
gesture.onclick=()=>{
 if(!large)return
 if(!enabled)mode(true)
 large.activate();wake()
 if(!reduce.matches)gesture.animate([{transform:'translateX(-50%) scale(.94)'},{transform:'translateX(-50%) scale(1)'}],{duration:240})
}
animate.onclick=()=>mode(!enabled)
modal.addEventListener('close',()=>{large=null;wake()})
document.addEventListener('visibilitychange',wake)
document.querySelector('#layout').addEventListener('click',wake)
reduce.addEventListener('change',()=>mode(!reduce.matches))
mode(enabled)
})()

