// Weekly 07C kernel. The globe supplies illustrative reference pair effects.
function environmentLab(redraw,names){
 const get=id=>document.getElementById(id)
 const fields=['cpi','gdp','fest','rain'],q=names.map((_,i)=>(2*i-5)/Math.sqrt(35/3))
 const presets=[[0,0,2,0],[0,0,0,2],[2,-1,0,0],[0,2,0,0],[0,0,0,0]]
 const initial=[...presets[0],0,-1]
 let values=initial.slice(),timer,base=[]
 const week=()=>values[4]
 const pairs=[]
 names.forEach((name,i)=>names.slice(i+1).forEach((other,k)=>{
 const j=i+1+k
 get('watch').add(new Option(name+' × '+other,pairs.length))
 pairs.push([i,j])
 }))
 function restore(){
 const a=location.hash.split(';')[1]?.split(',').map(Number)
 values=a?.length===6&&a.every((v,i)=>Number.isFinite(v)&&(i<4?Math.abs(v)<=2:Number.isInteger(v)&&(i===4?v>=0&&v<=24:v>=-1&&v<15)))?a:initial.slice()
 }
 restore()
 const rate=v=>Math.log1p(Math.exp(-.6+.7*v[0]-.4*v[1]+.3*v[2]+.2*v[3]))
 function series(i,j,shock){
 const d=(q[i]-q[j])**2,steady=Math.exp(-rate(presets[4])*d),changed=Math.exp(-rate(values)*d)
 const a=[1]
 for(let t=1;t<=24;t++)a.push(.2+.8*a[t-1]*(shock&&t>=7&&t<=12?changed:steady))
 return a
 }
 let factors=[]
 get('sendTime').onclick=async()=>{
 stop()
 await get('copy').onclick()
 get('timeNotice').textContent=get('notice').textContent
 }
 function sync(){
 const current=week()>=7&&week()<=12?values:presets[4]
 const eta=-.6+.7*current[0]-.4*current[1]+.3*current[2]+.2*current[3]
 equations.render(get('liveRate'),week()===0?'Week 0 uses the reference mix before any attenuation.':'Week '+week()+' · Scenario index and rate$$\\eta_t='+eta.toFixed(2)+',\\qquad\\lambda_t\\approx '+rate(current).toFixed(3)+'$$')
 factors=pairs.map(([i,j])=>[series(i,j,true),series(i,j,false)])
 fields.forEach((id,i)=>{get(id).value=values[i];get(id+'N').value=(values[i]>0?'+':'')+values[i].toFixed(1)})
 get('watch').value=values[5];get('week').value=week()
 get('timeNotice').textContent=''
 get('clock').textContent='Week '+week()+' / 24'
 get('goTime').textContent='Environment · Week '+week()+' ↓'
 get('scenario').value=presets.findIndex(p=>p.every((v,i)=>v===values[i]))
 }
 const format=n=>(Math.abs(n)<.005?0:n).toFixed(2)
 function render(){
 const series=[0,1].map(k=>Array.from({length:25},(_,t)=>base.reduce((s,b,i)=>s+(values[5]===-1||i===values[5]?b*factors[i][k][t]:0),0)))
 const [a,b]=series,t=week(),lo=Math.min(...a,...b),hi=Math.max(...a,...b)
 const pad=Math.max((hi-lo)*.12,.01),x=i=>60+528*i/24,y=v=>190-165*(v-lo+pad)/(hi-lo+2*pad)
 const path=r=>r.map((v,i)=>(i?'L':'M')+x(i)+' '+y(v)).join(' ')
 get('trace').innerHTML='<rect x="203" y="15" width="132" height="185" fill="#fce3d6"/>'+
 [hi,(hi+lo)/2,lo].map((v,i)=>hi===lo&&i?'':'<path stroke="#cecec8" d="M60 '+y(v)+'H588"/><text text-anchor="end" x="53" y="'+(y(v)+4)+'">'+format(v)+'</text>').join('')+
 [0,4,8,12,16,20,24].map(i=>'<text text-anchor="middle" x="'+x(i)+'" y="222">'+i+'</text>').join('')+
 '<path fill="none" stroke="#c5422a" stroke-width="3.5" d="'+path(a)+'"/><path fill="none" stroke="#354fd1" stroke-width="2.5" stroke-dasharray="6 5" d="'+path(b)+'"/><path stroke="#19223c" d="M'+x(t)+' 10V200"/>'+
 [a,b].map((r,i)=>'<circle cx="'+x(t)+'" cy="'+y(r[t])+'" r="'+(i?4:7)+'" fill="'+(i?'#354fd1':'#c5422a')+'"/>').join('')
 get('changed').textContent=format(a[t]);get('steady').textContent=format(b[t]);get('difference').textContent=format(a[t]-b[t])
 const pair=values[5]>=0, label=pair?get('watch').selectedOptions[0].text:'All 15 pairs'
 const gap=a[t]-b[t],equal=Math.abs(gap)<.005
 const rateGap=rate(values)-rate(presets[4])
 const event=['Festival activity','Heavy rainfall','The inflation and slower growth scenario','Faster GDP growth','Typical conditions'][+get('scenario').value]||'Your combination of inputs'
 const gapText=equal?(gap===0?'same interaction':'gap below 0.005 units'):format(Math.abs(gap))+' units '+(gap<0?'below':'above')+' Normal'
 get('reading').textContent=label+' · Week '+t+' · '+gapText
 const magnitude=Math.abs(a[t])
 const meaning=magnitude<.005?'The net interaction rounds to zero.':(pair?'Together, these channels ':'Across the mix, the 15 pair effects together ')+(a[t]>0?'add ':'subtract ')+format(magnitude)+' units '+(a[t]>0?'on top of':'from')+' the individual contributions.'
 let why
 if(t<7)why='Both lines match because the changed conditions start in week 7. Move to week 12 to see the end of the shaded period.'
 else if(lo===hi)why='There is no interaction to attenuate. Check the channel contributions and shared coherence on the globe.'
 else if(Math.abs(rateGap)<1e-10)why='These settings give the same attenuation rate as Normal, so the lines overlap.'
 else if(t>12)why=equal?'The gap has narrowed to less than 0.005 units since typical conditions returned.':'Typical conditions returned in week 13. Each week inherits part of the previous interaction, so the gap closes gradually.'
 else {
  why=event+(rateGap>0?' increases attenuation in this simulation, so less of last week’s interaction survives.':' reduces attenuation in this simulation, so more of last week’s interaction survives.')
  if(!pair)why+=' Positive and negative pair effects can cancel. Select one pair to see its contribution.'
  else if(!equal)why+=a[t]>0?(gap<0?' The ads still reinforce each other, but less strongly.':' The ads reinforce each other more strongly.'):(gap>0?' The pair offsets less of the individual response, so the line rises toward zero.':' The pair cancels more of the individual response.')
 }
 get('explain').textContent=meaning+(equal?' ':' Under normal conditions the interaction would '+(b[t]>=0?'add ':'subtract ')+format(Math.abs(b[t]))+' units. ')+why

 }
 function stop(){clearInterval(timer);timer=null;get('play').textContent='▶ Play'}
 function change(){
 if(location.hash)history.replaceState(null,'',location.pathname)
 sync();redraw()
 }
 fields.forEach((id,i)=>get(id).oninput=e=>{values[i]=+e.target.value;if(week()<7||week()>12)values[4]=12;change()})
 get('scenario').onchange=e=>{stop();values=[...presets[+e.target.value],12,values[5]];change()}
 get('watch').onchange=e=>{values[5]=+e.target.value;change()}
 get('week').oninput=e=>{stop();values[4]=+e.target.value;change()}
 get('festivalExample').onclick=()=>{
 stop();values=[...presets[0],12,0];change()
 get('watch').scrollIntoView({block:'start'})
 }
 get('play').onclick=()=>{
 if(timer)return stop()
 if(week()===24)values[4]=0
 get('play').textContent='Ⅱ Pause';change()
 timer=setInterval(()=>{values[4]++;change();if(week()>=24)stop()},520)
 }
 get('clearTime').onclick=()=>{stop();values=initial.slice();change()}
 get('goTime').onclick=()=>get('timeline').scrollIntoView()
 get('goGlobe').onclick=()=>get('studio').scrollIntoView()
 addEventListener('hashchange',()=>{stop();restore();sync();redraw()})
 sync()
 return {apply(i,j,v){const k=pairs.findIndex(p=>p[0]===i&&p[1]===j);base[k]=v;return v*factors[k][0][week()]},render,share:()=>';'+values.join(',')}
}
