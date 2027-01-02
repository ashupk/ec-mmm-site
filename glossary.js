(()=>{
 const el=id=>document.getElementById(id)
 const slider=el('adjust'), svg=el('diagram')
 const blue='#4056ba', red='#bf452b', ink='#19223c'
 const entries=[
 ['Superposition','A quantum state can combine several possibilities. Each has a weight and a phase, like the size and timing of a wave. The phases matter if the paths meet again.',
 'Split a beam between two paths. The bars show how often each detector would click over many trials if we measured the path.','Chance of path A',50],
 ['Interference','When two paths lead to the same outcome, their waves can reinforce or cancel each other. This changes how likely that outcome is.',
 'Shift the orange wave. Watch the dark line, which adds the two waves point by point.','Phase shift',75],
 ['Decoherence','When the environment picks up information about a quantum path, the interference pattern can fade even if nobody reads that information.',
 'Imagine particles arriving across a screen. Increase the information that leaks out and watch the bright and dark bands lose contrast.','Loss of coherence',35],
 ['Adstock','An ad can still influence people after it stops running. Adstock keeps track of the part of past advertising that carries into the present.',
 'Run one campaign worth 100 units in week 1, then stop. Choose the fraction of each week\'s effect that survives into the next.','Weekly carryover',60],
 ['Saturation','Reaching the same people again can add less than reaching them the first time. The response curve flattens as spending grows.',
 'Move the dot along the curve. Compare the extra response from another 10 units of spend at low and high budgets.','Current spend',40],
 ['Channel correlation','Correlation describes how closely two channels move together. If both always rise and fall together, it is hard to tell which one drove a sales change.',
 'Compare weekly TV and YouTube spend. Move from opposite patterns through zero linear correlation to matching patterns.','Correlation',90]
 ]
 let active=0
 const label=(x,y,t,c=ink,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+anchor+'">'+t+'</text>'
 const line=(points,c,w=3)=>'<polyline points="'+points.join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
 const series=(n,f)=>Array.from({length:n},(_,i)=>f(i))
 const bar=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+c+'"/>'
 function update(){
  const n=+slider.value,t=n/100
  let graph='',result='',value=n+'%'
  if(active===0){
   for(const [i,p] of [n,100-n].entries()){
    const y=52+i*83,c=i?red:blue
    graph+=label(16,y-10,'Path '+(i?'B':'A'),c,'start')+label(344,y-10,p+'%',ink,'end')+bar(16,y,328,25,'#d9d9d5')+bar(16,y,3.28*p,25,c)
   }
   result=n===0||n===100?'Only one path remains. Move away from the endpoint to combine both paths.':'About '+n+' of 100 detections would be on A and '+(100-n)+' on B. These probabilities alone cannot tell you the relative phase.'
  }else if(active===1){
   const phase=t*Math.PI,amp=2*Math.cos(phase/2)
   value=(180*t).toFixed(1)+' degrees'
   const wave=(mid,f,c)=>line(series(161,i=>(12+i*2.1)+','+(mid-20*f(i*Math.PI/40))),c)
   graph=label(12,17,'Two incoming waves',ink,'start')+wave(48,Math.sin,blue)+wave(48,x=>Math.sin(x+phase),red)+label(12,97,'Combined wave',ink,'start')+wave(143,x=>Math.sin(x)+Math.sin(x+phase),ink)
   result='Combined wave height is '+amp.toFixed(2)+' times that of one wave. '+(n===100?'The waves cancel completely at this output.':n===0?'The two waves overlap exactly and reinforce.':'Try both ends to see full reinforcement and cancellation.')
  }else if(active===2){
   graph=label(180,18,'Arrival pattern across the screen')+series(112,i=>bar(12+i*3,30,3.1,76,'rgba(30,48,122,'+(.5+.49*(1-t)*Math.cos(i*Math.PI/14))+')')).join('')+line(series(113,i=>(12+i*3)+','+(147-29*(1-t)*Math.cos(i*Math.PI/14))),blue)
   result='Pattern contrast is '+(100-n)+'%. The same total number of particles arrives. '+(n===100?'The bands have disappeared.':'Darker bands mean more arrivals. At full loss, arrivals spread evenly in this example.')
  }else if(active===3){
   graph=label(180,16,'Effect remaining by week')+series(6,i=>{
    const h=100*Math.pow(t,i),x=40+i*56
    return bar(x-16,148-h,32,h,i?blue:red)+label(x,140-h,h.toFixed(1))+label(x,169,'W'+(i+1))
   }).join('')
   result='Week 2 retains '+n+' units. By week 3, '+(100*t*t).toFixed(1)+' units remain because carryover applies again to the previous week\'s balance.'
  }else if(active===4){
   value=n+' units'
   const response=x=>100*x/(25+x),y=x=>155-response(x)*1.45
   graph=label(20,16,'Response',ink,'start')+line(['26,25','26,155','345,155'],ink,1)+line(series(111,i=>(26+i*2.85)+','+y(i)),blue)+label(26,176,'0')+label(180,176,'Spend')+label(340,176,'110')+line([n,n+10].map(x=>(26+x*2.85)+','+y(x)),red,6)+'<circle cx="'+(26+n*2.85)+'" cy="'+y(n)+'" r="5" fill="'+ink+'"/>'
   result='The model predicts '+response(n).toFixed(1)+' response units. The next 10 spend units add '+(response(n+10)-response(n)).toFixed(1)+' more, shown in orange.'
  }else{
   const r=2*t-1,a=[-1,1,1,-1,1,-1,-1,1],b=[1,1,-1,-1,-1,-1,1,1]
   value=r.toFixed(2)
   graph=label(100,18,'TV (solid)',blue)+label(248,18,'YouTube (dashed)',red)+line(a.map((x,i)=>(22+i*45)+','+(93-38*x)),blue)+line(a.map((x,i)=>(22+i*45)+','+(93-38*(r*x+Math.sqrt(1-r*r)*b[i]))),red).replace('<polyline','<polyline stroke-dasharray="6 5"')+series(8,i=>label(22+i*45,175,'W'+(i+1))).join('')
   result=(r===0?'No linear association here.':r<0?'The channels tend to move in opposite directions.':'The channels tend to move together.')+' Even a perfect correlation cannot tell us whether the ads reinforce each other.'
  }
  svg.innerHTML=graph
  svg.setAttribute('aria-label',entries[active][0]+'. '+result)
  slider.setAttribute('aria-valuetext',value)
  el('level').textContent=value
  el('takeaway').textContent=result
 }
 function choose(i){
  active=i
  const [word,meaning,tip,param,start]=entries[i]
  Array.from(el('terms').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  el('topic').textContent=i<3?'Quantum physics':'Marketing mix modelling'
  el('word').textContent=word
  el('meaning').textContent=meaning
  el('tryIt').textContent=tip
  el('parameter').textContent=param
  const link=el('further')
  link.href=['https://quantum.cloud.ibm.com/learning/en/courses/use-a-qc-today/quantum-mechanics-basics','https://www.feynmanlectures.caltech.edu/III_01.html','https://plato.stanford.edu/entries/qm-decoherence/','https://developers.google.com/meridian/docs/advanced-modeling/media-saturation-lagging','https://developers.google.com/meridian/docs/advanced-modeling/media-saturation-lagging','results.html#explorer'][i]
  link.textContent=['Explore IBM Quantum','See the two-path experiment','Read the Stanford overview','Explore adstock in Meridian','Explore saturation in Meridian','Compare correlations in Results'][i]+' \u2192'
  slider.value=start
  update()
 }
 entries.forEach(([word],i)=>{
  const button=document.createElement('button')
  button.textContent=word
  button.onclick=()=>choose(i)
  el('terms').append(button)
 })
 slider.oninput=update
 el('again').onclick=()=>choose(active)
 choose(0)
})()
