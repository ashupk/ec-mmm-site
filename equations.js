// Only trusted, locally authored expressions and numbers enter these templates.
const equations=(()=>{
 function render(node,text){
  node.innerHTML=text.replace(/(\${1,2})([^$]+)\1/g,(_,marks,tex)=>
   katex.renderToString(tex,{displayMode:marks.length===2,throwOnError:true,trust:false}))
 }
 document.querySelectorAll('[data-math]').forEach(node=>render(node,node.textContent))
 const metrics=[
  ['y','Sales','observed sales'],
  ['J','Interaction','total signed interaction across channel pairs'],
  ['','Fit success',''],
  ['Q','Effective','effective pair coefficient before exposure weighting']
 ]
 function metric(node,k){
  const [v,name,desc]=metrics[k]
  if(!v){
   render(node,'$$P_{\\rm fit}=100\\,\\frac{N_{\\rm pass}}{N}\\%$$Of $N$ attempted fits, $N_{\\rm pass}$ passed the model’s success check. $P_{\\rm fit}$ is their percentage.')
   return
  }
  render(node,'$$\\mathrm{RMSE}_{'+v+'}=\\sqrt{\\frac1N\\sum_{n=1}^N(\\hat '+v+'_n-'+v+'_n)^2}$$'+
   'For each fit, $'+v+'_n$ is the '+desc+' and $\\hat '+v+'_n$ its estimate. The index $n$ runs over $N$ test values. The chart reports the mean of the fits’ root mean squared errors.')
 }
 return {render,metric}
})()
