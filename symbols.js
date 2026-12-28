(()=>{
const isResults=!!document.querySelector('#explorer'),isLab=!!document.querySelector('#studio')
const definitions={
 ii:['Diagonal entry','This entry pairs channel i with itself. Normalization uses it to scale the pair coefficient and set the diagonal to one.'],
 jj:['Diagonal entry','This entry pairs channel j with itself. Its square root supplies the second scale factor in the normalization.'],
 A:['TV contribution','TV adds this many units on its own. Increasing it also increases the magnitude of the pair effect when YouTube and coherence are nonzero.'],
 B:['YouTube contribution','Adds directly to the total and scales the pair effect through its square root. Set it to zero and the interaction disappears.'],
 c:['Pair coherence','A positive value reinforces the channels. A negative value offsets them. At zero the two contributions simply add.'],
 J:['Interaction response','The extra response from combining channels. It adds to or subtracts from the individual contributions.'],
 Y:['Combined response','The sum of individual contributions and signed pair effects, before baseline sales. This is an output of the simulation.'],
 R:['Reference coherence','The starting relationship between channels. Recovery pulls the current relationship back toward this value every week.'],
 C:['Current coherence','A signed relationship between channels. A larger positive value raises the pair contribution. A more negative one lowers it.'],
 D:['Retention','The fraction of the old relationship that survives attenuation. Lower retention weakens both reinforcement and offsetting effects.'],
 r:['Recovery fraction','Controls the weight given to the reference instead of the attenuated previous state. At 1 the reference is restored immediately.'],
 t:['Week','The time index. Each weekly update uses the previous relationship, so the same inputs can produce different outcomes after different histories.'],
 i:['First channel','Selects a channel in the mix. Its response strength and exposure help determine each pair contribution.'],
 j:['Second channel','Selects the partner channel. Counting only pairs with i less than j avoids double counting.'],
 ij:['Channel pair','These indices identify the two channels whose relationship is being evaluated. Each of the six channels can pair with five others.'],
 s:['Shared coherence','Scales all reference pair relationships. At zero the globe becomes additive, regardless of the angles.'],
 θ:['Angle between channels','A small angle reinforces, a right angle gives zero interaction, and an obtuse angle produces an offset.'],
 P:['Consumer price index','A one-unit increase in standardized CPI adds 0.7 to the simulated index. The higher rate weakens retained interactions.'],
 G:['GDP growth','A one-unit increase subtracts 0.4 from the simulated index. The resulting lower attenuation preserves more of the previous relationship.'],
 F:['Festival activity','Each additional standardized unit adds 0.3 to the simulated index, reducing retention during the selected weeks.'],
 W:['Rainfall','Each additional standardized unit adds 0.2 to the simulated index. The effect is stronger for pairs farther apart on the fixed channel axis.'],
 η:['Environmental index','Combines the four inputs and an intercept. Increasing this index raises the attenuation rate through the softplus function.'],
 λ:['Attenuation rate','Higher rates reduce retention more sharply for distant pairs. This can raise the total if the original interaction was negative.'],
 q:['Channel position','A fixed coordinate in the Gaussian kernel. Greater distance between two coordinates reduces how much coherence survives.'],
 e:['Euler’s number','The base of the natural exponential, approximately 2.718. It turns the environmental index into part of the positive attenuation rate.'],
 y:['Observed sales','The sales target. Larger gaps between the prediction and this value increase squared error.'],
 b:['Baseline','Expected response from the intercept and controls before adding media. A higher baseline shifts the prediction upward.'],
 x:['Transformed exposure','The media input after carryover and saturation. It scales the direct term linearly and enters pair terms through a square root.'],
 β:['Response strength','Scales the effect of one channel. In coherence models it also scales every pair involving that channel through its square root.'],
 a:['Response amplitude','The square root of an individual contribution. Multiplying two amplitudes sets the scale of their interaction.'],
 Q:['Effective coefficient','Combines pair coherence and channel strengths. Larger absolute values produce larger pair effects at the same exposure.'],
 N:['Number of observations','Counts the test values in the average. Dividing by this count makes the error a per-observation measure.'],
 n:['Observation index','Selects one test value. Each squared residual contributes to the average before the square root.'],
 v:['Known target','The simulated value being recovered. The larger the gap from its estimate, the larger its contribution to recovery error.'],
 Δ:['Mean paired difference','Averages model A’s error minus model B’s error across seeds. Negative values favor A. Positive values favor B.'],
 S:['Number of seeds','Counts independent simulation seeds. With fixed variability, more seeds reduce the standard error of the mean difference.'],
 d:['Seed difference','Averages the six matched error differences for one seed. This keeps the six conditions from counting as independent replications.'],
 k:['Condition index','Selects one of six noise and channel correlation combinations. Each gets the same weight within a seed.'],
 ρ:['Exposure correlation setting','Larger values increase the common component in simulated channel exposures, making separate effects harder to distinguish.'],
 m:['Selected metric','The mean score for the current condition. Lower error is better. For fit success, higher is better.'],
 γ:['Environmental sensitivity','The intercept sets the base index. The slopes determine how strongly environmental changes affect attenuation.'],
 I:['Identity matrix','Ones on the diagonal retain individual contributions. Zero off-diagonals remove pair effects when used alone.'],
 L:['Loading matrix','Products of rows determine how channels relate. In a factor model, the number of columns controls how many shared patterns are available.'],
 u:['Raw media exposure','New activity enters advertising stock directly. Its contribution to future stock fades at the chosen decay rate.'],
 δ:['Adstock decay','The fraction of last week’s stock carried forward. A larger fraction makes advertising memory last longer.'],
 K:['Half-saturation point','At this stock level the Hill response equals one half. A larger value requires more exposure for the same response.'],
 p:['Pair feature','The geometric mean of two exposures. It becomes zero when either exposure is zero.'],
 z:['Environmental inputs','The vector of CPI, GDP growth, festival activity and rainfall. Its weighted values drive weekly changes in the model.'],
 ε:['Numerical stabilizer','A tiny diagonal addition before normalization helps avoid division by zero when a row has almost no magnitude.'],
 α:['Ridge penalty','Increasing this weight discourages large fitted coefficients. This can reduce instability at the cost of more shrinkage.'],
 w:['Regression weights','Each fitted weight scales a feature’s contribution. Its sign determines the direction of that contribution.'],
 X:['Design matrix','Each row is one observation. The columns determine which media features and controls the regression can use.'],
 h:['Learned channel position','The model maps conditions to a position for each channel. Larger distances between positions lower pair retention.'],
 ℓ:['Lag in weeks','Selects an earlier input. A larger lag tests whether older activity or conditions explain the current response.'],
 f:['Fitted component','Represents a contribution carried into the prediction. Its fitted size determines how much the forecast changes.'],
 T:['Tree prediction','One tree’s forecast contributes to the forest average. No single tree determines the full prediction.'],
 '⊙':['Elementwise multiplication','Each retention entry multiplies only the corresponding channel pair. Other pairs are updated separately.'],
 '⊤':['Transpose','Exchanges rows and columns. This lets the equation form inner products or combine channel loadings into a symmetric matrix.'],
 '∑':['Summation','Adds the indicated contributions. Positive and negative pair effects can cancel in the total.']
}
function explain(node,tex){
 const key=node.textContent,sub=node.closest('.msupsub')
 const main=node.parentElement.querySelector(':scope > .msupsub')?.textContent.replace(/\u200b/g,'')||''
 if(key==='s'&&isLab)return definitions.s
 if(key==='s'&&node.closest('#chapterNote'))return ['Seed index','Each seed supplies one matched comparison. Averaging across seeds reduces sensitivity to a particular simulated draw.']
 if(key==='y'&&sub&&tex.includes('s_y'))return ['Sales scale index','The subscript identifies sales as the quantity used to normalize the reference coefficient penalty.']
 if(key==='y'&&main.includes('52'))return ['Sales one year earlier','The seasonal benchmark uses last year’s observation as this week’s forecast when available.']
 if(key==='A'&&node.closest('#evolution,#compare')&&tex.includes('e_{'))return ['First model','Its error enters the contrast positively. Smaller errors lower the difference.']
 if(key==='β'&&node.closest('#compare')&&tex.includes('raw'))return ['Regression coefficient','A signed feature weight shifts the linear prediction as that input changes.']
 if(key==='C'&&node.closest('#demo'))return ['Pair coherence','The signed relationship between TV and YouTube for the indicated week. Its value scales the extra response in the chart.']
 if(node.closest('.accent')&&!sub && ['v','y','J','Q'].includes(key))
  return ['Estimated '+({v:'target',y:'sales',J:'interference',Q:'pair coefficient'})[key],'The hat marks the model’s estimate. Moving it closer to the observed or simulated target reduces squared error.']
 if(key==='t'&&tex.includes('0.975'))return ['Critical t value','The 97.5th percentile sets the width of the two-sided 95% interval. Greater critical values produce wider intervals.']
 if(key==='t'&&sub&&sub.textContent.includes('−'))return ['Earlier week','Subtract the indicated lag from the current week. This input carries earlier exposure or relationships into the current prediction.']
 if(key==='C'&&main.includes('−'))return ['Previous coherence','The relationship carried from last week. Retention and the recovery fraction determine how much enters the new state.']
 if(key==='C'&&main.endsWith('0'))return ['Initial coherence','The starting state before the first update. An identity matrix starts with no interactions, while the reference starts with the modeled relationships.']
 if(key==='R'&&!isLab&&document.querySelector('#evolution')&&!node.closest('#demo'))return ['Reference matrix','Stores the target relationships for all channel pairs. Static models keep it fixed. Dynamic models regenerate a fraction of it each week.']
 if(key==='A'&&isLab&&node.closest('#timeline + section'))return ['Individual channel response','Each channel contributes its own amount and scales its pair effects. A zero amount removes every interaction involving this channel.']
 if(key==='A'&&tex.includes('A_')&&!isResults)return ['Advertising stock','Adds current exposure to surviving past activity. Higher stock increases saturated response, with diminishing gains at high levels.']
 if(['A','B'].includes(key)&&(isResults||tex.includes('e_{')))return ['Model '+key,key==='A'?'The first score enters with a positive sign. A lower error shifts the difference in favor of A.':'The second score is subtracted. A lower error for B makes the difference more positive.']
 if(key==='s'){
  if(tex.includes('s_y'))return ['Training sales scale','Dividing by this value puts the coefficient penalty on a comparable scale across different sales magnitudes.']
  if(tex.includes('A_t^')||tex==='s')return ['Hill shape','Higher values steepen the transition around half saturation. Responses below that point fall and responses above it rise.']
  if(main==='d'||tex==='s_d')return ['Spread of seed differences','The sample standard deviation measures variation across seeds. Larger spread makes the confidence interval wider.']
  if(!isLab)return ['Seed index','Identifies one simulated data draw. Matching models on the same seed makes their errors directly comparable.']
 }
 if(isResults){
  if(key==='p')return ['Holm-adjusted p-value','Accounts for testing four hypotheses. A small adjusted value gives evidence against equal mean errors under the test assumptions.']
  if(key==='P')return ['Fit success percentage','The fraction of attempted fits passing the specified checks, expressed as a percentage. High success alone does not guarantee accurate estimates.']
  if(key==='N'&&tex.includes('pass')&&main.includes('pass'))return ['Successful fits','The numerator counts fits that passed the model’s checks. More passes at a fixed total raise the percentage.']
  if(key==='N'&&/fit|pass/.test(tex))return ['Attempted fits','All attempts are in the denominator, including those that failed. Extra failures lower the success percentage.']
  if(key==='J')return ['True total interference','The sum of the simulated pair effects. Individual errors can cancel, so this measure can look accurate even when some pairs are wrong.']
 }
 if(key==='e'&&tex.includes('e_{'))return ['Model error','The selected model’s error for the indicated seed or condition. Subtracting errors on matched data gives the paired comparison.']
 if(key==='γ'&&main==='0')return ['Environmental intercept','Sets the index when inputs are zero. Increasing it raises the baseline decay rate even under typical conditions.']
 if(key==='θ'&&!isLab)return ['Pair coefficient','Scales an interaction feature or its environmental modulation. A negative coefficient reverses the contribution of a positive feature.']
 if(key==='δ'&&tex.includes('delta_'))return ['Environmental slopes','These weights let current conditions change one pair’s contribution. Larger magnitudes increase sensitivity to that condition.']
 if(key==='S'&&!tex.includes('sum')&&!isResults){
  if(tex.includes('I+S')||node.closest('[data-match="I+S"]'))return ['Free interaction matrix','Each off-diagonal entry directly sets one reference pair effect. These free choices need not yield a positive semidefinite matrix.']
  if(!node.closest('#chapterNote'))return ['Matrix before normalization','Dividing each pair entry by the geometric mean of its diagonal entries converts it to a unit-diagonal relationship matrix.']
 }
 if(key==='u'&&(/tanh|mathbf u|u_i/.test(tex)))return ['Factor loading','A bounded channel weight. The product of two loadings sets the sign and size of their reference interaction.']
 if(key==='v'&&tex.includes('v_i'))return ['Unconstrained loading parameter','The hyperbolic tangent maps this fitted number into a loading between −1 and 1.']
 if(key==='x'&&tex.includes('raw'))return ['Raw features','Untransformed media and controls enter the linear benchmark without explicit carryover or saturation.']
 if(key==='W'&&!isLab)return ['Embedding weights','Map the environmental inputs into a channel position. Changing them changes how far channels move apart as conditions vary.']
 if(key==='b'&&tex.includes('mathbf b'))return ['Embedding offset','Sets the channel’s position when environmental inputs are zero. Its distance to other offsets affects initial retention.']
 if(key==='c'&&!isLab&&!document.querySelector('#branches'))return ['Control variables','Additional predictors help explain sales variation that would otherwise be attributed to media.']
 if(key==='K'&&/T_k|tree/.test(tex+node.closest('p')?.textContent))return ['Tree count','The forest averages this many tree forecasts. More trees can smooth variation between individual forecasts.']
 if(key==='k'&&!isResults)return ['Tree index','Identifies one tree in a forest or boosting ensemble. Its prediction enters the average or sum.']
 if(key==='f'&&tex.includes('f_{'))return ['Earlier feature block','The fitted contribution from the indicated earlier model’s features. The new terms add flexibility beyond that baseline.']
 if(key==='β'&&main.includes('add'))return ['Additive anchor','A training-only estimate from the additive model. The anchor penalty pulls fitted channel responses toward this estimate.']
 return definitions[key]
}
const card=document.createElement('aside')
card.id='mathHelp'
card.hidden=true
card.setAttribute('aria-label','Variable explanation')
card.innerHTML='<div class="helpTitle"><strong></strong><button aria-label="Close explanation">×</button></div><p></p><div class="helpNav"><button aria-label="Previous symbol">←</button><span></span><button aria-label="Next symbol">→</button></div>'
document.body.append(card)
const [close,prev,next]=card.querySelectorAll('button')
const hint=document.createElement('p')
hint.className='mathHint'
hint.textContent='Hover or tap a symbol to explore it. Use Tab and the arrow keys to move through equations.'
document.querySelector('main').prepend(hint)
const info=new WeakMap()
let current,pinned=false,timer,owner
const tokens=root=>Array.from(root.querySelectorAll('.mathToken'))
function hide(){
 clearTimeout(timer);timer=null
 current?.classList.remove('inspecting')
 owner?.removeAttribute('aria-describedby')
 current=owner=null;pinned=false;card.hidden=true
}
function position(){
 if(!current?.isConnected)return hide()
 const b=current.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight
 const width=document.documentElement.clientWidth,height=innerHeight
 if(b.bottom<0||b.top>height)return hide()
 card.style.left=Math.max(10,Math.min(width-w-10,b.left+b.width/2-w/2))+'px'
 card.style.top=Math.max(8,Math.min(height-h-8,b.top>h+14?b.top-h-10:b.bottom+10))+'px'
}
function show(token,lock=false){
 if(!token)return
 clearTimeout(timer);timer=null
 current?.classList.remove('inspecting')
 owner?.removeAttribute('aria-describedby')
 current=token;pinned=lock
 const equation=token.closest('.katex'),list=tokens(equation)
 owner=equation.closest('button')||equation
 const [title,body]=info.get(token)
 token.classList.add('inspecting')
 card.querySelector('strong').textContent=token.textContent+' · '+title
 card.querySelector('p').textContent=body
 card.querySelector('.helpNav span').textContent=(list.indexOf(token)+1)+' of '+list.length
 card.querySelector('.helpNav').hidden=list.length<2
 card.hidden=false
 owner.setAttribute('aria-describedby','mathHelp')
 position()
}
function step(delta){
 if(!current)return
 const list=tokens(current.closest('.katex'))
 const target=list[(list.indexOf(current)+delta+list.length)%list.length]
 show(target,true)
}
function decorate(root){
 if(info.has(root))return
 info.set(root,true)
 const tex=root.querySelector('annotation')?.textContent||''
 for(const node of root.querySelectorAll('.katex-html .mord,.katex-html .mbin,.katex-html .mop')){
 if(node.childElementCount||!node.textContent.trim())continue
 const entry=explain(node,tex)
 if(!entry)continue
 info.set(node,entry);node.classList.add('mathToken')
 }
 const list=tokens(root)
 if(!list.length)return
 const control=root.closest('button,summary,label')
 if(!control){
 root.tabIndex=0
 root.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Escape')
 }
}
const main=document.querySelector('main')
main.querySelectorAll('.katex').forEach(decorate)
new MutationObserver(records=>{
 if(current&&!current.isConnected)hide()
 for(const record of records)for(const el of record.addedNodes){
 if(el.nodeType!==1)continue
 if(el.matches('.katex'))decorate(el)
 else el.querySelectorAll('.katex').forEach(decorate)
 }
}).observe(main,{childList:true,subtree:true})
function target(e){
 const direct=e.target.closest('.mathToken')
 if(direct)return direct
 const eq=e.target.closest('.katex')
 if(!eq)return
 let best,dist=e.pointerType==='touch'?18:6
 for(const token of tokens(eq)){
 const b=token.getBoundingClientRect()
 const d=Math.hypot(Math.max(b.left-e.clientX,0,e.clientX-b.right),Math.max(b.top-e.clientY,0,e.clientY-b.bottom))
 if(d<dist){best=token;dist=d}
 }
 return best
}
function delay(){clearTimeout(timer);timer=setTimeout(()=>{if(!pinned)hide()},240)}
main.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||pinned)return
 const token=target(e)
 if(token){clearTimeout(timer);timer=null;if(token!==current)show(token)}
 else if(current&&!timer)delay()
})
main.addEventListener('pointerout',e=>{if(!pinned&&current&&e.target.closest('.mathToken,.katex'))delay()})
card.onpointerenter=()=>clearTimeout(timer)
card.onpointerleave=()=>{if(!pinned)delay()}
document.addEventListener('click',e=>{
 if(card.contains(e.target))return
 const token=target(e)
 if(!token||token===current&&pinned){hide();return}
 show(token,true)
},true)
main.addEventListener('focusin',e=>{
 const token=e.target.matches('.katex,button')&&tokens(e.target)[0]
 if(token&&e.target.matches(':focus-visible'))show(token)
 else if(e.target!==owner)hide()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){hide();return}
 if(!current||(!card.contains(e.target)&&owner!==e.target))return
 if(['ArrowRight','ArrowLeft'].includes(e.key)){
 e.preventDefault();step(e.key==='ArrowRight'?1:-1)
 }
})
prev.onclick=()=>step(-1);next.onclick=()=>step(1);close.onclick=hide
window.addEventListener('scroll',()=>{if(current)position()},{capture:true,passive:true})
window.addEventListener('resize',()=>{if(current)position()})
})()
