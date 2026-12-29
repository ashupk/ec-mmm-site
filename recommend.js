// Keep each study's fitted models and seed block together.
function recommendModels({ranked,k,scenarios,metrics,render}){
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
 if(k===8)return
 const score=r=>r[k].toFixed(5)
 const pct=r=>(100*r[8]).toFixed(1)+'%'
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
