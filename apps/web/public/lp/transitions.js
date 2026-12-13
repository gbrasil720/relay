(()=>{
const $=s=>document.querySelector(s)
const clamp=n=>Math.max(0,Math.min(1,n))
const ease=t=>t*t*(3-2*t)
const seams=[]
// A red signal crosses each gap. Its position always follows the viewport.
for(const [selector,style] of [['#fluxo',1],['.lead',2],['#marca',3],['#ritmo',2],['#mcp',4],['#start',1],['#faq',2],['footer',0]]){
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 canvas.className='joinery'
 $(selector).append(canvas)
 seams.push({canvas,ctx:canvas.getContext('2d'),style,dir:seams.length%2===1?1:-1})
}
function paint({canvas,ctx:c,style,dir},progress){
 const w=canvas.width,h=canvas.height
 if(!w||!h)return
 c.clearRect(0,0,w,h)
 const center=h*.5,run=progress*1.36-.18
 const line=dir>0?run:1-run
 const dot=(x,y,s,alpha,color)=>{
  if(alpha<=.005)return
  c.fillStyle=color;c.globalAlpha=Math.min(1,alpha)
  c.fillRect(Math.round(x),Math.round(y),s,s)
 }
 const stride=5
 for(let x=0;x<w;x+=stride){
  const t=x/w,side=Math.sin(Math.PI*t),d=(line-t)*dir
  const beam=Math.exp(-d*d*105),wake=d>0?Math.exp(-d*7):0
  const seed=Math.sin(x*13.72+49)*738.52,noise=seed-Math.floor(seed)
  const amount=side*(.41+.59*beam)
  const color=beam>.93?'#ffb7b9':'#fa3254'
  if(style===0){
   const y=center+(noise-.5)*h*(.3+.57*beam)
   dot(x,y,noise>.85?3:2,amount*(.2+noise*.8),color)
   dot(x,center+(Math.sin(x*.23+progress*6)*h*.24),2,amount*.52,'#e22a4d')
   dot(x,center+(noise-.5)*h*.13,2,side*(.22+beam*.65),'#ed4966')
  }else if(style===1){
   for(let j=-2;j<=2;j++){
    const y=center+j*h*.17*Math.sin((t*2.7+progress*1.4)*Math.PI)*side
    dot(x,y,2,amount*(1-.22*Math.abs(j)),j===0?color:'#e33253')
   }
  }else if(style===2){
   dot(x,center,2,side*(.35+.6*beam),beam>.15?color:'#8a6b76')
   for(let j=1;j<5;j++)if(j<(beam+wake*.35)*noise*6){
    dot(x,center-j*5,2,side*(1-j*.17),color)
    dot(x,center+j*5,2,side*(1-j*.17),color)
   }
  }else if(style===3){
   let y=center+h*.2*Math.sin(t*8+progress*5)*side
   for(let j=0;j<4;j++)dot(x,y+(j-1.5)*(5+Math.cos(t*12)*4),2,amount*(1-j*.17),color)
  }else{
   const gain=(.08+.35*beam+.18*wake)*side
   const amp=h*gain*(.23+noise*.77)
   for(let j=0;j<=amp;j+=5)for(const sign of [-1,1])dot(x,center+sign*j,3,side*(.36+.55*beam)*(1-j/(amp+4)),color)
  }
 }
 c.globalAlpha=1
}
const parts=[]
function add(sel,x=0,y=40,scale=.98,angle=0,offset=0){
 document.querySelectorAll(sel).forEach((el,i)=>{
  el.classList.add('scroll-part')
  parts.push({el,x,y,scale,angle,offset:offset*i})
 })
}
add('main .intro',0,0,1)
add('#ferramentas h2, #fluxo h2, #start h2',0,36,.97)
add('.dock',0,65,.87)
add('.explain,#fluxo>p,.hint,.transport',0,30)
add('.router',0,42,1)
add('.lead h2,.frequency>div:first-child,.agentLead h2',-34,38)
add('.lead p,.agentLead>p',34,44)
add('.desk',0,78,.92)
add('.mailstage',-40,32,.94,-3)
add('#marca>div:nth-child(2)',36,52)
add('.machine',44,50,.88,2)
add('.unit',0,68,.91)
add('.walk button',-38,30,.98,0,.04)
add('.stage',46,26,.93)
add('#faq>div:first-child',0,40)
add('.answers details',22,22,1,0,.013)
add('.closing',0,44,.94)
let frame=0
const travel=[$('.stage'),$('.mailstage')]
function update(){
 frame=0
 const H=innerHeight,small=innerWidth<740,still=reduced.matches
 const all=parts.map(({el})=>{
  let top=0
  for(let parent=el;parent;parent=parent.offsetParent)top+=parent.offsetTop
  return {top:top-scrollY,height:el.offsetHeight}
 })
 const gaps=seams.map(s=>s.canvas.getBoundingClientRect())
 const panels=travel.map(x=>x.getBoundingClientRect())
 for(const [i,p] of parts.entries()){
  const r=all[i],s=p.el.style
  const {top,height}=r
  const down=1-ease(clamp(((H-top)/H-p.offset)/.31))
  const up=1-ease(clamp((top+height)/(H*.21)))
  const amt=still?0:Math.max(down,up*.8)
  if(p.last===amt&&p.lastUp===up&&p.lastSmall===small)continue
  p.last=amt;p.lastUp=up;p.lastSmall=small
  const k=small?.52:1
  const shift=still?0:k*(down*p.y-up*Math.min(36,p.y)*.75)
  const scale=1-(1-p.scale)*amt
  s.setProperty('--light',String(1-.76*amt))
  s.setProperty('--dy',shift+'px')
  s.setProperty('--dx',k*p.x*amt+'px')
  s.setProperty('--zoom',scale)
  s.setProperty('--tiltIn',p.angle*amt+'deg')
 }
 seams.forEach((s,i)=>{
  const box=gaps[i]
  if(box.bottom<0||box.top>H)return
  const progress=still?.5:clamp(1-(box.y+box.height/2)/H)
  if(s.last!==progress){paint(s,progress);s.last=progress}
 })
 travel.forEach((el,i)=>{
  const b=panels[i]
  el.style.setProperty('--travel',still?0:Math.max(-1,Math.min(1,(H/2-b.top-b.height/2)/H)))
 })
}
function queue(){if(!frame)frame=requestAnimationFrame(update)}
function resize(){
 for(const seam of seams){
  seam.canvas.width=Math.round(seam.canvas.clientWidth)
  seam.canvas.height=Math.round(seam.canvas.clientHeight)
  seam.last=null
 }
 for(const p of parts){p.last=null}
 queue()
}
addEventListener('scroll',queue,{passive:true})
addEventListener('resize',resize)
reduced.addEventListener('change',resize)
new ResizeObserver(queue).observe(document.body)
document.fonts.ready.then(resize)
resize()
})()
