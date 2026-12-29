(()=>{
const $=id=>document.getElementById(id)
const scenarios={dynamic:'Dynamic',additive:'Additive',mixed:'Mixed',rank1:'One factor',rank2:'Two factors',rank3:'Three factors',classical:'Classical',scalar:'Scalar',semi_synthetic:'Semi-synthetic'}
const descriptions={dynamic:'Pair relationships change over time.',additive:'True pair effects are zero. Check for spurious interference.',mixed:'Some channel pairs reinforce each other while others offset.',classical:'The generator allows unrestricted classical interactions.',scalar:'One environmental driver controls attenuation.',semi_synthetic:'Panel inputs are combined with simulated outcomes.'}
const metrics=['Sales RMSE','Interference RMSE','Fit success','Effective RMSE']
const hints=['Prediction error against noisy sales.','Error in the sum of channel interactions.','Share of fits meeting each model’s success check.','Error in the effective pair coefficients.']
const uniq=(data,k)=>[...new Set(data.map(r=>r[k]))].sort((a,b)=>a-b)
const val=id=>$(id).value
function options(id,values,format=String,preferred){
 const node=$(id),old=preferred??node.value
 node.replaceChildren(...values.map(v=>new Option(format(v),String(v))))
 if(values.some(x=>String(x)===old))node.value=old
 node.disabled=values.length===1
 return node.value
}
function render(reset=false){
 const study=val('study'),cross=study==='cross'
 const pool=conditions.filter(r=>cross?r[0].startsWith('V')&&r[4]===104&&!(r[0]==='V3'&&r[5]==='V2-E'):r[0]===study)
 const scenario=options('scenarioPick',uniq(pool,1).filter(s=>!cross||new Set(pool.filter(r=>r[1]===s).map(r=>r[0])).size>1),s=>scenarios[s],reset?'dynamic':null)
 const group=pool.filter(r=>r[1]===scenario)
 const duration=options('duration',uniq(group,4),n=>n?n+' weeks':'Panel',reset?'104':null)
 const rows=group.filter(r=>String(r[4])===duration)
 const k=+options('measure',rows.every(r=>r[9]!=null)?[6,7,8,9]:[6,7,8],i=>metrics[i-6],reset?'6':null)
 const success=k===8,fmt=v=>success?(v*100).toFixed(1)+'%':v.toFixed(5)
 const noise=options('noise',uniq(rows,2),String,reset?'0.05':null)
 const noisy=rows.filter(r=>String(r[2])===noise)
 const rhoName=v=>v==null?'Panel':Number(v).toFixed(2)
 const rho=options('rho',uniq(noisy,3),rhoName,reset?'0.96':null)
 const ranked=noisy.filter(r=>String(r[3])===rho).sort((a,b)=>(success?-1:1)*(a[k]-b[k]))
 if(reset)$('reliable').checked=false
 recommendModels({ranked,k,scenarios,metrics,render,rows,selectCell(n,r){
  $('noise').value=n
  options('rho',uniq(rows.filter(row=>row[2]===n),3),rhoName,String(r))
  render()
 }})
 const names=ranked.map(r=>r[5]).sort()
 const a=options('modelA',names,String,reset?(cross?'V3-C':'V4-B'):null)
 const b=options('modelB',names.filter(m=>m!==a),String,reset?(cross?'V4-K':'RidgeDynamic'):null)
 const find=m=>ranked.find(r=>r[5]===m)
 const A=find(a),B=find(b)
 const link=$('howDifferent')
 if(link)link.href='methodology.html?'+new URLSearchParams({a,b})+'#compare'
 const delta=(x,y)=>explainResult.gap(x,y,k)
 const diff=(v)=>(v>0?'+':'')+(success?(v*100).toFixed(2)+' pp':v.toFixed(5))
 const win=v=>!v?'Tie':(v>0)===success?'A':'B'
 const d=delta(A,B)
 explainResult.render({A,B,k,pool,scenarios})
 $('scoreA').textContent=fmt(A[k]);$('scoreB').textContent=fmt(B[k])
 equations.metric($('metricMath'),k-6)
 const unit=success?'\\,\\mathrm{pp}':''
 const gap=success?(100*d).toFixed(2):d.toFixed(5)
 equations.render($('comparison'),metrics[k-6]+' · $m_A-m_B\\approx '+gap+unit+'$. '+(!d?'Equal within the displayed precision.':(win(d)==='A'?a:b)+' has the '+(success?'higher success rate.':'lower error.')))
 const cols=uniq(rows,2),levels=uniq(rows,3)
 const heat=$('heat');heat.replaceChildren()
 heat.style.gridTemplateColumns='auto repeat('+cols.length+',minmax(0,1fr))'
 function text(t){const span=document.createElement('span');span.textContent=t;heat.append(span)}
 text('ρ ↓');cols.forEach(n=>text(n))
 const cells=[]
 for(const r of levels){
 text(rhoName(r))
 for(const n of cols){
 const match=rows.filter(row=>row[2]===n&&row[3]===r)
 const x=match.find(t=>t[5]===a),y=match.find(t=>t[5]===b)
 if(!x||!y){text('—');continue}
 const v=delta(x,y),btn=document.createElement('button')
 btn.innerHTML='<b>'+win(v)+'</b><br>'+diff(v)
 btn.title='Noise '+n+', ρ '+rhoName(r)+' · '+a+' '+fmt(x[k])+' vs '+b+' '+fmt(y[k])
 btn.setAttribute('aria-label',btn.title)
 btn.setAttribute('aria-pressed',String(n)===noise&&String(r)===rho)
 btn.onclick=()=>{$('noise').value=n;options('rho',uniq(match,3),rhoName,String(r));render();heat.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 heat.append(btn);cells.push([btn,v])
 }}
 const peak=Math.max(...cells.map(c=>Math.abs(c[1])))||1
 for(const [btn,v] of cells)btn.style.background=!v?'#eeeae3':'rgba('+(win(v)==='A'?'65,86,186':'231,96,52')+','+(.1+.27*Math.abs(v)/peak)+')'
 $('key').textContent='Noise increases across columns. Blue = A leads, coral = B leads. Darker cells show larger gaps. A dash means no matched run.'
 $('metricNote').textContent=hints[k-6]+(success?' Differences use percentage points (pp).':' RMSE is root mean squared error. Lower is better.')
 equations.render($('setting'),scenarios[scenario]+' · Noise '+noise+' · '+(rho==='null'?'Panel correlation':'$\\rho='+rhoName(rho)+'$'))
 const max=success?1:Math.max(...ranked.map(r=>r[k]))||1
 $('ranking').innerHTML=ranked.map(r=>'<div class="rank"><div>'+r[5]+'<span>'+fmt(r[k])+'</span></div><div><i style="background:'+(r===A?'#4056ba':r===B?'#dc5b32':'#858e9c')+';width:'+100*r[k]/max+'%"></i></div></div>').join('')
}
for(const id of ['study','scenarioPick','duration','measure','noise','rho','modelA','modelB'])$(id).onchange=()=>render(id==='study')
$('defaults').onclick=()=>{$('study').value='07B';render(true)}
render(true)
})()
