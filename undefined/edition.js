const layout = [...document.querySelectorAll('#layout button')]
layout.forEach((button, i) => {
 button.onclick = () => {
  $('#gallery').classList.toggle('catalog', i === 1)
  layout.forEach(item => item.setAttribute('aria-pressed', item === button))
  queue()
 }
})
$('#feature').onclick = () => exhibit(4)

const zoomButton = $('#zoom')
function resetZoom(){
 viewer.classList.remove('enlarged')
 zoomButton.setAttribute('aria-pressed','false')
 zoomButton.textContent = '放大细节 ＋'
}
function toggleZoom(x=.5,y=.5){
 if(viewer.classList.contains('enlarged'))return resetZoom()
 const image=viewer.querySelector('img')
 if(!image)return
 const box=image.getBoundingClientRect()
 const ratio=Math.max(2.2,innerWidth*.96/box.width,innerHeight*.79/box.height)
 image.style.setProperty('--size',box.width*ratio+'px')
 viewer.classList.add('enlarged')
 zoomButton.setAttribute('aria-pressed','true')
 zoomButton.textContent='还原大小 −'
 viewer.scrollLeft=x*viewer.scrollWidth-viewer.clientWidth/2
 viewer.scrollTop=y*viewer.scrollHeight-viewer.clientHeight/2
}
zoomButton.onclick=()=>toggleZoom()
let point=null,moved=false
viewer.addEventListener('pointerdown',e=>{
 moved=false
 if(!viewer.classList.contains('enlarged')||e.pointerType==='touch')return
 e.preventDefault()
 point=[e.clientX,e.clientY,viewer.scrollLeft,viewer.scrollTop]
 viewer.setPointerCapture(e.pointerId)
})
viewer.addEventListener('pointermove',e=>{
 if(!point)return
 const dx=point[0]-e.clientX,dy=point[1]-e.clientY
 if(Math.hypot(dx,dy)>4)moved=true
 viewer.scrollTo(point[2]+dx,point[3]+dy)
})
viewer.onlostpointercapture=()=>{point=null}
viewer.addEventListener('click',e=>{
 if(moved||!viewer.querySelector('img'))return
 const rect=viewer.querySelector('img').getBoundingClientRect()
 toggleZoom((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height)
})
modal.addEventListener('cancel',e=>{
 if(viewer.classList.contains('enlarged')){e.preventDefault();resetZoom()}
})
window.addEventListener('resize',resetZoom)
for(const frameEl of cards){
 frameEl.onpointermove=e=>{
  if(!motion.matches||e.pointerType==='touch')return
  const box=frameEl.getBoundingClientRect()
  frameEl.style.setProperty('--x',(e.clientX-box.left)+'px')
  frameEl.style.setProperty('--y',(e.clientY-box.top)+'px')
 }
}

