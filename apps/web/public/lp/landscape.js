(()=>{
const el=document.querySelector('#valley'),g=el.getContext('2d'),land=el.parentElement
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
function paint(){
const h=154,w=Math.round(h*el.clientWidth/el.clientHeight)
if(!w)return
el.width=w;el.height=h
let seed=52
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function box(x,y,a,b,color){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))}
const sky=g.createLinearGradient(0,0,0,109)
;['#09090b','#120b11','#3a0d21','#b81837','#ff6a63'].forEach((v,i)=>sky.addColorStop(i/4,v))
box(0,0,w,154,sky)
for(let i=0;i<w*8;i++)box(rand()*w,rand()*100,1,1,'#ff708409')
for(let i=0;i<w*.37;i++){
const x=rand()*w,y=rand()*66+10
box(x,y,1,1,'rgba(255,196,194,'+rand()*.72+')')
if(i%24===0){box(x-1,y,3,1,'#ff8f9a');box(x,y-1,1,3,'#ffddcc')}
}
const cx=Math.round(w/2)
for(let i=-26;i<20;i++){
const d=Math.round(Math.sqrt(676-i*i))
if(i<2||i%5!==0)box(cx-d,86+i,d*2,1,i<1?'#ffddc5':'#ffa198')
}
for(let k=0;k<w*.11;k++){
let x=rand()*w,y=55+rand()*44
for(let m=0;m<6;m++)box(x+rand()*25,y+rand()*3,rand()*32,1,'#ff55702c')
}
for(let j=0;j<3;j++){
let v=0
for(let x=0;x<w;x++){
v=v*.92+rand()*3-1.5
const dx=Math.abs(x-cx)/w
let y=102+j*6-Math.min(1,dx*4)*(17+dx*48+9*Math.sin(.065*x+1.6*j)+5*Math.sin(.16*x+j))+v
box(x,y,1,114-y,['#b51d3b','#771531','#400f23'][j])
}}
for(let y=105;y<h;y++){
g.drawImage(el,0,209-y,w,1,0,y,w,1)
box(0,y,w,1,'#620f28aa')
for(let i=0;i<w*.32;i++){
const x=rand()*w
box(x,y,rand()*10,1,Math.abs(x-cx)<rand()*(y-82)?'#ff9986b0':rand()<.5?'#fc224653':'#0e08158a')
}}
for(let j=0;j<2;j++)for(let x=0;x<w;x++){
const d=Math.abs(x-cx)/w,y=142-d*100+14*j+4*Math.sin(x*.07+j)
const ink=j?'#09090b':'#210d1b'
box(x,y,1,h-y,ink)
if(rand()<.32){
 const height=Math.round((9+rand()*54)*(d*2)**1.6)
 for(let k=0;k<height;k++){let b=Math.floor(k*(.065+rand()*.13));box(x-b,y-height+k,2*b+1,1,ink)}
}}
for(let x=0;x<w;x++)box(x,150+rand()*3,1,5,'#09090b')
}
new ResizeObserver(paint).observe(el)
function fly(){
const rect=land.getBoundingClientRect()
if(rect.top<innerHeight&&rect.bottom>0)land.style.setProperty('--flight',reducedMotion.matches?'0px':Math.round((rect.top/innerHeight-.55)*65)+'px')
}
addEventListener('scroll',fly,{passive:true});fly()
})()
