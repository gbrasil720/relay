(()=>{
const canvas=document.querySelector('#orbit'),ctx=canvas.getContext('2d'),main=canvas.parentElement,stage=main.querySelector('.space'),btn=document.querySelector('#motion')
let seed=1582
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const tau=2*Math.PI
const points=Array.from({length:8000},(_,i)=>{
 const arm=i%5, u=rand(),r=.13+u*1.26,
 a=arm*tau/5+Math.pow(u,.78)*5.7+(rand()+rand()-1)*(.25+rand()*.85)
 return {r,a,size:rand()**3*2.7+1.1,z:(rand()+rand()-1)*(.025+rand()*.12),alpha:rand()*.8+.2,hot:rand(),drift:rand()}
})
let stageH,w,h,x,y,R,dpr,visible=true,frame,last=0,t=0,stop=reduced.matches,pointer=0,target=0,pulse=0
function resize(){
 const b=stage.getBoundingClientRect(),rect=main.getBoundingClientRect()
 stageH=stage.clientHeight;w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(1.5,devicePixelRatio)
 canvas.width=w*dpr;canvas.height=h*dpr
 x=b.left-rect.left+b.width/2;y=b.top-rect.top+b.height/2;R=w<=800?Math.min(w*.69,330):Math.min(w*.41,h*.77)
 draw()
}
function draw(){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h)
 const raw=main.classList.contains('raw')
 ctx.translate(x,y);ctx.rotate(-.48+pointer*.07+(stop?0:Math.min(scrollY/h,1)*.36))
 const k=R/410,scale=Math.min(1.31,Math.max(.57,k*.88))
 for(const p of points){
 const r=p.r,angle=p.a+t*(.058+.057/r)+pulse*(1.5-r)
 const dist=R*r*(1-.16*pulse)
 const px=Math.cos(angle)*dist,py=Math.sin(angle)*dist*(.52+.03*Math.sin(t*.4))+R*p.z
 const edge=Math.min(1,w<=800?Math.max(0,(py*.887-px*.462+stageH*.47)/75):Math.max(.055,((px*.887+py*.462+x)/w-.31)*4.2+Math.abs(py*.887-px*.462)/h*.8),(1.4-r)*2.7,(r-.12)*10)
 if(edge<=0)continue
 const tone=p.hot+.23*Math.sin(angle*3+t*.5+r*6)
 ctx.fillStyle=raw?(tone>.94?'#fff5f2':'#b55565'):tone>1.09?'#ffdfd9':tone>.88?'#ff8796':tone>.5?'#ff3656':'#c81e3a'
 ctx.globalAlpha=edge*p.alpha
 const size=p.size*scale
 ctx.fillRect(px,py,size,size)
 }
 ctx.globalAlpha=1
 for(let i=0;i<24;i++){
 const phase=(t*.09+i*.618)%1,r=R*(1.18-phase),a=i*2.4+phase*2
 const px=r*Math.cos(a),py=r*.54*Math.sin(a)
 ctx.fillStyle=i%3?'#ff7188':'#fff4ef';ctx.globalAlpha=Math.sin(phase*Math.PI)
 ctx.fillRect(px-4,py-1,10,3);ctx.fillRect(px,py-5,3,11)
 }
 ctx.globalAlpha=1
}
function animate(now){
 if(!visible||stop)return
 if(now-last>=33){t+=Math.min(.05,(now-last)/1000);last=now;pointer+=(target-pointer)*.08;pulse*=.935;draw()}
 frame=requestAnimationFrame(animate)
}
function sync(){
 cancelAnimationFrame(frame);main.classList.toggle('frozen',stop)
 btn.textContent=stop?'▶':'❚❚';btn.setAttribute('aria-label',stop?'Animar fundo':'Pausar fundo animado')
 if(!stop&&visible)frame=requestAnimationFrame(animate)
}
btn.onclick=()=>{stop=!stop;sync()}
reduced.addEventListener('change',()=>{stop=reduced.matches;sync()})
main.addEventListener('pointermove',e=>{target=(e.clientX/w-.5)*2})
stage.addEventListener('click',()=>{if(!stop)pulse=1;draw()})
new ResizeObserver(resize).observe(stage)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(main)
resize();sync()
})()
