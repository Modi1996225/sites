// Each issue keeps its own gallery, short film and palette. Add other published issues here.
;(()=>{
 const volumes=[{id:'01',name:'凝视',en:'THE GAZE',url:'#images'}]
 const archive=$('#archive'),proofs=$('#proofs')
 for(const v of volumes){
  const a=document.createElement('a')
  a.href=v.url
  a.innerHTML='<small>VOL. '+v.id+'</small><strong>'+v.name+'</strong><span>'+v.en+'</span>'
  if(v.id==='01')a.setAttribute('aria-current','page')
  $('.editions').append(a)
 }
 let currentProof,selected,swipe
 function proof(i){
  const next=proofs.children[i]
  if(currentProof===next)return
  currentProof?.classList.remove('active')
  next.classList.add('active')
  currentProof=next
  selected=i
  $('#unfold').setAttribute('aria-label','打开'+works[i][1])
  Array.from($('.plates').children).forEach((button,j)=>button.classList.toggle('picked',j===i))
  window.previewPortrait(next,i)
 }
 works.forEach(([,name,title],i)=>{
  const pic=new Image()
  const wrap=document.createElement('div')
  wrap.append(pic)
  pic.loading='lazy'
  pic.src=cards[i].querySelector('img').src
  pic.alt=''
  proofs.append(wrap)
  const b=document.createElement('button')
  b.innerHTML='<small>0'+(i+1)+'</small><span>'+title+'</span><strong>'+name+'</strong>'
  b.onpointerenter=b.onfocus=()=>proof(i)
  b.onclick=()=>{proof(i);exhibit(i)}
  $('.plates').append(b)
 })
 archive.addEventListener('close',()=>{currentProof?.classList.remove('active');currentProof=null})
 document.querySelectorAll('.open-series').forEach(b=>b.onclick=()=>{
  proofs.querySelectorAll('img').forEach(pic=>pic.loading='eager')
  archive.showModal()
  proof(4)
  archive.scrollTop=0
 })
 const jacket=$('#unfold')
 jacket.ontouchstart=e=>{swipe=e.touches.length===1?e.touches[0]:null}
 jacket.ontouchend=e=>{
  if(!swipe)return
  const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY
  if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.35){
   if(e.cancelable)e.preventDefault()
   proof((selected+(dx<0?1:-1)+works.length)%works.length)
  }
  swipe=null
 }
 jacket.onclick=()=>exhibit(selected)
 modal.addEventListener('close',()=>{if(archive.open&&!controls.hidden)proof(index)})
 $('#dismiss').onclick=()=>archive.close()
 $('#short').onclick=()=>$('#play').click()
 $('#use').addEventListener('click',()=>{if(archive.open)archive.close()},{capture:true})
 archive.addEventListener('click',e=>{
  if(e.target.closest('a'))archive.close()
 })
})()
