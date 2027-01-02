(()=>{
 function mount(root){
 const popup=root.id==='termCard'
 const el=id=>root.querySelector(popup?'[data-part="'+id+'"]':'#'+id)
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
  el('meaning').textContent=meaning+(i===1?' In EC-MMM, interference is the extra gain or loss when channels act together.':i===2?' EC-MMM borrows this idea to model how channel interactions can fade.':'')
  el('tryIt').textContent=tip
  el('parameter').textContent=param
  const link=el('further')
  link.href=['https://quantum.cloud.ibm.com/learning/en/courses/use-a-qc-today/quantum-mechanics-basics','https://www.feynmanlectures.caltech.edu/III_01.html','https://plato.stanford.edu/entries/qm-decoherence/','https://developers.google.com/meridian/docs/advanced-modeling/media-saturation-lagging','https://developers.google.com/meridian/docs/advanced-modeling/media-saturation-lagging','results.html#explorer'][i]
  link.textContent=['Explore IBM Quantum','See the two-path experiment','Read the Stanford overview','Explore adstock in Meridian','Explore saturation in Meridian','Compare correlations in Results'][i]+' \u2192'
  slider.value=start
  update()
 }
 if(!popup)entries.forEach(([word],i)=>{
  const button=document.createElement('button')
  button.textContent=word
  button.onclick=()=>choose(i)
  el('terms').append(button)
 })
 slider.oninput=update
 el('again').onclick=()=>choose(active)
 choose(0)
 return choose
 }
 const full=document.getElementById('glossary')
 if(full)mount(full)

 const card=document.createElement('div')
 card.id='termCard'
 card.hidden=true
 card.setAttribute('role','dialog')
 card.setAttribute('aria-labelledby','termName')
 card.innerHTML=`<button type="button" class="dismiss" aria-label="Close glossary">&times;</button>
 <small data-part="topic"></small><h3 id="termName" data-part="word"></h3>
 <p data-part="meaning"></p><div class="experiment">
 <svg viewBox="0 0 360 190" role="img" data-part="diagram"></svg>
 <label for="quickRange"><b data-part="parameter"></b><output data-part="level" for="quickRange"></output></label>
 <input data-part="adjust" id="quickRange" type="range" min="0" max="100">
 <p data-part="takeaway" aria-live="polite"></p></div>
 <p data-part="tryIt"></p><button data-part="again">Reset</button> <a data-part="further"></a><span hidden data-part="terms"></span>`
 document.body.append(card)
 const select=mount(card),dismiss=card.querySelector('.dismiss')
 let owner,timer,pinned=false
 function close(restore=false){
  clearTimeout(timer)
  if(!owner)return
  owner.setAttribute('aria-expanded','false')
  const previous=owner
  card.hidden=true
  owner=null
  pinned=false
  if(restore)previous.focus({preventScroll:true})
 }
 function open(btn,index,pin){
  clearTimeout(timer)
  if(!pin&&pinned)return
  if(owner!==btn){
   close()
   owner=btn
   btn.setAttribute('aria-expanded','true')
   select(index)
   card.hidden=false
   card.scrollTop=0
   const r=btn.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight
   const x=r.right+w+14<innerWidth?r.right+8:r.left>w+14?r.left-w-8:(innerWidth-w)/2
   const y=r.bottom+h+14<innerHeight?r.bottom+8:r.top>h+14?r.top-h-8:r.top-h/2
   card.style.left=x+'px'
   card.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px'
  }
  if(pin){pinned=true;dismiss.focus({preventScroll:true})}
 }
 function delay(){if(!pinned)timer=setTimeout(()=>close(),380)}
 card.onpointerenter=()=>clearTimeout(timer)
 card.onpointerleave=delay
 card.onfocusin=()=>{clearTimeout(timer);pinned=true}
 dismiss.onclick=()=>close(true)
 document.addEventListener('keydown',e=>{
  if(!owner)return
  if(e.key==='Escape')close(true)
  else if(e.key==='Tab'&&pinned){
   if(e.shiftKey&&document.activeElement===dismiss||!e.shiftKey&&document.activeElement===card.querySelector('a')){
    e.preventDefault();close(true)
   }
  }
 })
 document.addEventListener('pointerdown',e=>{
  if(owner&&!card.contains(e.target)&&!owner.contains(e.target))close()
 },true)
 window.addEventListener('resize',()=>close())
 const terms=['superposition','interference','decoherence','adstock','saturation','channel correlation']
 const pattern=/\b(superposition|interference|decoherence|adstock|saturation|(?:channel[ -])?correlations?)\b/gi
 function annotate(node){
  if(!node.parentElement?.closest('main')||node.parentElement.closest('a,button,label,select,summary,svg,script,style,textarea,[data-math],.katex,#glossary,[contenteditable]'))return
  const value=node.data,matches=[...value.matchAll(pattern)]
  if(!matches.length)return
  const fragment=document.createDocumentFragment()
  let start=0
  for(const m of matches){
   const btn=document.createElement('button'),word=m[0].toLowerCase()
   const index=word.includes('correlation')?5:terms.indexOf(word)
   btn.type='button'
   btn.className='termLink'
   btn.textContent=m[0]
   btn.setAttribute('aria-haspopup','dialog')
   btn.setAttribute('aria-expanded','false')
   btn.setAttribute('aria-controls','termCard')
   btn.onpointerenter=e=>{if(e.pointerType==='mouse')open(btn,index,false)}
   btn.onpointerleave=delay
   btn.onclick=()=>owner===btn&&pinned?close(true):open(btn,index,true)
   fragment.append(value.slice(start,m.index),btn)
   start=m.index+m[0].length
  }
  fragment.append(value.slice(start))
  node.replaceWith(fragment)
 }
 function scan(root){
  if(root.nodeType===3)return annotate(root)
  if(root.nodeType!==1||root.closest('svg,.katex,button,#glossary,[data-math]'))return
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[]
  while(walker.nextNode())nodes.push(walker.currentNode)
  nodes.forEach(annotate)
 }
 const main=document.querySelector('main')
 scan(main)
 new MutationObserver(records=>{
  if(owner&&!owner.isConnected)close()
  for(const r of records)for(const n of r.addedNodes)scan(n)
 }).observe(main,{subtree:true,childList:true})
})()
