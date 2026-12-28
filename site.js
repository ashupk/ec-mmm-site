const models=[["FreeDynamic", 0.123636924988236, 0.13145786321033254, 1.0], ["IndependentEnv", 0.16372133050487905, 0.0443866153993611, 0.9333333333333333], ["RidgeDynamic", 0.1493873432381427, 0.05931646417401423, 1.0], ["V4-B", 0.12309232808616281, 0.024467691723358023, 1.0], ["V4-D", 0.16662370195352208, 0.39035885516216223, 1.0], ["V4-K", 0.12315849686815146, 0.03626633455382185, 0.9833333333333333]],tests=[["V4-B vs RidgeDynamic", "Sales", "-0.02630", "[-0.02842, -0.02417]", "4.81e-21"], ["V4-B vs V4-D", "Sales", "-0.04353", "[-0.04627, -0.04079]", "9.05e-24"], ["V4-B vs IndependentEnv", "Sales", "-0.04063", "[-0.04324, -0.03801]", "1.32e-23"], ["V4-K vs FreeDynamic", "Interaction", "-0.09519", "[-0.11726, -0.07312]", "1.04e-09"]];
const el=id=>document.getElementById(id)
function tabs(id,fn){
 const buttons=[...el(id).children]
 buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fn(i)})
 buttons[0].click()
}
const canvas=el('waves')
if(canvas){
 const c=canvas.getContext('2d')
 canvas.width=1550;canvas.height=1000;c.scale(2,2)
 let phase=0
 function draw(){
 c.clearRect(0,0,775,500)
 c.fillStyle='#d5d3cb'
 for(let x=15;x<770;x+=18)for(let y=16;y<490;y+=18)c.fillRect(x,y,1.6,1.6)
 for(let k=0;k<2;k++){
 c.strokeStyle=k?'#e2532c':'#344abd'
 for(let j=-30;j<=30;j++){
 c.beginPath()
 for(let x=0;x<=775;x+=2){
 const u=x/775,t=Math.sin(Math.PI*u),p=phase*Math.PI/2
 const y=250+Math.pow(t,.83)*(147*Math.sin(10*u-1.9+j*.026+k*p)+j*1.8+(k?1:-1)*36*Math.sin(6*u))+j*.32
 c.lineTo(x,y)
 }
 c.globalAlpha=.35+.5*(1-Math.abs(j/31));c.lineWidth=1.55;c.stroke()
 }}
 c.globalAlpha=1
 }
 tabs('phase',i=>{phase=i;draw();el('caption').textContent=['01 / Reinforcing signals · positive interaction','02 / Quarter-cycle shift · zero average overlap in a cycle','03 / Opposing signals · negative interaction'][i]})
}
if(el('branches')){
 let paths=''
 for(let i=-28;i<=28;i++)for(let k of [-1,1]){
 paths+='<path d="M5 150 C150 '+(150+i)+' 165 '+(150-i*1.4)+' 230 '+(150+k*40+i*.7)+' S345 '+(150+k*105+i)+' 475 '+(150+k*80+i*1.4)+'" fill="none" stroke="'+(k>0?'#ff9675':'#91a7ff')+'" opacity=".58"/>'
 }
 el('branches').innerHTML=paths
 const names=['TV','YouTube','Facebook','Instagram','Print','Radio']
 let points=names.map((v,i)=>[210+125*Math.cos(i*Math.PI/3),175+135*Math.sin(i*Math.PI/3)])
 let m=''
 points.forEach(([x,y],i)=>points.slice(i+1).forEach(([a,b])=>m+='<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="#6576bf" stroke-width="1.6"/>'))
 points.forEach(([x,y],i)=>m+='<circle cx="'+x+'" cy="'+y+'" r="8" fill="#c5422a"/><text x="'+x+'" y="'+(y+(i<3?28:-18))+'" text-anchor="middle" fill="#19223c" font-size="16">'+names[i]+'</text>')
 el('matrix').innerHTML=m
}
function bar(name,value,width,hot){
 return '<div class="row"><span>'+name+'</span><b>'+value+'</b></div><div class="bar"><i class="'+(hot?'hot':'')+'" style="width:'+width+'%"></i></div>'
}
if(el('reset')){
 const inputs=['v0','v1','v2'].map(el)
 function mix(){
 let [a,b,c]=inputs.map((v,i)=>{el('o'+i).value=v.value;return +v.value})
 const n=2*c*Math.sqrt(a*b),total=a+b+n,scale=Math.max(total,a+b,1)
 equations.render(el('calcMath'),'$$J=2('+c+')\\sqrt{'+a+'\\cdot '+b+'}\\approx '+n.toFixed(1)+'$$$$Y\\approx '+total.toFixed(1)+'$$')
 el('kind').textContent=n>0?'Reinforcing':n<0?'Offsetting':'Additive'
 el('total').textContent=total.toFixed(1)+' units'
 el('bars').innerHTML=bar('Added separately',a+b,100*(a+b)/scale,false)+bar('Together',total.toFixed(1),100*total/scale,true)
 el('detail').textContent='The interaction '+(n<0?'subtracts ':'adds ')+Math.abs(n).toFixed(1)+' response units.'
 }
 inputs.forEach(v=>v.oninput=mix);el('reset').onclick=()=>{inputs.forEach(v=>v.value=v.defaultValue);mix()};mix()
}
if(el('chart')){
 tabs('metric',i=>{
 const rows=models.map(r=>[r[0],r[i+1]]).sort((a,b)=>i===2?b[1]-a[1]:a[1]-b[1])
 const max=i===2?1:rows[rows.length-1][1]
 equations.metric(el('overallMath'),[0,3,2][i])
 el('hint').textContent=['Sales RMSE measures prediction error. Lower is better.','Effective RMSE measures error in pair coefficients. Lower is better.','Share of fits passing each model’s success checks. Higher is better.'][i]
 el('chart').innerHTML=rows.map(([name,v])=>bar(name,i===2?(v*100).toFixed(1)+'%':v.toFixed(5),100*v/max,name==='V4-K'||name==='FreeDynamic')).join('')
 })
 for(const row of tests){
 const tr=el('tests').insertRow()
 row.forEach((v,i)=>{
 const cell=tr.insertCell()
 if(i<2)cell.textContent=v
 else equations.render(cell,'$'+v.replace(/e(-?\d+)$/,'\\times 10^{$1}')+'$')
 })
}
}
