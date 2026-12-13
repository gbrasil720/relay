const menu=document.querySelector('details'),mobile=matchMedia('(max-width:870px)'),links=[...document.querySelectorAll('nav a')]
function adapt(){menu.open=!mobile.matches}
adapt();mobile.addEventListener('change',adapt)
links.forEach(a=>a.onclick=()=>{if(mobile.matches)menu.open=false})
const sections=links.map(a=>document.querySelector(a.hash))
function track(){
 const max=document.documentElement.scrollHeight-innerHeight
 document.querySelector('#progress').style.transform='scaleX('+Math.min(1,scrollY/max)+')'
 let i=sections.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.32)
 if(scrollY>=max-2)i=9
 links.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
addEventListener('scroll',track,{passive:true});track()
const canvas=document.querySelector('#lock'),ctx=canvas.getContext('2d')
canvas.width=800;canvas.height=600
let seed=44
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const particles=Array.from({length:1500},()=>[rand()*6.28,rand(),rand(),rand()])
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let frame,prev=-100,visible=true
function draw(time){
 if(!visible)return
 if(time-prev>42||motion.matches){
 prev=time
 ctx.clearRect(0,0,800,600)
 for(const [angle,r,s,h] of particles){
 const a=angle+time*.00013*(1-r),x=Math.cos(a)*(200+r*230),y=Math.sin(a)*(148+r*175)
 ctx.fillStyle=s>.92?'#ffbac1':'#f92b50';ctx.globalAlpha=(1-r)*s
 ctx.fillRect(400+x+y*.28,308+y-x*.27,2+h*4,2+h*4)
 }
 ctx.globalAlpha=1
 for(let y=0;y<23;y++)for(let x=-9;x<=9;x++){
 const d=Math.hypot(x,Math.min(0,y-6))
 if(y<9?d>6.4||d<3.8:((y===9||y===22)&&Math.abs(x)>8))continue
 ctx.fillStyle=y<9?(x<0?'#ffede7':'#eeb3bd'):y===9?'#ff8c9a':y>20?'#9e142e':(x+y)%3?'#e92a4a':'#ce1837'
 ctx.fillRect(392+x*18,80+y*18,16,16)
 }
 }
 if(!motion.matches)frame=requestAnimationFrame(draw)
}
function refresh(){cancelAnimationFrame(frame);prev=-100;draw(performance.now())}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(canvas)
motion.addEventListener('change',refresh)
