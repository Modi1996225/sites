const $=s=>document.querySelector(s)
const works=[['rewind','回卷','REWIND'],['halo','液态光环','LIQUID HALO'],['finder','取景器','VIEWFINDER'],['origin','悬空之境','MIRAGE'],['bloom','银花之眼','IRIS']]
const modal=$('dialog'),viewer=$('#viewer'),controls=$('.controls')
let index=0
function show(node,film=false){
 resetZoom()
 viewer.replaceChildren(node)
 controls.hidden=film
 if(!modal.open)modal.showModal()
}
function exhibit(i){
 index=(i+works.length)%works.length
 const [file,title]=works[index],img=new Image()
 img.src=file+'.webp';img.alt=title
 $('.controls span').textContent='0'+(index+1)+' / 05　'+title
 const stage=document.createElement('div')
 stage.className='plate'
 stage.append(img)
 show(stage)
 window.mountPortrait(stage,index)
}
works.forEach(([file,title,en],i)=>{
 const btn=document.createElement('button')
 btn.innerHTML='<div class="frame"><img loading="lazy" alt="" src="'+file+'.webp"></div><div class="row"><small>0'+(i+1)+'</small><strong>'+en+'</strong><span>'+title+'</span></div>'
 btn.onclick=()=>exhibit(i)
 $('#gallery').append(btn)
})
$('#close').onclick=()=>modal.close()
modal.onclose=()=>viewer.replaceChildren()
$('#prev').onclick=()=>exhibit(index-1)
$('#after').onclick=()=>exhibit(index+1)
modal.onkeydown=e=>{
 if(controls.hidden)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')exhibit(index+(e.key==='ArrowRight'?1:-1))
}
$('#watch').onclick=$('#play').onclick=()=>{
 const video=document.createElement('video')
 video.controls=video.playsInline=true;video.src='gaze.mp4'
 show(video,true);video.play().catch(()=>{})
}
let palette=[],current=0,activeURL
const statusText=$('[role=status]')
async function sample(url){
 const image=new Image()
 try{
 let data
 if(!url.startsWith("blob:"))data=Uint8Array.from(atob(samples[current]),c=>c.charCodeAt(0))
 else{
 image.src=url
 await image.decode()
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=96
 const ctx=canvas.getContext('2d')
 ctx.drawImage(image,0,0,96,96)
 data=ctx.getImageData(0,0,96,96).data
 }
 const bins=new Map()
 for(let i=0;i<data.length;i+=4){
 if(data[i+3]<100)continue
 const pixel=Array.from(data.slice(i,i+3))
 const key=pixel.map(v=>v>>5).join()
 if(!bins.has(key))bins.set(key,{pixel,count:0})
 bins.get(key).count++
 }
 const ranked=[...bins.values()].sort((a,b)=>b.count-a.count)
 if(!ranked.length)throw Error()
 const chosen=[]
 for(const threshold of [95,48,0]){
 for(const {pixel} of ranked){
 if(chosen.length===5)break
 if(chosen.every(p=>Math.hypot(...p.map((n,j)=>n-pixel[j]))>threshold))chosen.push(pixel)
 }}
 palette=chosen.map(rgb=>'#'+rgb.map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase())
 $('#colors').replaceChildren()
 palette.forEach((hex,i)=>{
 const btn=document.createElement('button')
 btn.style.background=hex
 const [r,g,b]=chosen[i]
 btn.style.color=.3*r+.59*g+.11*b>145?'black':'white'
 btn.textContent=hex
 btn.onclick=async()=>{
 try{await navigator.clipboard.writeText(hex);statusText.textContent='已复制 '+hex}
 catch{prompt('复制色值',hex)}
 }
 $('#colors').append(btn)
 })
 if(activeURL?.startsWith('blob:'))URL.revokeObjectURL(activeURL)
 activeURL=url
 dispatchEvent(new Event('newpalette'))
 $('#preview').style.backgroundImage='url("'+url+'")'
 statusText.textContent=''
 }catch{statusText.textContent='无法提取颜色，请选择另一张图片。'}
}
function loadWork(){
 const url=works[current][0]+'.webp'
 sample(url)
}
$('#next').onclick=()=>{current=(current+1)%works.length;loadWork()}
$('#upload').onclick=()=>$('input').click()
$('input').onchange=e=>{
 const file=e.target.files[0]
 if(file)sample(URL.createObjectURL(file))
 e.target.value=''
}
$('#save').onclick=()=>{
 if(!palette.length)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([':root {\n'+palette.map((hex,i)=>'  --ink-'+(i+1)+': '+hex+';').join('\n')+'\n}'],{type:'text/css'}))
 a.download='chroma.css';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
loadWork()
const skillLink=$('details a')
skillLink.href=URL.createObjectURL(new Blob([skillText],{type:'text/markdown;charset=utf-8'}))
skillLink.download='SKILL.md'


