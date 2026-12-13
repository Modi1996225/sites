// Paths are in each illustration's own coordinates. The upper lid and
// lower lid share corners, so closing the eye never exposes the iris.
;(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const stage=document.querySelector('.opening')
const strip=document.querySelector('.eye svg')
const statue=document.querySelector('#sculpture')
const starEl=document.querySelector('.star')
const ns='http://www.w3.org/2000/svg'
function node(parent,tag,attrs={}){
 const el=document.createElementNS(ns,tag)
 for(const [key,val] of Object.entries(attrs))el.setAttribute(key,val)
 parent.append(el)
 return el
}
function socket(root,id,cx,cy,r,left,upper,right,lower,isStone=false){
 const ink=isStone?'#210819':'#0c138c'
 const skin=isStone?'#e0527d':'#dadcff'
 const defs=node(root,'defs')
 const clip=node(defs,'clipPath',{id:'mask-'+id})
 const opening=node(clip,'path')
 const gradient=node(defs,'radialGradient',{id:'iris-'+id,cy:'70%'})
 const stops=isStone?['#bbffce','#00dfb6','#027b68','#041f27']:['#f9fdff','#668eff','#2133e9','#070e68']
 stops.forEach((col,i)=>node(gradient,'stop',{offset:[0,.44,.8,1][i],'stop-color':col}))
 const light=node(defs,'linearGradient',{id:'sclera-'+id,x1:0,x2:0,y1:0,y2:1})
 node(light,'stop',{offset:0,'stop-color':isStone?'#8e6357':'#949ce3'})
 node(light,'stop',{offset:.57,'stop-color':isStone?'#fff5d9':'#fff'})
 const part=node(root,'g')
 const rim=node(part,'path',{fill:skin,stroke:ink,'stroke-width':isStone?2:4})
 const inner=node(part,'g',{'clip-path':'url(#mask-'+id+')'})
 node(inner,'rect',{x:left[0]-4,y:cy-r*2,width:right[0]-left[0]+8,height:r*4,fill:'url(#sclera-'+id+')'})
 const iris=node(inner,'g')
 node(iris,'circle',{r,fill:'url(#iris-'+id+')',stroke:ink,'stroke-width':r*.092})
 for(let i=0;i<68;i++){
  const phi=2*Math.PI*i/68
  const a=r*(.37+.12*Math.sin(i*17)),b=r*(.8+.14*Math.cos(i*13))
  node(iris,'line',{x1:a*Math.cos(phi),y1:a*Math.sin(phi),x2:b*Math.cos(phi+.045),y2:b*Math.sin(phi+.045),stroke:i%3?'#040221':'white','stroke-width':r*.028,opacity:.44})
 }
 const pupil=node(iris,'circle',{fill:isStone?'#011516':'#040843'})
 const gloss=node(iris,'g',{fill:'white'})
 node(gloss,'ellipse',{cx:-r*.32,cy:-r*.03,rx:r*.16,ry:r*.094})
 node(gloss,'circle',{cx:r*.38,cy:r*.29,r:r*.056})
 const lash=node(part,'path',{fill:'none','stroke-linecap':'round',stroke:ink,'stroke-width':r*.16})
 const bottom=node(part,'path',{fill:'none',stroke:ink,'stroke-width':r*.07})
 const path=(u,l)=>'M'+left+' C'+u+' '+right+' C'+l+' '+left+' Z'
 rim.setAttribute('d',path(upper,lower))
 const reversed=[lower[2],lower[3],lower[0],lower[1]]
 const blend=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)
 const closed=blend(upper,reversed,.75)
 let last=-1
 return function(x,y,blink,focus){
  if(last!==blink){
   const top=blend(upper,closed,blink)
   const bot=blend(reversed,closed,blink)
   opening.setAttribute('d',path(top,[bot[2],bot[3],bot[0],bot[1]]))
   lash.setAttribute('d','M'+left+' C'+top+' '+right)
   bottom.setAttribute('d','M'+left+' C'+bot+' '+right)
   last=blink
  }
  iris.setAttribute('transform','translate('+(cx+x*r*.68)+' '+(cy+y*r*.20)+')')
  pupil.setAttribute('r',r*(.39+.17*focus))
  gloss.setAttribute('transform','translate('+(-x*r*.17)+' '+(-y*r*.12)+')')
 }
}
const a=socket(strip,'left',386,723,35,[306,724],[345,704,445,713],[483,743],[438,757,350,790])
const b=socket(strip,'right',723,715,30,[670,740],[704,714,766,701],[804,706],[775,764,725,745])
const c=socket(statue,'stone',867,207,21,[830,221],[851,192,913,180],[929,221],[897,224,860,239],true)
let targetX=0,targetY=0,x=0,y=0,lastInput=-5000,blinkAt=1300,next=4600,stamp=0,run=0,visible=true
function draw(time){
 run=0
 if(!visible||document.hidden)return
 const dt=Math.min(60,time-stamp)
 stamp=time
 const idle=time-lastInput>2100
 if(idle){
  targetX=[-.66,.42,-.17,.69,.1][Math.floor(time/1390)%5]
  targetY=Math.sin(time*.0018)*.44
 }
 if(time>next){blinkAt=time;next=time+3450+700*Math.sin(time)}
 const t=(time-blinkAt)/240
 const closing=t<0||t>1?0:t<.4?t/.4:(1-t)/.6
 const factor=1-Math.exp(-dt/80)
 x+=(targetX-x)*factor;y+=(targetY-y)*factor
 const focus=.46+.34*Math.cos(time*.002)+(idle?0:.18)
 if(reduced.matches){a(0,0,0,.4);b(0,0,0,.4);c(0,0,0,.4);return}
 if(scrollY<innerHeight){a(x,y,closing,focus);b(x,y,closing,focus)}
 if(scrollY>0||innerHeight<510)c(x,y,closing,focus)
 run=requestAnimationFrame(draw)
}
function wake(){if(!run)run=requestAnimationFrame(draw)}
function look(e){
 if(reduced.matches)return
 const rect=(scrollY<innerHeight*.4?strip:statue).getBoundingClientRect()
 const relX=rect.left+rect.width*(scrollY<innerHeight*.4?.59:.52)
 const relY=rect.top+rect.height*(scrollY<innerHeight*.4?.36:.22)
 targetX=Math.tanh((e.clientX-relX)/(innerWidth*.24))
 targetY=Math.tanh((e.clientY-relY)/(innerHeight*.22))
 lastInput=performance.now()
 starEl.style.setProperty('--tiltX',targetX*19+'deg')
 starEl.style.setProperty('--tiltY',-targetY*14+'deg')
}
stage.addEventListener('pointermove',look,{passive:true})
stage.addEventListener('pointerdown',e=>{look(e);blinkAt=performance.now();next=blinkAt+3650},{passive:true})
document.addEventListener('visibilitychange',wake)
reduced.addEventListener('change',wake)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(stage)
wake()
})()



const stageControl=document.querySelector('.stage')
stageControl.addEventListener('click',e=>{
 if(!motion.matches||e.target.closest('a,button'))return
 const t=scrollY/home.offsetHeight
 if(t>.18&&t<.85)document.querySelector('#films').scrollIntoView()
 else if(t>=.85&&t<1.8&&e.target.closest('.scene'))document.querySelector('#play').click()
})
