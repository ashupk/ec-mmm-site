// Keep each study's fitted models and seed block together.
function recommendModels({ranked,k,scenarios,metrics,render,rows,selectCell}){
 const el=id=>document.getElementById(id)
 const strict=el('reliable').checked
 const goals={6:'Predict sales',7:'Recover total interaction',9:'Recover pair coefficients'}
 const descriptions={
  6:'Choose the lowest sales RMSE if forecasting is the priority. Accurate totals can still hide incorrect channel effects.',
  7:'Choose the lowest interference RMSE to recover the combined effect of all pairs. Positive and negative errors can cancel.',
  9:'Choose the lowest effective RMSE to recover the individual pair coefficients before exposure weighting. This tests how the total is distributed across pairs.'
 }
 for(const btn of el('goals').querySelectorAll('button')){
  const key=Number(btn.value)
  btn.disabled=![...el('measure').options].some(o=>Number(o.value)===key)
  btn.setAttribute('aria-pressed',String(k===key))
  btn.onclick=()=>{el('measure').value=key;render()}
 }
 el('reliable').onchange=()=>render()
 el('reliable').disabled=k===8
 const [study,scenario,noise,rho,weeks]=ranked[0]
 const list=el('picks')
 list.replaceChildren()
 el('objectiveText').textContent=(descriptions[k]||'Fit success is a diagnostic. Choose a prediction or recovery objective above for a recommendation.')+
 (ranked.some(r=>r[9]==null)?' Pair coefficient errors are unavailable for some models here. Select V4, 07B or 07C to compare them.':'')
 el('conditionText').textContent=[scenarios[scenario],'noise '+noise,rho==null?'panel correlation':'ρ = '+rho.toFixed(2),weeks?weeks+' weeks':'panel length'].join(' · ')
 el('winnerMap').hidden=k===8
 el('winnerTables').replaceChildren()
 if(k===8)return
 const score=r=>r[k].toFixed(5)
 const pct=r=>(100*r[8]).toFixed(1)+'%'
 drawWinners(rows,strict,k,score,selectCell,scenarios[scenario],metrics[k-6])
 for(const id of new Set(ranked.map(r=>r[0]).sort())){
  const group=ranked.filter(r=>r[0]===id)
  const eligible=group.filter(r=>!strict||r[8]===1)
  const card=document.createElement('article')
  list.append(card)
  function line(tag,text){
   const node=document.createElement(tag);node.textContent=text;card.append(node);return node
  }
  const count=id==='07C'?30:id==='07B'?5:3
  line('small',id+' · '+count+' seeds · '+eligible.length+' of '+group.length+' eligible')
  if(!eligible.length){
   line('h3','No qualifying fit')
   line('p','No model passed every fit check here. Relax the filter to explore the archived means.')
   continue
  }
  const best=eligible[0],tied=eligible.filter(r=>score(r)===score(best))
  const alt=eligible.find(r=>score(r)!==score(best))
  line('h3',tied.length>1?'Tied at shown precision':best[5])
  if(tied.length>1)line('p',tied.map(r=>r[5]+' ('+pct(r)+' fit success)').join(' · '))
  line('strong',metrics[k-6]+' '+score(best)+(tied.length===1?' · '+pct(best)+' fit success':''))
  let why=alt?'Next is '+alt[5]+' at '+score(alt)+' ('+pct(alt)+' fit success).':'No other distinct score meets the current criteria.'
  if(tied.some(r=>r[8]<1))why+=' Some leading fits failed checks. Try requiring 100% fit success.'
  if(scenario==='additive'&&k!==6)why+=' True interactions are zero. Additive models get this right by construction.'
  line('p',why)
  const other=k===6?(group.every(r=>r[9]!=null)?9:7):6
  const otherBest=[...eligible].sort((a,b)=>a[other]-b[other])[0]
  if(tied.length===1&&otherBest[other].toFixed(5)!==best[other].toFixed(5)){
   line('p','Trade-off · '+otherBest[5]+' has lower '+metrics[other-6].toLowerCase().replace('rmse','RMSE')+' ('+otherBest[other].toFixed(5)+' vs '+best[other].toFixed(5)+').')
  }
  const second=tied[1]||alt
  if(second){
   const btn=line('button','Compare '+best[5]+' and '+second[5]+' ↓')
   btn.onclick=()=>{
    el('modelA').value=best[5]
    // Rebuild B's choices before picking the runner-up.
    render()
    el('modelB').value=second[5]
    render()
    document.querySelector('#explorer .duo').scrollIntoView({block:'start'})
   }
  }
 }
}
function drawWinners(rows,strict,k,score,selectCell,scenario,metric){
 const host=document.getElementById('winnerTables')
 const unique=(data,i)=>[...new Set(data.map(row=>row[i]))].sort((a,b)=>a-b)
 const models=[...new Set(conditions.map(row=>row[5]))]
 for(const study of unique(rows,0)){
  const group=rows.filter(row=>row[0]===study)
  const table=document.createElement('table')
  table.createCaption().textContent=[study,scenario,'Lowest '+metric].join(' / ')
  const header=table.insertRow()
  const label=(tr,text,scope)=>{
   const th=document.createElement('th')
   th.scope=scope
   th.textContent=text
   tr.append(th)
  }
  label(header,'Corr.','col')
  const cols=unique(group,2)
  cols.forEach(n=>label(header,n,'col'))
  for(const r of unique(group,3)){
   const tr=table.insertRow()
   const corr=r==null?'Panel':r.toFixed(2)
   label(tr,corr,'row')
   for(const n of cols){
    const cell=tr.insertCell()
    const runs=group.filter(row=>row[2]===n&&row[3]===r)
    if(!runs.length){cell.textContent='No run';continue}
    const eligible=runs.filter(row=>!strict||row[8]===1).sort((a,b)=>a[k]-b[k])
    const best=eligible[0]
    const leaders=eligible.filter(row=>score(row)===score(best)).map(row=>row[5])
    const btn=document.createElement('button')
    const name=document.createElement('b')
    name.textContent=!best?'No eligible fit':leaders.length>1?leaders.length+' tied':best[5]
    btn.append(name)
    if(best)btn.append(score(best))
    if(leaders.length===1){
     const hue=(218+models.indexOf(best[5])*137.508)%360
     btn.style.background='hsl('+hue+' 65% 86%)'
     btn.style.borderTopColor='hsl('+hue+' 54% 43%)'
    }
    btn.title=[study,'Noise '+n,'Correlation '+corr,leaders.join(', ')||name.textContent,best?metric+' '+score(best):''].join(' / ')
    btn.setAttribute('aria-label',btn.title)
    btn.setAttribute('aria-pressed',String(n)===document.getElementById('noise').value&&String(r)===document.getElementById('rho').value)
    btn.onclick=()=>{
     selectCell(n,r)
     const next=[...host.querySelectorAll('button')].find(b=>b.title===btn.title)
     next?.focus({preventScroll:true})
     document.getElementById('conditionText').scrollIntoView({block:'nearest'})
    }
    cell.append(btn)
   }
  }
  host.append(table)
 }
}
