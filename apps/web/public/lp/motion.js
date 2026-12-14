(()=>{
const all=s=>Array.from(document.querySelectorAll(s))
const tools=all('.dock button'),tips=[
'GitHub · Conecte o repositório que alimenta sua edição.',
'Git · Os commits viram o ponto de partida do rascunho.',
'Cursor · Revisão via MCP planejada.',
'Claude · Revisão via MCP planejada.',
'MCP · Em desenvolvimento. Experimente a simulação abaixo.',
'CLI · Trabalhe com a Relay pelo terminal.']
tools.forEach((b,i)=>{
 const icon=b.firstChild
 const name=b.textContent
 b.textContent=''
 const cap=document.createElement('span')
 cap.append(icon,document.createTextNode(name))
 b.append(cap)

})
let current=0,paused=false,auto=!reduced.matches,interval
function choose(i){
 current=i;document.querySelector('.dock').style.setProperty('--key',i);tools.forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
 toolInfo.textContent=tips[i]
 if(!reduced.matches)toolInfo.animate([{opacity:.1,transform:'translateY(5px)'},{opacity:1,transform:'none'}],300)
}
function cycleTools(){
 clearInterval(interval)
 cycle.textContent=auto?'❚❚':'▶'
 cycle.setAttribute('aria-label',auto?'Pausar destaques':'Reproduzir destaques')
 if(auto)interval=setInterval(()=>{if(document.hidden||document.querySelector('.dock').matches(':hover,:focus-within'))return;choose((current+1)%6)},3500)
}
tools.forEach((b,i)=>{b.onclick=()=>{paused=true;auto=false;cycleTools();choose(i)};b.onpointerenter=e=>{if(e.pointerType==='mouse')choose(i)}})
cycle.onclick=()=>{auto=!auto;paused=!auto;cycleTools()};choose(0);cycleTools()
const details=all('details')
details[0].open=true
details.forEach(d=>d.ontoggle=()=>{if(d.open&&!reduced.matches)d.querySelector('p').animate([{opacity:0,transform:'translateY(-7px)'},{opacity:1,transform:'none'}],320)})
const watch=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 target.classList.toggle('shown',isIntersecting)
}))
watch.observe(document.querySelector('.timeline'))
reduced.addEventListener('change',()=>{auto=!reduced.matches&&!paused;cycleTools()})
})()
