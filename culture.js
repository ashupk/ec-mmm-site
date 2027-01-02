(()=>{
 const section=document.querySelector('#culture')
 const filters=[...section.querySelectorAll('.filters button')]
 const items=[...section.querySelectorAll('article')]
 const dialog=section.querySelector('dialog')
 let current
 filters.forEach((button,index)=>button.onclick=()=>{
  filters.forEach(b=>b.setAttribute('aria-pressed',b===button))
  items.forEach((card,i)=>card.hidden=index!==0&&Math.floor(i/2)!==index-1)
 })
 function show(item){
  current=item
  const poster=item.querySelector('.print').cloneNode(true)
  poster.querySelector('img').loading='eager'
  dialog.querySelector('#artImage').replaceChildren(poster)
  dialog.classList.toggle('designed',item.querySelector('.art').classList.contains('designed'))
  dialog.querySelector('#artTitle').textContent=item.querySelector('h3').textContent
  dialog.querySelector('#playLink').replaceChildren(item.querySelector('.links a').cloneNode(true))
  if(!dialog.open)dialog.showModal()
 }
 function step(d){
  const list=items.filter(item=>!item.hidden)
  show(list[(list.indexOf(current)+d+list.length)%list.length])
 }
 items.forEach(item=>item.querySelector('.art').onclick=()=>show(item))
 dialog.querySelector('.exit').onclick=()=>dialog.close()
 dialog.querySelectorAll('.pager button').forEach((b,i)=>b.onclick=()=>step(i?1:-1))
 dialog.onkeydown=e=>{
  if(e.key==='ArrowLeft')step(-1)
  if(e.key==='ArrowRight')step(1)
 }
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 section.addEventListener('error',e=>{
  if(e.target.tagName==='IMG')e.target.closest('.print').classList.add('missing')
 },true)
})()
