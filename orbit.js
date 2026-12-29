(()=>{
const $=id=>document.getElementById(id), canvas=$('orb'),ctx=canvas.getContext('2d'),lab=!!$('studio')
const names=['TV','YouTube','Facebook','Instagram','Print','Radio'],colors=['#354fd1','#e35127','#128a83','#b3397c','#937110','#7350ba']
const {sin,cos,PI,sqrt,abs,max,min,round}=Math,rad=PI/180,clamp=(x,a,b)=>min(b,max(a,x))
const base=[[60,-47,31],[40,10,52],[25,48,-9],[32,3,-41],[12,-118,-22],[22,129,27]]
function preset(k){
 const points=base.map(r=>r.slice())
 if(k===1||k===2||k===4){
 points.forEach((r,i)=>{if(i>1||k===4&&i===1)r[0]=0})
 points[1]=[k===4?0:40,k===2?75:4,k===2?-25:38]
 }
 return [k===3?0:38,...points.flat()]
}
let state=preset(0),active=0,yaw=0,pitch=0,showCloud=true,showEdges=true,W,H,R,dots=[],gesture,stage=0
function explainAngle(related){
 const select=$('partner')
 if(select.dataset.active!==String(active)){
  const old=select.value
  select.replaceChildren(...related.map(([b])=>new Option(b.name,b.i)))
  if(old!==''&&+old!==active)select.value=old
  select.dataset.active=active
  select.onchange=()=>draw()
  $('anchorName').textContent=names[active]
 }
 const [b,value]=related.find(([b])=>b.i===+select.value)
 const alignment=clamp(dot(dots[active].v,b.v),-1,1)
 const angle=Math.acos(alignment)/rad
 const ref=alignment*state[0]/100
 $('angleMark').style.left=angle/1.8+'%'
 $('angleRead').textContent=angle.toFixed(1)+'° at the centre'
 const reason=!state[0]?'Shared coherence is zero, switching off all pair effects.':
 !b.p||!dots[active].p?'One channel contributes zero, so this pair adds nothing.':
 abs(alignment)<1e-9?'The arrows are perpendicular, so the pair adds nothing.':
 alignment>0?'The arrows point less than a right angle apart, so the channels reinforce each other.':
 'The angle exceeds a right angle, so the channels partly offset each other.'
 $('angleEffect').textContent=reason+' Reference coherence is '+ref.toFixed(3)+'. In week '+$('week').value+', this pair contributes '+signed(value)+' response units beyond the sum of its individual effects.'
}
const history=[],future=[],snapshot=()=>state.slice(),signed=n=>(n>0.049?'+':'')+(abs(n)<.05?0:n).toFixed(1)
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
function vector(l,b){return [sin(l)*cos(b),sin(b),cos(l)*cos(b)]}
function rotate([x,y,z],inverse=false){
 if(inverse){
 const v=y*cos(pitch)+z*sin(pitch),w=z*cos(pitch)-y*sin(pitch)
 return [x*cos(yaw)-w*sin(yaw),v,w*cos(yaw)+x*sin(yaw)]
 }
 const u=x*cos(yaw)+z*sin(yaw),w=z*cos(yaw)-x*sin(yaw)
 return [u,y*cos(pitch)-w*sin(pitch),w*cos(pitch)+y*sin(pitch)]
}
function project(v){const [x,y,z]=rotate(v);return [W/2+x*R,H/2-y*R,z]}
const cloud=Array.from({length:3800},(_,i)=>vector(i*2.39996323,Math.asin(2*i/3800-1)))
function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill()}
const env=lab?environmentLab(draw,names):null
function draw(){
 if(!R)return
 ctx.clearRect(0,0,W,H)
 const cx=W/2,cy=H/2
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,R)
 glow.addColorStop(0,'#fcfbf6');glow.addColorStop(.85,'#ebedf9');glow.addColorStop(1,'#dadeee')
 circle(cx,cy,R,glow)
 if(showCloud)for(const v of cloud){
 const [x,y,z]=project(v)
 ctx.fillStyle=z<0?'#65599121':'#3c49a55c'
 const d=1+z*.6
 ctx.fillRect(x,y,d,d)
 }
 ctx.lineWidth=.75;ctx.strokeStyle='#50598130'
 for(let i=-5;i<6;i++){
 ctx.beginPath()
 for(let j=0;j<=100;j++){
 const t=j*PI/50
 const v=i<0?vector(t,(i+3)*PI/7):vector(i*PI/6,t)
 const [x,y]=project(v);ctx.lineTo(x,y)
 }
 ctx.stroke()
 }
 dots=names.map((name,i)=>{
 const a=1+i*3,v=vector(state[a+1]*rad,state[a+2]*rad),[x,y,z]=project(v)
 return {i,name,v,x,y,z,p:state[a],color:colors[i]}
 })
 let sum=0,extra=0,related=[]
 for(const a of dots){
 sum+=a.p
 for(const b of dots.slice(a.i+1)){
 const reference=2*sqrt(a.p*b.p)*dot(a.v,b.v)*state[0]/100
 const value=env?env.apply(a.i,b.i,reference):reference
 extra+=value
 const chosen=a.i===active||b.i===active
 if(chosen)related.push([a.i===active?b:a,value])
 if(!showEdges||abs(value)<.05)continue
 const tone=value>0?'#354fd1':'#df5026'
 ctx.strokeStyle=tone;ctx.globalAlpha=lab&&!chosen?.22:.68
 ctx.lineWidth=1+min(5,abs(value)/9)
 ctx.beginPath();ctx.moveTo(a.x,a.y)
 ctx.quadraticCurveTo(cx*.45+.275*(a.x+b.x),cy*.45+.275*(a.y+b.y),b.x,b.y);ctx.stroke()
 ctx.globalAlpha=1
 }}
 const labels=[]
 for(const a of [...dots].sort((a,b)=>b.z-a.z)){
 if(!a.p&&!lab)continue
 const {x,y,color,i}=a,r=6+sqrt(a.p)*.96
 circle(x,y,r+7,color+'24');circle(x,y,r+2,'white');circle(x,y,r,a.p?color:'#aaa')
 if(i===active&&lab){ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,r+6,0,7);ctx.stroke()}
 ctx.font='bold '+(W<450?11:13)+'px Arial'
 const str=a.name+' '+a.p,w=ctx.measureText(str).width+16
 const right=x+r+7,leftSide=x-w-r-7
 const options=[[right,y-12],[leftSide,y-12]]
 if(x<cx)options.reverse()
 for(let k=0;k<5;k++)for(const sign of [-1,1])options.push([clamp(x-w/2,1,W-w-1),y-12+sign*(r+19+k*25)])
 const [left,top]=options.find(([l,t])=>l>0&&l+w<W&&t>=0&&t+24<=H&&
 !labels.some(([u,v,b])=>l<u+b&&l+w>u&&abs(t-v)<25)&&
 !dots.some(b=>(lab||b.p)&&b.x>l-17&&b.x<l+w+17&&abs(b.y-t-12)<29))||options[2]
 labels.push([left,top,w])
 ctx.fillStyle='#fffef9ef';ctx.beginPath();ctx.roundRect(left,top,w,24,8);ctx.fill()
 ctx.fillStyle='#19223c';ctx.fillText(str,left+8,top+16)
 }
 env?.render()
 $('sum').textContent=sum;$('extra').textContent=signed(extra);$('combined').textContent=(sum+extra).toFixed(1)
 $('extra').style.color=extra<0?'#c5422a':'#354fd1'
 if(lab)$('mini').textContent='Combined: '+(sum+extra).toFixed(1)+'  /  Interaction: '+signed(extra)
 if(lab&&$('partner'))explainAngle(related)
 if(lab)$('pairs').innerHTML=related.map(([b,v])=>'<div class="row"><div>'+b.name+'</div><span style="width:'+min(42,abs(v)*1.4)+'%;background:'+(v<0?'#df5026':'#354fd1')+'"></span><b>'+signed(v)+'</b></div>').join('')
}
new ResizeObserver(()=>{
 W=canvas.clientWidth;H=canvas.clientHeight;R=min(W*.397,H*.438)
 const d=min(devicePixelRatio,2);canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);draw()
}).observe(canvas)
function update(){
 if(lab){
 $('selected').textContent=names[active];$('pairTitle').textContent=names[active]+' pair effects'
 Array.from($('chips').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===active))
 fields.forEach((id,i)=>{
 const val=state[i===3?0:active*3+1+i]
 $(id).value=val;$(id+'Out').textContent=val+(['','°','°','%'][i])
 })
 const k=[0,1,2,3].findIndex(i=>String(preset(i))===String(state))
 $('preset').selectedIndex=k<0?4:k
 $('undo').disabled=!history.length;$('redo').disabled=!future.length
 $('notice').textContent=''
 }
 draw()
}
function save(old){
 if(String(old)!==String(state)){
 history.push(old);if(history.length>80)history.shift();future.length=0
 if(location.hash)window.history.replaceState(null,'',location.pathname)
 }
 update()
}
function pos(e){const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
canvas.onpointerdown=e=>{
 if(gesture)return
 const [x,y]=pos(e),hit=lab&&dots.find(a=>Math.hypot(x-a.x,y-a.y)<24)
 gesture={id:e.pointerId,x,y,yaw,pitch,old:snapshot(),hit}
 if(hit){active=hit.i;update()}
 canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(!gesture||gesture.id!==e.pointerId)return
 const [x,y]=pos(e),dx=x-gesture.x,dy=y-gesture.y
 if(gesture.hit){
 const a=gesture.hit,u=(a.x+dx-W/2)/R,v=(H/2-a.y-dy)/R,d=max(1,Math.hypot(u,v))
 const [l,b,z]=rotate([u/d,v/d,Math.sign(a.z||1)*sqrt(max(0,1-u*u-v*v))],true)
 state[active*3+2]=round(Math.atan2(l,z)/rad);state[active*3+3]=clamp(round(Math.asin(clamp(b,-1,1))/rad),-85,85)
 update()
 }else{
 yaw=gesture.yaw+dx*.009;pitch=clamp(gesture.pitch+dy*.009,-1.55,1.55);draw()
 }}
canvas.onlostpointercapture=()=>{if(gesture?.hit)save(gesture.old);gesture=null}
const fields=['power','angle','height','coupling']
if(lab){
 const mini=document.createElement('div');mini.id='mini';$('controls').prepend(mini)
 const narrow=matchMedia('(max-width:850px)')
 const resize=()=>mini.hidden=!narrow.matches
 narrow.addEventListener('change',resize);resize()
 function readMix(){
 const hash=location.hash.slice(1).split(';')[0].split(',').map(Number)
 if(hash.length===19&&hash.every((v,i)=>Number.isInteger(v)&&(i%3===2?abs(v)<=180:i&&i%3===0?abs(v)<=85:v>=0&&v<=100)))return hash
 return preset(0)
 }
 state=readMix()
 addEventListener('hashchange',()=>{
 state=readMix();active=yaw=pitch=0;history.length=future.length=0;update()
 })
 names.forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name;b.style.setProperty('--dot',colors[i]);b.onclick=()=>{active=i;update()};$('chips').append(b)
 })
 fields.forEach((id,i)=>{
 let before
 $(id).oninput=()=>{before??=snapshot();state[i===3?0:active*3+1+i]=+$(id).value;update()}
 $(id).onchange=()=>{if(before)save(before);before=null}
 })
 function setMix(next){const old=state;state=next;active=0;save(old)}
 $('preset').onchange=()=>setMix(preset($('preset').selectedIndex))
 $('undo').onclick=()=>{future.push(snapshot());state=history.pop();update()}
 $('redo').onclick=()=>{history.push(snapshot());state=future.pop();update()}
 $('homeView').onclick=()=>{pitch=yaw=0;draw()}
 $('startOver').onclick=()=>{pitch=yaw=0;setMix(preset(0))}
 $('shuffle').onclick=()=>setMix([state[0],...names.flatMap(()=>[round(Math.random()*70+10),round(Math.random()*360-180),round(Math.random()*130-65)])])
 $('cloud').onclick=()=>{$('cloud').setAttribute('aria-pressed',showCloud=!showCloud);draw()}
 $('edges').onclick=()=>{$('edges').setAttribute('aria-pressed',showEdges=!showEdges);draw()}
 $('copy').onclick=async()=>{
 const url=location.href.split('#')[0]+'#'+state.join(',')+env.share()
 try{await navigator.clipboard.writeText(url);$('notice').textContent='Mix link copied. Open it to restore these settings.'}
 catch{$('notice').textContent='Copy this link: '+url}
 }
 update()
}else{
 const chapters=Array.from(document.querySelectorAll('#journey article'))
 let frame
 function transition(target){
 cancelAnimationFrame(frame)
 const start=performance.now(),from=snapshot()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){state=target;draw();return}
 function tick(now){
 const f=clamp((now-start)/460,0,1),progress=f*f*(3-2*f)
 state=target.map((v,j)=>round(from[j]+(v-from[j])*progress))
 draw()
 if(f<1)frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
 }
 function scrollStory(){
 const mobile=innerWidth<=850
 const point=innerHeight*(mobile?.72:.5)
 let i=0
 chapters.forEach((a,j)=>{if(a.getBoundingClientRect().top<=point)i=j})
 if(stage!==i){
 stage=i;transition(preset([0,4,1,2,0][i]));yaw=pitch=0
 $('storyCap').textContent=['Drag to orbit / Simulated response units','01 / TV alone','02 / Reinforcing pair','03 / Offsetting pair','04 / Six channels, fifteen pairs'][i]
 draw()
 }}
 addEventListener('scroll',scrollStory,{passive:true});scrollStory()
}
})()
