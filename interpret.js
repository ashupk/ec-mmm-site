// Each comparison uses only condition means already in the explorer.
const explainResult=(()=>{
 const specs={
 'V2-A':['add','pools brand responses and omits pair effects'],
 'V2-B':['fixed','keeps the full pair matrix fixed'],
 'V2-C':['instant','responds to current CPI without remembering last week'],
 'V2-D':['dynamic','uses CPI to update a full matrix of relationships'],
 'V2-E':['factor','uses one shared factor and CPI-driven memory'],
 'V2-F':['factor','adds brand pooling to a one-factor CPI model'],
 'V2-G':['dynamic','updates a full pair matrix using all four environmental inputs'],
 'V3-A':['add','fits individual responses without pair effects'],
 'V3-B':['dynamic','uses a full dynamic matrix with coherence penalties'],
 'V3-C':['factor','links channel pairs through one shared factor'],
 'V3-D':['factor','allows two shared factors to shape the pair effects'],
 'V3-E':['factor','allows three shared factors to shape the pair effects'],
 'V3-F':['anchor','anchors a two-factor model to additive response estimates'],
 'V3-G':['anchor','anchors a three-factor model to additive response estimates'],
 'V3-H':['anchor','anchors a full dynamic model to additive response estimates'],
 'V3-I':['linear','lets each pair respond linearly to environmental inputs'],
 'V4-A':['add','sets every pair effect to zero'],
 'V4-B':['factor','uses one shared factor and carries relationships across weeks'],
 'V4-C':['factor','uses two shared factors and carries relationships across weeks'],
 'V4-D':['fixed','holds channel relationships fixed across weeks'],
 'V4-E':['dynamic','fits a full dynamic matrix without a shrinkage penalty'],
 'V4-F':['q','shrinks response-weighted pair coefficients in a full model'],
 'V4-G':['q','shrinks response-weighted coefficients in a two-factor model'],
 'V4-H':['constant','applies a constant decay rate across weeks'],
 'V4-I':['lag','uses environmental readings from four weeks earlier'],
 'V4-J':['linear','allows unrestricted linear environmental effects on pairs'],
 'V4-K':['dynamic','regularizes reference coherence in a full dynamic model'],
 FreeDynamic:['free','allows a free reference matrix without the positive semidefinite constraint'],
 RidgeAdd:['add','fits a regularized regression without pair terms'],
 RidgeInteraction:['fixed','fits regularized pair terms without environmental changes'],
 RidgeDynamic:['linear','fits pair features with current and one-week lagged environmental inputs'],
 ElasticInteraction:['fixed','can shrink fitted pair terms to zero without modeling environmental changes'],
 IndependentEnv:['lag','uses independent environmental timing in the one-factor kernel'],
 Lag1:['lag','updates the one-factor model with last week’s environment'],
 Lag8:['lag','updates the one-factor model with conditions eight weeks earlier']
 }
 function reason(w,l,scenario,noise,rho){
 const a=specs[w][0],b=specs[l][0]
 if(scenario==='additive')return a==='add'||b==='add'?
 'The additive model gets the pair structure right by design. Any advantage for an interaction model on sales must therefore come from other fitting differences or sampling variation.':
 'There are no true pair effects here. Shrinking unnecessary interactions can keep a model from fitting random variation.'
 if(scenario==='mixed')return 'Some pairs reinforce while others offset. Errors on opposite sides can cancel in the total, even when individual relationships are wrong.'
 if(scenario==='classical')return 'The generator allows pair effects outside the constrained matrix family. Extra flexibility can capture them, but estimating more terms can also fit noise.'
 if(scenario==='semi_synthetic')return 'The exposure patterns come from the panel. Pairs that rarely vary independently can be difficult to separate, even with simulated outcomes.'
 if(scenario==='scalar')return 'Only one environmental driver changes retention. Extra drivers add parameters without adding true signal here.'
 if(scenario.startsWith('rank')){
 const k=+scenario.slice(-1)
 const size={'V3-C':1,'V3-D':2,'V3-E':3,'V3-F':2,'V3-G':3,'V4-B':1,'V4-C':2,'V4-G':2}
 return size[w]===k&&size[l]!==k?w+' matches the generator’s factor count. That can preserve the shared pattern without estimating unnecessary relationships.':'The generator uses '+k+' shared factor'+(k===1?'':'s')+'. Too few can hide distinct patterns. Too many can absorb noise.'
 }
 if(['lag','fixed','constant','instant','add'].includes(b)&&!['lag','fixed','constant','instant','add'].includes(a))return 'The true relationships respond to current conditions and past weeks. Following both can help distinguish a persistent effect from a brief change.'
 if(a==='factor'&&b!=='factor')return 'Sharing information across pairs leaves fewer relationships to estimate separately. That can stabilize estimates when channels move together or sales are noisy.'
 if(a==='q'||b==='q')return 'Penalizing response-weighted effects targets pair magnitudes directly. Shrinkage can reduce unstable estimates but can also suppress real effects.'
 if(a==='anchor'||b==='anchor')return 'An additive anchor can stabilize channel responses, but it can also carry bias into the fit when pairs interact.'
 if(a==='free'||b==='free')return 'A constrained matrix rules out some unstable combinations. A free matrix permits more patterns. The solvers can also differ in how easily they find a good fit.'
 if(a==='factor'&&b==='factor')return 'Shared factors trade flexibility for fewer parameters. More factors can capture distinct relationships, but each extra loading must be estimated.'
 if(a==='linear')return 'Direct regression can approximate changing relationships without estimating a recursive state. That can help when the state is difficult to recover.'
 if(rho>0)return 'When exposures move together, many combinations of channel effects can fit similar sales. Restrictions on those combinations can change which estimates are stable.'
 return noise?'Noisy outcomes can reward a simpler fit even when it misses some of the true dynamics.':'With no added sales noise, remaining errors can reflect model restrictions or imperfect optimization.'
 }
 function gap(x,y,k){
 const g=+(x[k]-y[k]).toFixed(k===8?6:8)
 return Math.abs(g)<(k===8?.00005:.000005)?0:g
 }
 function render({A,B,k,pool,scenarios}){
 const [,scenario,noise,rho,,a]=A,b=B[5],success=k===8
 const d=gap(A,B,k),first=success?d>0:d<0
 const [w,l]=first?[a,b]:[b,a]
 const one=document.getElementById('reason')
 const differentStudies=A[0]!==B[0]
 let score=success?'Fit success counts completed checks. Success criteria can differ by model, and nonlinear fits can reach solver limits. A higher success rate does not establish better predictions.':
 k===7?'This score tests the sum of pair effects. Positive and negative mistakes can cancel.':
 k===9?'This score tests each pair coefficient before exposure weighting. Errors cannot cancel across pairs.':
 'Similar forecasts can come from very different estimates of channel interactions.'
 if(!success&&d){
 const check=k===6?(A[9]!=null&&B[9]!=null?9:7):6
 const other=gap(A,B,check)
 const criterion=check===6?'sales':check===7?'total interference':'pair coefficients'
 if(other*d<0)score+=' Here '+l+' actually has lower error for '+criterion+'.'
 else if(!other)score+=' The models are tied at the displayed precision for '+criterion+'.'
 else score+=' '+w+' also has lower error for '+criterion+'.'
 }
 const caveat=success?'':!d?'The displayed gap is too small to favor either model.':reason(w,l,scenario,noise,rho)
 const caution=differentStudies?'These fits come from different studies. Tuning and simulated draws may also differ.':!success&&Math.min(A[8],B[8])<.99999?
 'Check fit success before drawing conclusions. '+a+' passed '+(A[8]*100).toFixed(1)+'% of fits and '+b+' passed '+(B[8]*100).toFixed(1)+'%.':''
 const note=specs[a][1]===specs[b][1]?'Both models use the same core design.':a+' '+specs[a][1]+'. '+b+' '+specs[b][1]+'.'
 one.textContent=note+' '+caveat
 document.getElementById('tradeoff').textContent=score+' '+caution
 const container=document.getElementById('contrasts')
 container.replaceChildren()
 // Preserve both study IDs, panel length and the other two condition settings.
 for(const dim of [2,3,1]){
 const matches=(r,ref)=>r[0]===ref[0]&&r[5]===ref[5]&&r[k]!=null&&[1,2,3,4].every(i=>i===dim||r[i]===ref[i])
 const other=pool.filter(r=>matches(r,A)&&r[dim]!==A[dim]&&r[dim]!=null)
 const order=['dynamic','additive','mixed','classical','rank2','rank1','rank3','scalar']
 other.sort((x,y)=>dim===1?order.indexOf(x[1])-order.indexOf(y[1]):Math.abs(y[dim]-A[dim])-Math.abs(x[dim]-A[dim]))
 for(const x of other){
 const y=pool.find(r=>matches(r,B)&&r[dim]===x[dim])
 if(!y)continue
 const alt=gap(x,y,k)
 const label=r=>dim===1?scenarios[r[dim]]:String(r[dim])
 const units=v=>success?(Math.abs(v)*100).toFixed(2)+' pp':Math.abs(v).toFixed(5)
 const lead=v=>!v?'tie at shown precision':((success?v>0:v<0)?a:b)+' by '+units(v)
 const block=document.createElement('div')
 const title=document.createElement('b'),description=document.createElement('p')
 title.textContent=({1:'Scenario',2:'Noise',3:'Correlation'})[dim]+' · '+label(x)+' → '+label(A)
 const trend=!alt&&!d?'Both settings are tied.':alt*d<0?'The lead switches.':!d?'The lead disappears.':!alt?'A lead appears.':units(d)===units(alt)?'The gap stays the same.':Math.abs(d)>Math.abs(alt)?'The gap widens.':'The gap narrows.'
 description.textContent=lead(alt)+' → '+lead(d)+'. '+trend
 block.append(title,description);container.append(block);break
 }
 }
 const parts=[]
 if(rho==null)parts.push("The semi-synthetic study uses panel inputs with simulated outcomes.")
 else if(noise===0)parts.push('No random sales noise was added.')
 else parts.push('Noise '+noise+' sets the noise standard deviation to '+Number((noise*100).toFixed(2))+'% of mean simulated sales.')
 if(rho===.96)parts.push('At ρ = 0.96 the channels tend to rise together, making their separate contributions harder to isolate.')
 if(rho===0)parts.push('At ρ = 0 the generator adds no shared exposure shock, giving more independent variation.')
 if(rho==null)parts.push('This panel has no assigned correlation setting.')
 document.getElementById('readingNote').textContent=parts.join(' ')+' '+(container.childElementCount?'Each row changes one setting and ends at your selection.':'No other matched setting is available for this pair.')+' These are descriptive comparisons, not causal or significance tests.'
 }
 return {render,gap}
})()
