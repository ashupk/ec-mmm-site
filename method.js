(()=>{
const $=id=>document.getElementById(id)
const models={}
const cache=new Map()
function typeset(text){
 return text.replace(/(\${1,2})([^$]+)\1/g,(whole,delimiter,tex)=>{
 if(!cache.has(whole))cache.set(whole,katex.renderToString(tex,{displayMode:delimiter.length===2,throwOnError:true,trust:false}))
 return cache.get(whole)
 })
}
for(const node of document.querySelectorAll('[data-math]'))node.innerHTML=typeset(node.textContent)
const notes=[
 'The pair feature $p_{ij,t}$ is the geometric mean of transformed exposures $x$ for channels $i$ and $j$ in week $t$.',
 'Across $N$ comparisons, $v_n$ is the known value at index $n$ and $\\hat v_n$ its estimate. RMSE is root mean squared error.',
 '$C_t$ is this week’s coherence, $C_{t-1}$ last week’s, $D_t$ retention, $R$ the reference and $r$ the recovery fraction. $\\odot$ multiplies matching entries.',
 '$R$ normalizes the product of the loading matrix $L$ and its transpose $L^\\top$ plus the identity $I$. The correlation operator rescales the diagonal to one.',
 '$Q_{ij,t}$ is the effective pair coefficient. $\\beta_i$ and $\\beta_j$ are channel response strengths and $C_{ij,t}$ is their coherence in week $t$.',
 '$\\Delta$ averages the difference in error $e$ between models A and B across $S$ seeds indexed by $s$. A negative value favors A.'
]

const add=(id,name,...rows)=>models[id]={name,rows}
const early=[
['Seasonal naïve','$$\\hat y_t=y_{t-52}$$','Uses the series mean when last year’s observation is missing.'],
['Linear regression','$$\\hat y=b+\\mathbf w^\\top\\mathbf x_{\\rm raw}$$','Fits raw media and controls by least squares.'],
['Constrained MMM','$$\\hat y=b+\\boldsymbol\\beta^\\top\\mathbf x,\\quad\\boldsymbol\\beta\\ge0$$','Adstock carries exposure forward. Hill saturation flattens the response as exposure increases.'],
['Pair interactions','$$\\hat y_t=b_t+\\sum_i\\beta_i x_{i,t}+\\sum_{i<j}\\theta_{ij}p_{ij,t}$$','Ridge regression adds a separate coefficient for each pair without M2’s sign constraint.'],
['Environmental interactions','$$f_{3,t}+\\sum_{i<j}\\boldsymbol\\delta_{ij}^\\top\\mathbf z_t\\,p_{ij,t}$$','Ridge regression lets each pair respond to current conditions.'],
['Lagged interactions','$$f_{4,t}+\\sum_{\\ell\\in\\{1,2,4\\}}\\sum_{i<j}\\theta_{ij,\\ell}p_{ij,t-\\ell}$$','Adds pair features from 1, 2 and 4 weeks earlier to the ridge fit.'],
['Random forest','$$\\hat y=\\frac1K\\sum_{k=1}^K T_k(\\mathbf x,\\mathbf c)$$','Averages tree predictions. Interactions can enter through successive splits.'],
['XGBoost','$$\\hat y=b+\\sum_k f_k(\\mathbf x,\\mathbf c)$$','Adds successive trees to improve the fitted response.']]
early.forEach(([name,eq,why],i)=>add('M'+i,name,'No explicit coherence matrix',eq,'No coherence update',why))
const full='$$R=LL^\\top$$Full PSD reference with unit-length rows of a triangular $L$.'
const factor='$$R=\\mathbf u\\mathbf u^\\top+\\operatorname{diag}(1-u_i^2)$$One loading per channel, $u_i=\\tanh(v_i)$.'
const rank=k=>'$$R=\\operatorname{corr}(LL^\\top+I)$$Uses '+k+' factor'+(k===1?'':'s')+' in $L$.'
const identity='$I$ has no off-diagonal effects.',fixed='$$C_t=R$$Fixed every week.',none='No attenuation or recovery.'
const dynamic='$$C_t=(1-r)D_t\\odot C_{t-1}+rR$$'
const recurrence=dynamic+'Starting at $C_0=R$.'
const all='$$\\eta_t=\\gamma_0+\\boldsymbol\\gamma^\\top\\mathbf z_t$$Gaussian retention. CPI, GDP growth, festivals and rainfall.'
const scalar='$$\\eta_t=\\gamma_0+\\gamma_1\\,\\mathrm{CPI}_t$$Gaussian retention. One environmental input.'
const regular='Tune shrinkage on reference off-diagonals $\\sum_{i<j} R_{ij}^2$ and environmental slopes when present.'
const partial='Pool brand responses by penalizing differences in $\\log\\beta$ across brands.'
const anchor=regular+' Also penalize $\\lVert\\log\\boldsymbol\\beta-\\log\\boldsymbol\\beta_{\\rm add}\\rVert_2^2$.'
const economic='Shrink brand-specific reference terms $\\sum_{i<j}(Q^{\\rm ref}_{ij}/s_y)^2$ and environmental slopes.'
const initial='$$R=\\operatorname{corr}(LL^\\top+\\varepsilon I)$$'
const learned='$$D_{ij,t}=\\exp(-\\lVert\\mathbf h_i-\\mathbf h_j\\rVert_2^2)$$Learned channel positions $\\mathbf h_i=W_i\\mathbf z_t+\\mathbf b_i$.'
const panel='Estimate responses and controls jointly in the original panel experiment.'
const additive='$$C_t=I$$ Only baseline and individual contributions remain.'
add('M8a','Additive panel',identity,additive,none,panel)
add('M8b','Static panel',initial,fixed,none,panel)
for(const [id,name,atten] of [['M9a','Constant decay','$$D_{ij,t}=e^{-\\operatorname{softplus}(\\gamma_0)}$$All distinct pairs.'],['M9b','Environmental decay','$$D_{ij,t}=e^{-\\operatorname{softplus}(\\gamma_0+\\boldsymbol\\gamma^\\top\\mathbf z_t)}$$All distinct pairs.'],['M10','Embedding kernel',learned],['M11','Free embedding kernel',learned]]){
 add(id,name,id==='M11'?'Symmetric $\\tanh$ entries with unit diagonal. PSD is not guaranteed.':initial,dynamic+'Starting at $C_0=I$.',atten,panel)
}
add('V2-A','Pooled additive',identity,additive,none,partial)
add('V2-B','Static',full,fixed,none,regular)
add('V2-C','Instantaneous',full,'$$C_t=D_t\\odot R$$ No previous state.',scalar,regular)
add('V2-D','Scalar dynamic',full,recurrence,scalar,regular)
add('V2-E','Factor dynamic',factor,recurrence,scalar,regular)
add('V2-F','Pooled factor',factor,recurrence,scalar,regular+' '+partial)
add('V2-G','Full dynamic',full,recurrence,all,regular)
for(const id of ['V3-A','V4-A'])add(id,'Additive',identity,additive,none,'Estimate individual media responses without pair terms.')
add('V3-B','Full dynamic',full,recurrence,all,regular)
for(const [i,k] of [1,2,3,2,3].entries())add('V3-'+'CDEFG'[i],(i>2?'Anchored ':'')+k+'-factor',rank(k),recurrence,all,i>2?anchor:regular)
add('V3-H','Anchored full',full,recurrence,all,anchor)
for(const id of ['V3-I','V4-J'])add(id,'Classical interactions','Free pair coefficients. No PSD constraint.','$$C_{ij,t}=\\theta_{ij,0}+\\boldsymbol\\theta_{ij}^\\top\\mathbf z_t$$For $i\\ne j$.','Current conditions enter linearly. No recursive state.','Penalize the 75 pair coefficients, five per pair.')
add('V4-B','One factor',rank(1),recurrence,all,regular)
add('V4-C','Two factors',rank(2),recurrence,all,regular)
add('V4-D','Static',full,fixed,none,regular)
add('V4-E','Unpenalized full',full,recurrence,all,'Fit by residual error alone.')
add('V4-F','Full Q penalty',full,recurrence,all,economic)
add('V4-G','Two-factor Q penalty',rank(2),recurrence,all,economic)
add('V4-H','Constant rate',full,recurrence,'Gaussian $D$ with $\\eta_t=\\gamma_0$. No changing environmental inputs.',regular)
add('V4-I','Four-week lag',full,recurrence,'Gaussian $D$ uses $\\mathbf z_{t-4}$. Early weeks repeat the first observation.',regular)
add('V4-K','Full coherence penalty',full,recurrence,all,regular)
add('FreeDynamic','Free dynamic','$$R=I+S$$With 15 free symmetric off-diagonals and no PSD guarantee.',recurrence,all,regular)
for(const [id,name,rule] of [['IndependentEnv','Environmental control','Replace environmental innovations and shock timing in the kernel while retaining the original baseline controls.'],['Lag1','One-week lag','Use $\\mathbf z_{t-1}$ in the kernel.'],['Lag8','Eight-week lag','Use $\\mathbf z_{t-8}$ in the kernel.']])add(id,name,rank(1),recurrence,rule,regular)
for(const [id,name,term] of [['RidgeAdd','Additive ridge','Individual terms only'],['RidgeInteraction','Pair ridge','Add brand-specific $2\\sqrt{x_i x_j}$ features'],['RidgeDynamic','Dynamic ridge','Multiply pair features by a constant, current and one-week lagged environmental inputs']])add(id,name,'Linear design matrix $X$ with baseline and media features.',term+'.','No recursive coherence state.','$$\\lVert\\mathbf y-X\\mathbf w\\rVert_2^2+\\alpha\\lVert\\mathbf w\\rVert_2^2$$Standardized features with a separate intercept.')
add('ElasticInteraction','Elastic net','Linear design matrix $X$ with baseline and media features.','Add brand-specific $2\\sqrt{x_i x_j}$ features.','No recursive coherence state.','Combine absolute and squared coefficient penalties with an equal mixing ratio.')

const chapters=[
['01 · Panel','Do pairs help forecasts?','$$p_{ij,t}=\\sqrt{x_{i,t}x_{j,t}}$$','I started with weekly sales and six channels. A seasonal forecast, regression, constrained MMM and trees gave me benchmarks. Pair features let TV and YouTube act together.','M8–M11 use a matrix to link the 15 pair effects. M10 learns environmental positions for each channel. M11 tests how much the matrix constraint matters.','M3','M10'],
['02–03C · Recovery','Could the model be right for the wrong reason?','$$\\mathrm{RMSE}=\\sqrt{\\frac1N\\sum_{n=1}^N(\\hat v_n-v_n)^2}$$','Notebook 02 audits the first forecasts. In 03 I simulate outcomes from known parameters. Two wrong pair estimates can cancel in sales, so I also check the pairs themselves.','03B fixes selected parameters at their true values and examines the sensitivity of the fit. 03C varies noise, correlation and panel length and uses profiles and bootstrap intervals. The simpler Gaussian kernel leads into V2.','M10','V2-G'],
['V2 · Memory','What should carry over?','$$C_t=(1-r)D_t\\odot C_{t-1}+rR$$','I replaced learned channel positions with a fixed distance map. V2-C reacts only to this week. V2-D lets the previous relationship persist and rebuilds a fraction $r$ toward the reference $R$.','V2-E and F simplify the reference. F also pools brand responses. V2-G brings all four environmental variables into a 44-parameter benchmark.','V2-C','V2-D'],
['V3 · Structure','How many factors do we need?','$$R=\\operatorname{corr}(LL^\\top+I)$$','A full six-channel reference has 15 pair entries. Instead, I let each channel load on one, two or three shared factors. This makes it possible to test how much structure the data can support.','I also tested pulling response estimates toward an additive fit. That anchor is an estimate from the training weeks and can itself be biased.','V3-C','V3-F'],
['V4 · Attribution','Which quantity should we shrink?','$$Q_{ij,t}=\\sqrt{\\beta_i\\beta_j}\\,C_{ij,t}$$','The same coherence can have very different sales implications for two brands. $Q$ combines coherence with response strength. The actual pair contribution is $2Q_{ij,t}\\sqrt{x_{i,t}x_{j,t}}$.','V4-F and G penalize reference $Q$ terms. V4-K penalizes the unscaled reference relationships. V4-E provides a full dynamic comparison with no penalty.','V4-F','V4-K'],
['07–07C · Tests','Does the advantage hold on new seeds?','$$\\Delta=\\frac1S\\sum_{s=1}^S(e_{A,s}-e_{B,s})$$','07 added classical benchmarks. 07B repaired the Ridge success check so finite fits were counted correctly. 07C uses a new seed block to test selected models.','These are evaluation stages. V4-B versus IndependentEnv tests environmental information. V4-K versus FreeDynamic compares two parameterizations, so optimization differences may also explain the result.','V4-B','IndependentEnv']]
const selectors=[$('leftModel'),$('rightModel')]
const titles=['Reference or features','Response or weekly update','Environmental rule','Estimation']
function compare(){
 const [a,b]=selectors.map(s=>models[s.value])
 const selected=a.rows.concat(b.rows).join(' ')
 for(const item of document.querySelectorAll('#symbols [data-match]'))item.hidden=!item.dataset.match.split('|').some(t=>selected.includes(t))
 const changes=titles.filter((_,i)=>a.rows[i]!==b.rows[i])
 $('changes').textContent=changes.length?'Different assumptions · '+changes.join(' / '):selectors[0].value===selectors[1].value?'Same model selected. Try another model on either side.':'Same core specification. The notebooks may use different data, tuning grids or evaluation targets.'
 $('specs').innerHTML=titles.map((t,i)=>'<div class="spec '+(changes.includes(t)?'changed':'')+'"><b>'+t+'</b><div><p>'+typeset(a.rows[i])+'</p><p>'+typeset(b.rows[i])+'</p></div></div>').join('')
}
for(const select of selectors){
 for(const [id,m] of Object.entries(models))select.add(new Option(id+' · '+m.name,id))
 select.onchange=compare
}
function pick(a,b){selectors[0].value=a;selectors[1].value=b;compare()}
for(const [name,a,b] of [['Memory','V2-C','V2-D'],['Factor count','V3-C','V3-E'],['Anchoring','V3-D','V3-F'],['Penalty','V4-E','V4-K'],['Q vs R','V4-F','V4-K'],['PSD constraint','V4-K','FreeDynamic']]){
 const btn=document.createElement('button');btn.textContent=name;btn.onclick=()=>pick(a,b);$('quick').append(btn)
}
function selectButton(button){
 for(const b of button.parentNode.querySelectorAll('button'))b.setAttribute('aria-pressed',String(button===b))
}
for(const [index,[name,title,formula,why,next,a,b]] of chapters.entries()){
 const btn=document.createElement('button');btn.textContent=name
 btn.onclick=()=>{
 selectButton(btn)
 for(const [id,v] of Object.entries({label:name,question:title,idea:formula,why,next}))$(id).innerHTML=typeset(v)
 $('chapterNote').innerHTML=typeset(notes[index])
 $('example').textContent='Compare '+a+' and '+b+' ↓'
 $('example').onclick=()=>pick(a,b)
 }
 $('steps').append(btn)
}
$('steps').firstChild.click()
const params=new URLSearchParams(location.search)
const chosen=['a','b'].map(k=>params.get(k))
if(chosen.every(id=>Object.hasOwn(models,id)))pick(...chosen)
else pick('V4-F','V4-K')
document.querySelectorAll('.parts button').forEach((b,i)=>{
 b.onclick=()=>{selectButton(b);$('term').innerHTML=typeset([
 'Baseline $b_t$ captures the expected outcome from controls before the modeled media contribution.',
 'Individual response adds up the channel contributions. With TV at 60 and YouTube at 40, this term is 100.',
 'The pair term counts each of the 15 pairs once. For TV and YouTube at 60 and 40 with coherence 0.30, the extra term is about +29.4 units. Negative coherence would subtract units.'
 ][i])}
 if(i===2)b.click()
})
const sliders=['refVal','retain','recover'].map($)
function simulate(){
 const [r,d,g]=sliders.map((el,i)=>{const v=+el.value;$(['refText','retainText','recoverText'][i]).textContent=v.toFixed(2);return v})
 const scale=2*Math.sqrt(60*40),fixed=[],instant=[],memory=[]
 let prev=r
 for(let t=0;t<=16;t++){
 const retention=t>=5&&t<=8?d:1
 prev=(1-g)*retention*prev+g*r
 fixed.push(scale*r);instant.push(scale*retention*r);memory.push(scale*prev)
 }
 const x=t=>50+t*29,y=v=>126-v*1.3
 const colors=['#19223c','#c5422a','#4056ba']
 $('paths').innerHTML='<rect x="180.5" y="14" width="116" height="222" fill="#f8e3d2"/>'+
 [-80,-40,0,40,80].map(v=>'<text x="42" y="'+(y(v)+5)+'" text-anchor="end">'+v+'</text><path d="M50 '+y(v)+'H514" stroke="#c9c9c3"/>').join('')+
 [0,4,8,12,16].map(t=>'<text x="'+x(t)+'" y="255" text-anchor="middle">'+t+'</text>').join('')+
 '<text x="283" y="278" text-anchor="middle">Week</text>'+
 [memory,instant,fixed].map((series,i)=>'<polyline points="'+series.map((v,t)=>x(t)+','+y(v)).join(' ')+'" stroke="'+colors[2-i]+'" fill="none" stroke-width="'+[5,3,2][i]+'" stroke-dasharray="'+['none','9 6','3 5'][i]+'"/>').join('')
 const num=v=>v<0?'('+v.toFixed(2)+')':v.toFixed(2)
 $('worked').innerHTML=typeset('Week 5 · first dynamic update'+
 '$$C_5=(1-r)D R+rR$$'+
 '$$='+num(r)+'\\,[(1-'+num(g)+')'+num(d)+'+'+num(g)+']$$'+
 '$$2 C_5\\sqrt{60\\times40}\\approx '+memory[5].toFixed(2)+'$$')
 $('message').textContent='At week 9 the instant effect returns to '+fixed[9].toFixed(1)+' units. The dynamic effect is '+memory[9].toFixed(1)+' at week 9 and '+memory[16].toFixed(1)+' at week 16.'
}
sliders.forEach(s=>s.oninput=simulate)
$('restore').onclick=()=>{sliders.forEach(s=>s.value=s.defaultValue);simulate()}
simulate()
})()
