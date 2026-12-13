// Geometry is calibrated in the coordinates of each original illustration.
;(()=>{
const {sin,cos,PI,exp}=Math, tau=PI*2
const sat=x=>Math.max(0,Math.min(1,x))
const smooth=x=>sat(x)**2*(3-2*sat(x))
const labels=['加速走片','拨动耳坠','按下快门','唤醒石像','放大瞳孔']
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
  const {lookX,lookY,pulse}=m
  const blink=Math.max(m.blink,i===2&&x<600?m.wink:0)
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
// The distance on the reel is measured in frames. Each station records
// [distance, xTop, yTop, xBottom, yBottom] in the 1672 x 941 artwork.
const runs=[
 // Back of the left loop. The shoulder cuts its right edge on a diagonal.
 [1,'M235 266H739L727 360L690 390L672 406L650 446L350 490H235Z',[
 [4.10,245,369,269,460],[4.48,261,342,283,454],[5,286,325,315,444],
 [5.5,340,303,359,419],[6,414,289,419,394],[6.5,479,287,484,383],
 [7,548,293,557,384],[7.5,608,306,616,393],[8,657,323,672,410],[8.7,733,359,744,441]]],
 // Behind the head and right sleeve.
 [1,'M1105 300H1599V528H1210L1174 441L1140 389L1120 358Z',[
 [8.94,1111,359,1123,459],[9.5,1154,341,1163,444],[10,1203,327,1209,434],
 [11,1280,313,1276,425],[11.5,1334,309,1321,426],[12,1390,310,1367,431],
 [12.5,1457,319,1433,448],[13,1515,337,1487,477],
 [13.47,1550,359,1516,507],[14,1569,399,1596,519]]],
 // Narrow return between jacket and forearm.
 [-1,'M1007 582L1078 577L1074 638L1034 613L1027 595Z',[
 [17.96,1002,582,991,693],[17.3,1084,574,1076,704]]],
 // Coming forward around the right-hand turn.
 [-1,'M1229 558L1260 538L1597 356L1620 734H1178L1187 676L1211 620Z',[
 [16.67,1226,566,1186,696],[16.35,1275,558,1234,702],[16,1318,548,1295,703],
 [15.5,1397,523,1382,690],[15,1473,490,1472,655],[14.65,1527,456,1538,608],
 [14.3,1561,422,1583,555],[14,1569,399,1596,519]]],
 // Left return folds in front of the left background run.
 [-1,'M231 337L250 370L276 395L463 491L475 497L415 519L373 550L263 492Z',[
 [4.1,245,369,269,460],[3.99,258,392,285,479],[3.82,286,410,313,499],
 [3.49,340,435,370,536],[3.06,415,469,425,560],[2.76,470,496,462,583]]],
 // Fold underneath the leading edge.
 [1,'M301 680H397Q380 727 382 754L320 740Z',[
 [2.57,315,699,317,705],[2.7,335,677,331,727],[2.97,395,671,381,753]]],
 // Foreground, masked exactly at the pink cuff and hand.
 [-1,'M288 471H1058L1028 760Q1032 772 1052 779Q1058 784 1052 800L1050 816Q1062 845 1053 870Q1059 895 1044 942H288Z',[
 [2.57,373,543,315,701],[2.41,396,520,335,690],[2.22,434,505,363,691],
 [2,464,497,393,697],[1.7,526,498,454,721],[1.38,611,514,535,767],
 [1,704,544,615,821],[.65,777,576,696,865],[.32,849,606,763,900],
 [0,897,630,842,934],[-.35,956,670,925,971],[-.70,1003,711,1001,1008],[-1,1038,769,1072,1046],[-1.25,1066,806,1118,1070]]]
]
// Each entry is a full illustration from the contact sheet. Negative
// indices use an existing hi-res portrait after the browser decodes it.
const negatives=[1,2,-2,-1,-4,3,4,5,6,7,8,9,10,11,12,13,14,0]
// Each row carries six frames and a guard frame at each end.
const cell=384,stockH=344,perRow=6,rows=negatives.length/perRow
const touchScreen=matchMedia('(pointer:coarse)')
// Affine mapping for a single textured triangle. Pad its clip by a small
// amount so the antialiased shared diagonals don't leave hairline cracks.
function triangle(g,image,A,B,C,P,Q,R,row){
 const [x,y]=P,X=Q[0]-x,Y=Q[1]-y,U=R[0]-x,V=R[1]-y
 const [u,v]=A,ux=B[0]-u,uy=B[1]-v,vx=C[0]-u,vy=C[1]-v
 const det=ux*vy-uy*vx
 if(Math.abs(det)<.001)return
 const a=(X*vy-U*uy)/det,b=(Y*vy-V*uy)/det,c=(U*ux-X*vx)/det,d=(V*ux-Y*vx)/det
 if(Math.abs(a*d-b*c)<.00001)return
 g.save()
 // Offset each edge independently, including the long diagonal.
 const sign=Math.sign(X*V-Y*U)
 const edge=(dx,dy)=>{const t=sign*.85/(Math.hypot(dx,dy)||1);return [dy*t,-dx*t]}
 const n=edge(X,Y),l=edge(U-X,V-Y),m=edge(-U,-V)
 g.beginPath()
 for(const [p,f,h] of [[P,m,n],[Q,n,l],[R,l,m]]){
  g.lineTo(p[0]+f[0],p[1]+f[1]);g.lineTo(p[0]+h[0],p[1]+h[1])
 }
 g.closePath()
 g.clip()
 g.transform(a,b,c,d,x-a*u-c*v,y-b*u-d*v)
 const left=Math.floor(u)-3,span=Math.ceil(Math.max(ux,vx))+7
 const height=image.height/rows
 g.drawImage(image,left,row*height,span,height,left,0,span,height)
 g.restore()
}
function sheet(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 return canvas
}
function makeRails(){
 const rail=sheet(cell,48),c=rail.getContext('2d')
 const silver=c.createLinearGradient(0,0,0,48)
 const chrome=['#170c1b','#ffc275','#fffde0','#bcaec9','#716e82','#63546b','#58495f','#655675','#857891','#ccc2cb','#fff6e6','#c7945b','#241022']
 chrome.forEach((col,i)=>silver.addColorStop(i/(chrome.length-1),col))
 c.fillStyle=silver;c.fillRect(0,0,cell,48)
 const bevel=c.createLinearGradient(0,7,0,41)
 bevel.addColorStop(0,'#381631');bevel.addColorStop(.14,'#fff1bc')
 bevel.addColorStop(.5,'#cf8c45');bevel.addColorStop(.92,'#fff7e6');bevel.addColorStop(1,'#4c1d2a')
 const hole=c.createLinearGradient(0,10,0,38)
 hole.addColorStop(0,'#0a0612');hole.addColorStop(1,'#31152b')
 for(let j=0;j<6;j++){
  const x=64*j+14
  c.beginPath()
  if(c.roundRect)c.roundRect(x,9,36,29,4)
  else c.rect(x,9,36,29)
  c.lineWidth=5;c.strokeStyle='#463049';c.stroke()
  c.lineWidth=3;c.strokeStyle=bevel;c.stroke()
  c.fillStyle=hole;c.fill()
  c.fillStyle='#edaf5280';c.fillRect(x+2,13,2,20)
 }
 return rail
}
function decoded(img){
 if(img.complete&&img.naturalWidth)return Promise.resolve(img)
 return new Promise((resolve,reject)=>{
  img.addEventListener('load',()=>resolve(img),{once:true})
  img.addEventListener('error',reject,{once:true})
 })
}
let stock,loadingStock=false,attempt=0
function loadStock(){
 if(loadingStock||stock)return
 loadingStock=true
 const art=new Image()
 art.src='cinema.webp'
 const rail=makeRails(),scratch=sheet(cell,stockH)
 const frames=new Map()
 // Keep the original printed reel visible until a complete sheet is ready.
 // Late portrait downloads can only replace an already filled aperture.
 function stamp(key,img){
  frames.set(key,img)
  if(!stock)return
  for(let row=0;row<rows;row++)for(let col=-1;col<=perRow;col++){
   const i=row*perRow+col
   const count=negatives.length
   for(let side=0;side<2;side++){
    const j=((side?-i-1:i)+2*count)%count
    const tile=negatives[j]
    if(key!==0&&key!==tile)continue
    // Only the front run uses the full-size reverse reel.
    const c=side?stock[1].getContext('2d'):scratch.getContext('2d')
    const left=(col+1)*cell,top=row*stockH
    const sx=side?left:0,sy0=side?top:0
    c.save();c.translate(sx,sy0)
    c.fillStyle='#170b19';c.fillRect(0,0,cell,stockH)
    const q=tile>=0?tile:({[-1]:15,[-2]:6,[-4]:8})[tile]
    // The master grid is 4 x 4. Exclude the two-pixel print bleed.
    const w=art.naturalWidth/4,h=art.naturalHeight/4
    c.drawImage(art,q%4*w+4,Math.floor(q/4)*h+3,w-8,h-6,4,47,376,250)
    const photo=tile<0&&frames.get(tile)
    if(photo){
     const sw=Math.min(photo.naturalWidth,photo.naturalHeight*1.48)
     const sh=sw*250/376
     const sy=(photo.naturalHeight-sh)*(tile===-4?.5:.12)
     c.imageSmoothingQuality='high'
     c.drawImage(photo,(photo.naturalWidth-sw)/2,sy,sw,sh,4,47,376,250)
    }
    c.drawImage(rail,0,0)
    c.translate(0,stockH);c.scale(1,-1);c.drawImage(rail,0,0)
    c.restore()
    // Pre-filter small, distant frames once to avoid flickering line work.
    const far=stock[side+2].getContext('2d')
    far.imageSmoothingQuality='high'
    far.drawImage(c.canvas,sx,sy0,cell,stockH,left/2,top/2,cell/2,stockH/2)
   }
  }
 }
 for(const k of [1,2,4]){
  const photo=cards[k].querySelector('img')
  photo.loading='eager'
  decoded(photo).then(()=>stamp(-k,photo)).catch(()=>{})
 }
 decoded(art).then(()=>{
  stock=[0,1,2,2].map(d=>d?sheet((perRow+2)*cell/d,rows*stockH/d):null)
  stamp(0,art)
  wake()
 }).catch(()=>{
  stock=null;loadingStock=false
  if(++attempt<=2)setTimeout(loadStock,1000*attempt)
 })
}
function compileRun([dir,clip,points],index){
 const strip=[]
 for(let j=0;j<points.length-1;j++){
  const a=points[Math.max(j-1,0)],b=points[j],c=points[j+1],d=points[Math.min(j+2,points.length-1)]
  const n=Math.ceil(Math.max(Math.abs(c[0]-b[0])*10,Math.hypot(c[1]-b[1],c[2]-b[2])/19))
  for(let k=0;k<n;k++){
   const u=k/n,v=1-u
   const xy=i=>b[i]+(c[i]-b[i])*smooth(u)+.5*u*v*((c[i]-a[i])*v-(d[i]-b[i])*u)
   strip.push([dir*(v*b[0]+u*c[0]),[xy(1),xy(2)],[xy(3),xy(4)]])
  }
 }
 const [s,x,y,X,Y]=points[points.length-1]
 strip.push([dir*s,[x,y],[X,Y]])
 const shape=new Path2D()
 strip.forEach(([,p])=>shape.lineTo(...p))
 for(let k=strip.length-1;k>=0;k--)shape.lineTo(...strip[k][2])
 shape.closePath()
 const bands=new Path2D()
 for(const [start,end] of [[0,.14],[.86,1]]){
  const at=([,p,q],u)=>[p[0]+u*(q[0]-p[0]),p[1]+u*(q[1]-p[1])]
  bands.moveTo(...at(strip[0],start))
  strip.forEach(point=>bands.lineTo(...at(point,start)))
  for(let i=strip.length-1;i>=0;i--)bands.lineTo(...at(strip[i],end))
  bands.closePath()
 }
 return {strip,dir,mask:new Path2D(clip),shape,bands,near:index===runs.length-1}
}
const tracks=runs.map(compileRun)
const drive={prev:0,distance:0,boost:0}
function transport(g,m){
 if(!stock)return
 const dt=Math.min(.075,Math.max(0,(m.now-drive.prev)/1000))
 drive.prev=m.now
 drive.distance=(drive.distance+dt*(.51+drive.boost))%negatives.length
 drive.boost*=exp(-dt*1.15)
 for(const {strip,dir,mask,shape,bands,near} of tracks){
  const image=stock[near?1:dir===1?2:3]
  const pitch=near?cell:cell/2
  g.save();g.clip(mask);g.clip(shape)
  g.imageSmoothingQuality='low'
  for(let j=1;j<strip.length;j++){
   const [s,p,r]=strip[j-1],[next,q,t]=strip[j]
   const phase=(s-dir*drive.distance+negatives.length*2)%negatives.length
   const row=Math.floor(phase/perRow),height=image.height/rows
   const u=pitch*(1+phase-row*perRow),v=u+(next-s)*pitch
   const A=[u,0],B=[v,0],C=[v,height],D=[u,height]
   triangle(g,image,A,B,C,p,q,t,row);triangle(g,image,A,C,D,p,t,r,row)
  }
  // Keep the light fixed in space as the emulsion rolls past.
  const a=strip[0][1][0],b=strip[strip.length-1][1][0]
  const light=g.createLinearGradient(a,0,b,0)
  ;[[0,'#1c052a65'],[.09,'#94045415'],[.17,'#fffdf83d'],[.215,'#ffeeb120'],[.3,'#15051817'],[.51,'#fff7ec00'],[.54,'#fff9fa22'],[.58,'#ffcbcd06'],[.83,'#36133911'],[1,'#31002f46']].forEach(([u,c])=>light.addColorStop(u,c))
  g.fillStyle=light;g.fill(shape)
  // Strong specular reflections belong on the silver edges, keeping ink crisp.
  g.save()
  g.clip(bands)
  const gloss=g.createLinearGradient(a,0,b,0)
  for(const z of [.09,.19,.4,.55,.8,.94]){
   gloss.addColorStop(z-.038,'#ff96dc00')
   gloss.addColorStop(z-.012,'#ffeafa77')
   gloss.addColorStop(z,'#ffffffec')
   gloss.addColorStop(z+.012,'#ffecff88')
   gloss.addColorStop(z+.038,'#f668b400')
  }
  g.fillStyle=gloss;g.fill(shape)
  g.restore()
  g.strokeStyle='#311329';g.lineWidth=2.6;g.stroke(shape)
  g.restore()
  const f=(.15*m.time+strip[0][0]+36)%1
  const [,pt]=strip[Math.floor(f*(strip.length-1))]
  shine(g,pt[0],pt[1]+4,dir===1?20:31,sin(PI*f)**6)
 }
 shine(g,704,557,53,.56+.43*cos(m.time*3))
 shine(g,382,474,27,.49+.42*sin(m.time*2))
}

// Expression cues are staggered: brow, glance, cheek and mouth don't peak together.
function expression(g,m){
 const i=m.id
 if(i>3)return
 const t=m.age%(6.9+i*.63)
 const cue=(a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)))
 const brow=cue(.03,.29,.64,1.52)+.46*cue(3.7,4.1,4.35,5.25)
 const smile=cue(.34,.89,1.69,2.93)+.52*cue(4.16,4.66,4.85,5.8)
 const breath=cue(.19,.5,.8,1.4)+.54*cue(3.1,3.76,3.93,4.81)
 m.wink=cue(.12,.24,.47,.68)
 m.blink=Math.max(m.blink,smile*[.31,.22,.23,.18][i])
 g.save()
 g.lineJoin='round';g.lineCap='round'
 const ink='#170919'
 const draw=(d,color)=>path(g,d,color)
 const tint=(x,y,r,core,rim)=>{
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,core);grad.addColorStop(1,rim);return grad
 }
 if(i===0){
  if(brow>0){
   g.globalAlpha=sat(5*brow)
   const b=brow*8
   draw('M867 84L877 67L925 71L927 81Q904 73 880 77Z',tint(895,72,30,'#fbd4bf','#bc7b68'))
   draw('M867 85L879 '+(69-b)+' Q903 '+(70-b)+' 927 73L928 80Q907 '+(75-b)+' 880 '+(75-b)+'Z','#120b0f')
   draw('M878 '+(65-b)+' Q893 '+(61-b)+' 909 67Q893 '+(63-b)+' 878 '+(65-b),'#9d5945')
  }
  if(smile>0){
   g.globalAlpha=sat(4*smile)
   const x=939-4*smile,y=137-9*smile
   draw('M933 132L949 124L957 129L947 139L935 140Z',tint(944,130,16,'#ffd2bc','#ffdaca'))
   draw('M'+x+' '+y+' Q948 '+(129-7*smile)+' 955 119L961 124L949 133Z','#a85548')
   draw('M'+x+' '+y+' Q950 129 959 123Q969 123 976 132Q964 126 957 '+(127+3*smile)+'Q944 135 '+x+' '+y,ink)
   draw('M'+(x+3)+' '+(y+.5)+' Q953 124 960 125L969 127Q954 '+(126+6*smile)+' '+(x+3)+' '+(y+.5),'#fff2da')
   draw('M'+(x+1)+' '+(y-3)+' q-3 3 0 8 q-5 -5 0 -8','#a25e4d')
   draw('M883 106 Q902 '+(105+smile*4)+' 912 101Q900 112 883 106','#963a355c')
  }
 }else if(i===1){
  if(brow>0){
   const b=10*brow
   g.globalAlpha=sat(3*brow)
   const skin=g.createLinearGradient(610,410,760,434)
   skin.addColorStop(0,'#e7afa8');skin.addColorStop(.52,'#dda1a4');skin.addColorStop(.94,'#62326b')
   draw('M566 466Q618 378 668 392Q739 400 800 421L788 450Q703 406 664 405Q622 395 566 466',skin)
   draw('M582 454 Q620 '+(382-b)+' 671 '+(396-b)+' Q735 '+(406-b)+' 785 412L796 445Q717 '+(407-b)+' 665 '+(402-b)+' Q625 '+(393-b)+' 582 454','#24132b')
   for(let j=0;j<14;j++)draw('M'+(671+j*8)+' '+(399-b+j*1.25)+'l-11 -9 15 10 5 13Z','#1c0a26')
  }
  if(smile+breath>0){
   g.globalAlpha=sat(3*(smile+breath))
   const x=863-smile*10,y=649-smile*17,k=breath*12
   draw('M854 642L891 619L891 650L856 654Z',tint(867,646,23,'#dc959b','#ebafb200'))
   draw('M'+x+' '+y+' Q885 '+(630-smile*7)+' 910 604L935 616L885 646Z',tint(895,620,41,'#adbb07','#2a210a'))
   draw('M'+x+' '+y+' C883 '+(646-smile*13)+' 928 604 945 617Q975 622 986 '+(648+k*.3)+'Q957 '+(623+k)+' 927 '+(630+k)+' Q876 660 '+x+' '+y,ink)
   draw('M'+(x+5)+' '+(y+2)+' Q915 '+(615+k)+' 941 '+(626+k)+' Q981 '+(627+k)+' 1004 675 Q963 '+(657+k)+' 913 '+(652+k*.5)+' Q873 '+(654-11*smile)+' '+(x+5)+' '+(y+2),tint(929,635+k,75,'#f6ff22','#839500'))
   for(let j=0;j<20;j++){
    const a=(j-10)/10
    draw('M'+(891+4*j)+' '+(631+a*a*10+k)+' q1 7 5 15l-2 -9Z','#767413')
   }
   draw('M917 '+(637+k)+'q10 -7 22 -3q-10 9 -22 3','#fff')
   draw('M'+x+' '+(y-6)+' q-5 3 0 12 q-8 -9 0 -12','#702451')
  }
 }else if(i===2){
  const x=548-8*smile,y=356-19*smile
  if(brow>0){
   g.globalAlpha=sat(4*brow)
   draw('M474 205 Q516 '+(132-brow*18)+' 566 '+(189-brow*9)+'L609 220Q552 '+(186-brow*16)+' 533 '+(180-brow*11)+' Q500 186 474 205',ink)
  }
  if(smile+breath>0){
   g.globalAlpha=sat(4*(smile+breath))
   draw('M540 347L554 342L574 364L545 364Z','#ff9e66')
   draw('M'+x+' '+y+' Q565 '+(344-smile*18)+' 606 322 L607 347L573 356Z',tint(580,335,53,'#e50d63','#430929'))
   for(let j=0;j<10;j++)draw('M'+(559+j*4)+' '+(347-j*.83-smile*9)+'l8 -10 -5 10Z','#330221')
   draw('M'+x+' '+y+' Q571 '+(342-13*smile)+' 627 340Q674 350 689 390Q624 '+(348+17*breath)+' 575 '+(354+8*breath)+' Q554 362 '+x+' '+y,ink)
   draw('M'+(x+7)+' '+(y+4)+' Q602 '+(331+8*breath)+' 631 '+(344+4*breath)+' Q668 352 677 '+(376+8*breath)+' Q628 '+(346+14*breath)+' 590 '+(351+5*breath)+'Z','#ffebd9')
   draw('M'+x+' '+(y-5)+' q-5 5 1 16 q-10 -7 -1 -16','#6e2734')
   draw('M491 248Q518 '+(272+smile*8)+' 543 270Q509 276 491 248','#7720208c')
  }
 }else if(i===3&&smile>0){
  const y=371-10*smile
  g.globalAlpha=sat(smile*2)
  draw('M916 364L950 361L941 375L917 376Z','#f380a3')
  draw('M915 '+y+' Q930 '+(364-6*smile)+' 968 347L984 355L946 369Z','#a01b46')
  draw('M913 '+y+' Q930 '+(375-8*smile)+' 962 355Q985 343 1011 368Q972 352 953 365Q925 381 913 '+y,ink)
  draw('M911 '+(y-6)+'q-4 9 8 16q-16 -6 -8 -16','#96204b')
 }
 g.restore()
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
   loadStock()
  }
 }
 function draw(now){
  const w=image.naturalWidth,h=image.naturalHeight
  if(!w||!image.complete)return
  if(!started){
   started=true;activate()
   canvas.width=w;canvas.height=h
  }
  if(now-last<(touchScreen.matches?31:15.5))return
  const step=Math.min(.07,(now-last)/1000)
  last=now
  state.now=now;state.time+=step
  const t=state.time
  state.age=Math.max(0,(now-trigger)/1000)
  const rect=el.getBoundingClientRect()
  const [x,y]=irisData[id][0].slice(10,12)
  const active=now-inputTime<2000
  const aimX=active?Math.tanh((mouseX-rect.left-rect.width*x/w)/(rect.width*.32)):[.63,-.7,.11,.74,-.49][(Math.floor(t*.83)+id)%5]
  const aimY=active?Math.tanh((mouseY-rect.top-rect.height*y/h)/(rect.height*.38)):.58*sin(t*1.41+id)
  state.lookX+=(aimX-state.lookX)*(1-exp(-step*13))
  state.lookY+=(aimY-state.lookY)*(1-exp(-step*13))
  const cycle=(t+id*.11)%(3.91+id*.13)
  const blinkTime=state.age<.9?state.age-(id===2?.25:.38):cycle-1.91
  state.blink=id===4||id===2&&state.age<.9?0:smooth(blinkTime/.098)*(1-smooth((blinkTime-.112)/.165))
  state.pulse=smooth(state.age/.28)*(1-smooth((state.age-.47)/.84))
  g.clearRect(0,0,w,h)
  scene(g,state)
  expression(g,state)
  for(const paintEye of eyeFns)paintEye(g,state)
 }
 return {draw,activate,canvas,id}
}
let mouseX=0,mouseY=0,inputTime=-5000
function track(e){mouseX=e.clientX;mouseY=e.clientY;inputTime=performance.now()}
addEventListener('pointermove',track,{passive:true})
addEventListener('pointerdown',track,{passive:true})
// The index only allocates one animated preview at a time.
const archive=document.getElementById('archive')
let preview
window.previewPortrait=(el,id)=>{
 if(preview?.id===id)return
 preview?.canvas.remove()
 preview=el?prepare(el,id):null
 wake()
}
archive.addEventListener('close',()=>window.previewPortrait(null))
function render(now){
 request=0
 if(!enabled||document.hidden)return
 if(modal.open){
  if(!large||!viewer.contains(large.canvas))return
  large.draw(now)
 }else if(archive.open){
  preview?.draw(now)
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
 if(large.id===0)drive.boost=2.15
 large.activate();wake()
 if(!reduce.matches&&gesture.animate)gesture.animate([{transform:'translateX(-50%) scale(.94)'},{transform:'translateX(-50%) scale(1)'}],{duration:240})
}
animate.onclick=()=>mode(!enabled)
modal.addEventListener('close',()=>{large=null;wake()})
function resume(){
 if(document.hidden)return
 cancelAnimationFrame(request);request=0
 if(enabled&&(large?.id===0||preview?.id===0||shown.has(items[0])))loadStock()
 wake()
}
document.addEventListener('visibilitychange',resume)
addEventListener('pageshow',resume)
addEventListener('online',resume)
document.querySelector('#layout').addEventListener('click',wake)
if(reduce.addEventListener)reduce.addEventListener('change',()=>mode(!reduce.matches))
mode(enabled)
})()
