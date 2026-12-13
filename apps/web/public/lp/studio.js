(()=>{
const $=s=>document.querySelector(s)
const poster=$('#poster'),p=poster.getContext('2d')
function paint(hex){
 const color=(n,l)=>'hsl('+n+' 83% '+l+'%)'
 const hue=[7,258,216,161][hex]
 let seed=32;const random=()=> (seed=seed*16807%2147483647)/2147483647
 const grad=p.createLinearGradient(0,0,0,210)
 grad.addColorStop(0,color(hue,16));grad.addColorStop(.67,color(hue,65));grad.addColorStop(1,color(hue,90))
 p.fillStyle=grad;p.fillRect(0,0,540,210)
 for(let i=0;i<150;i++){p.fillStyle='#fff9';p.fillRect(random()*540,random()*120,1.5,1.5)}
 p.fillStyle='#fff1d8';p.beginPath();p.arc(399,88,53,0,7);p.fill()
 for(let i=0;i<8;i++){
  p.fillStyle=color(hue,52-5*i)
  p.beginPath();p.moveTo(0,210)
  for(let x=0;x<=540;x++)p.lineTo(x,118+i*14+17*Math.sin(x*.014+i*.53)+10*Math.sin(x*.028+i*.4)+random()*3)
  p.lineTo(540,210);p.fill()
 }
}
const colors=[...document.querySelectorAll('#colors button')]
colors.forEach((chip,i)=>chip.onclick=()=>{
 colors.forEach(b=>b.setAttribute('aria-pressed',b===chip))
 $('#marca').style.setProperty('--brand',chip.style.getPropertyValue('--chip'))
 paint(i)
 document.querySelector('.deck').style.setProperty('--picked',chip.style.getPropertyValue('--chip'))
 if(!reduced.matches)poster.animate([{opacity:.6},{opacity:1}],250)
})
colors[0].click()
const stage=$('.stage'),buttons=[...document.querySelectorAll('.walk button')]
let pos=0
function show(i){
 pos=i
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 stage.dataset.step=i
 $('#caption').textContent=['tinta-app / main','Tinta · Tom '+document.querySelector('#voices [aria-pressed=true]').textContent.toLowerCase(),'Sexta-feira · 10h'][i]
 $('#nextStep').setAttribute('aria-label',i===2?'Voltar ao início':'Próximo passo')
}
buttons.forEach((b,i)=>b.onclick=()=>show(i))
$('#nextStep').onclick=()=>show((pos+1)%3)
stage.onpointermove=e=>{
 if(reduced.matches||e.pointerType!=='mouse')return
 const b=stage.getBoundingClientRect()
 stage.style.setProperty('--tilt',((e.clientX-b.left)/b.width-.5)*28+'deg')
}
stage.onpointerleave=()=>stage.style.setProperty('--tilt','0deg')
show(0)
})()
document.getElementById('voices').addEventListener('click',()=>{if(document.querySelector('.stage').dataset.step==='1')document.getElementById('caption').textContent='Tinta · Tom '+document.querySelector('#voices [aria-pressed=true]').textContent.toLowerCase()})
