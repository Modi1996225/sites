const motion=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:510px)')
const clamp=n=>Math.min(1,Math.max(0,n))
const home=$('#home'),cinema=$('#cinema'),star=$('.star'),eye=$('.eye')
const cards=[...document.querySelectorAll('#gallery .frame')]
const spread=$('#images .spread')
cards[0].querySelector('img').loading='eager'
const ease=n=>clamp(n)**2*(3-2*clamp(n))
// CSS pins both works. Only the aperture follows the wheel, so a late
// paint can never pull the artwork back against the browser's scroll.
let currentCut,previousTick=0,previousSize=''
function progress(target,now,size){
 const gap=now-previousTick
 previousTick=now
 if(currentCut===undefined||size!==previousSize||!motion.matches||
    target===0||target===1||Math.abs(target-currentCut)>.48){
  previousSize=size
  currentCut=target
  return target
 }
 // Follow discrete wheel deltas without intercepting native input.
 // Stop at either end of the pinned range and never overshoot on reversal.
 const dt=gap>85?16.67:Math.max(0,Math.min(gap,32))
 const distance=target-currentCut
 currentCut+=distance*(1-Math.exp(-dt/64))
 if(Math.abs(target-currentCut)<.0003)currentCut=target
 else queue()
 return currentCut
}
function splice(u,W,H){
 const mode=u<=0?'later':u>=1?'page':'splice'
 if(spread.dataset.mode!==mode){
  spread.dataset.mode=mode
  if(mode!=='splice')spread.removeAttribute('style')
 }
 const lock=u<.68
 if(spread.inert!==lock)spread.inert=lock
 if(mode!=='splice')return
 const reveal=ease((u-.58)/.36)
 spread.style.setProperty('--type-in',reveal)
 spread.style.setProperty('--drift',(-28*(1-reveal))+'px')
 // A sweeping opening follows the cut across the marble brow. Its two
 // arcs share a tip until the tip has passed beyond the right edge.
 const across=ease(u/.51)
 const cut=ease((u-.25)/.72)
 const tip=W*(-.1+1.26*across+1.1*cut)
 const left=-W*.22
 const width=tip-left
 const y=H*(.14+.08*(1-across))
 const rise=H*(.12+.08*across)
 const upper=H*(.16*across+.9*cut)
 const lower=H*(.19*across+1.68*cut)
 const x1=left+width*.33,x2=left+width*.69
 const blade='M'+left+' '+(y+rise-upper)+' C'+[x1,y-.09*H-upper,x2,y-.13*H-upper*.55,tip,y]+' C'+[x2,y-.08*H+lower*.77,x1,y+.035*H+lower,left,y+rise+lower]+'Z'
 spread.style.clipPath=u>.965?'none':"path('"+blade+"')"
}
let frame
function paint(now=performance.now()){
 frame=0
 const h=innerHeight
 const t=clamp(scrollY/home.offsetHeight)
 const top=$('#images').getBoundingClientRect().top
 const w=home.offsetWidth,H=home.offsetHeight
 const cardsY=top<=0?cards.map(img=>img.getBoundingClientRect().top):null
 const end=$('.end').getBoundingClientRect().top
 $('#progress').style.transform='scaleX('+clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-h))+')'
 home.inert=motion.matches&&t>.18
 const handoff=progress(motion.matches?clamp(1-top/H):1,now,w+'x'+H)
 splice(handoff,w,H)
 cinema.inert=motion.matches&&(t<=.56||handoff>.23)
 home.style.setProperty('--out',motion.matches?1-ease(t/.45):1)
 home.style.opacity=motion.matches?1-ease((t-.37)/.54):1
 if(!motion.matches){
  for(const el of [cinema,star,eye,$('.end img'),$('#images h2'),...cards])el.removeAttribute('style')
  return
 }
 const p=t*t*(3-2*t),q=1-p
 const center=clamp((t-.18)/.57)
 const trace=1-center*center*(3-2*center)
 const x=w*(.5+((w>H?.23:.42)-.5)*trace)
 const y=H*(.5+(w>H?.285:.32)*trace)
 const a=w*(.81*p+.13*t)+(w<H?w*.42*p:0),b=H*(.21*p+.75*p*p)
 cinema.style.clipPath=t===0?'inset(50%)':t>=.96?'none':"path('M"+(x-a)+" "+y+" Q"+x+" "+(y-2*b)+" "+(x+a)+" "+y+" Q"+x+" "+(y+2*b)+" "+(x-a)+" "+y+" Z')"
 const scale=Math.max(w/1672,H/941)
 const zoom=1+1.9*q*q
 const dx=(x-w/2-31*scale)*trace
 const sourceEyeY=H/2-262*scale
 const follow=clamp((.81-t)/.46)
 const dy=Math.min((y-sourceEyeY)*follow*follow*(3-2*follow),Math.max(0,y-b)+(zoom-1)*sourceEyeY)
 cinema.style.setProperty('--camera','translate('+dx+'px,'+dy+'px) scale('+zoom+')')
 cinema.style.setProperty('--pivot',(w/2+31*scale)+'px '+(H/2-262*scale)+'px')
 cinema.style.setProperty('--reveal',clamp((t-.69)/.21)*(1-ease(handoff/.19)))
 star.style.setProperty('--turn',t*100+'deg')
 if(cardsY)cards.forEach((img,i)=>{
  if(i===0)return
  if($('#gallery').classList.contains('catalog')){
   img.style.clipPath='none'
   return
  }
  const part=ease((1-cardsY[i]/h)/.48)
  img.style.clipPath=part>=1?'none':'ellipse(108% '+(part*132)+'% at '+(i%2?18:82)+'% 0%)'
 })
 $('.end img').style.transform='rotate('+clamp(1-end/h)*125+'deg)'
}
function queue(){if(!frame)frame=requestAnimationFrame(paint)}
for(const event of ['scroll','resize','load','pageshow'])addEventListener(event,queue,{passive:true})
motion.addEventListener('change',queue)
$('#layout').addEventListener('click',e=>{
 if(e.target.closest('button')){
  $('#images').scrollIntoView({behavior:'instant',block:'start'})
  queue()
 }
})
new ResizeObserver(queue).observe(document.body)
paint()
home.addEventListener('pointermove',e=>{
 if(!motion.matches||e.pointerType==='touch')return
 const x=(e.clientX/innerWidth-.5)*30
 star.style.setProperty('--dx',x+'px')
 star.style.setProperty('--dy',(e.clientY/innerHeight-.5)*24+'px')
})
modal.append($('#use'))
$('#use').onclick=()=>{
 current=index
 loadWork()
 modal.close()
 location.hash='skills'
 $('#skills').scrollIntoView()
}
let start
viewer.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
viewer.ontouchend=e=>{
 if(!start||controls.hidden||viewer.classList.contains('enlarged'))return
 const dx=e.changedTouches[0].clientX-start.clientX
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY))exhibit(index+(dx<0?1:-1))
 start=null
}
const poster=$('#poster'),angle=$('#angle'),rays=$('#rays')
let shift=0
function printPoster(){
 if(!palette.length)return
 const colors=palette.length===1?[palette[0],'#101010','#f7f9ff']:palette
 const color=i=>colors[(shift+i)%colors.length]
 const n=Number(rays.value)
 const shapes=Array.from({length:n},(_,i)=>'<path transform="rotate('+i*360/n+')" fill="'+color(1+i%Math.min(3,colors.length-1))+'" d="M-12 0 L-42 -350 L38 -350 L12 0Z"/>').join('')
 poster.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" role="img" aria-label="凝视 · 几何海报"><rect width="900" height="600" fill="'+color(0)+'"/><g transform="translate(535 293) rotate('+angle.value+')">'+shapes+'</g><path d="M180 300 Q470 6 760 300 Q470 594 180 300" fill="#f7f9ff" stroke="#111" stroke-width="8"/><circle cx="470" cy="300" r="142" fill="'+color(2)+'" stroke="#111" stroke-width="7"/><circle cx="470" cy="300" r="79" fill="#111"/><circle cx="503" cy="260" r="21" fill="#fff"/><rect width="354" height="78" y="522" fill="#f7f9ff"/><g fill="#111"><text x="14" y="582" font-family="Arial" font-weight="bold" font-size="56" letter-spacing="-4">UNDEFINED</text></g></svg>'
}
angle.oninput=rays.oninput=printPoster
$('#swap').onclick=()=>{shift++;printPoster()}
addEventListener('newpalette',()=>{shift=0;printPoster()})
let drag
poster.onpointerdown=e=>{
 poster.setPointerCapture(e.pointerId)
 drag=[e.clientX,Number(angle.value)]
}
poster.onpointermove=e=>{
 if(!drag)return
 angle.value=((drag[1]+(e.clientX-drag[0])*360/poster.clientWidth+180)%360+360)%360-180
 printPoster()
}
poster.onlostpointercapture=()=>{drag=null}
$('#export').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([poster.innerHTML],{type:'image/svg+xml'}))
 link.download='gaze.svg';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1500)
}
printPoster()


const chips=[...document.querySelectorAll('#swatches button')]
function setTheme(theme){
 document.documentElement.dataset.theme=theme
 chips.forEach(chip=>chip.setAttribute('aria-pressed',chip.dataset.color===theme))
 try{localStorage.setItem('undefined.theme',theme)}catch{}
}
let theme='night'
try{theme=localStorage.getItem('undefined.theme')||theme}catch{}
setTheme(theme)
chips.forEach(chip=>chip.onclick=()=>setTheme(chip.dataset.color))
