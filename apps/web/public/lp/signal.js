(()=>{
const host=document.querySelector('.router'), wires=document.querySelector('#traces'),pauseBtn=document.querySelector('#pause')
const info=[
 ['feat','export PDF with cover','PDF com capa','Escolha uma capa antes de exportar.','A nova opção de exportação entra no e-mail.'],
 ['chore','update dependencies','','','A atualização das dependências fica com a equipe.'],
 ['feat','add slash commands','Comandos com /','Digite / para inserir blocos no editor.','O novo atalho entra na edição com um exemplo de uso.'],
 ['fix','sync after reconnect','Sincronização offline','Suas edições sincronizam quando a conexão volta.','A correção resolve um problema que o leitor percebe.'],
 ['ci','cache build','','','O cache acelera o build da equipe. Fica fora da edição.']
]
const branch=document.querySelector('#branches'),cards=document.querySelector('#cards'),archiveEl=document.querySelector('#archive')
let chosen=0,manual=reduced.matches,visible=false,interval
const buttons=info.map(([tag,commit,title,desc],i)=>{
 const b=document.createElement('button')
 b.innerHTML='<code>'+tag+'</code>'+commit
 b.onclick=()=>{manual=true;select(i);sync()}
 branch.append(b)
 if(title){
 const c=document.createElement('button')
 c.innerHTML='<b>'+title+'</b><span>'+desc+'</span>'
 c.onclick=b.onclick
 cards.append(c)
 }
 return b
})
const outputs=[cards.children[0],archiveEl,cards.children[1],cards.children[2],archiveEl]
function select(i){
 chosen=i
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 new Set(outputs).forEach(b=>b.classList.toggle('hit',outputs[i]===b))
 document.querySelector('#reason').textContent=info[i][4]
 host.classList.toggle('internal',!info[i][2])
 connect()
}
function sync(){
 clearInterval(interval)
 pauseBtn.textContent=manual?'▶':'❚❚'
 pauseBtn.setAttribute('aria-label',manual?'Reproduzir exemplos':'Pausar exemplos')
 host.classList.toggle('halt',manual||!visible)
 if(visible&&!manual)interval=setInterval(()=>{if(!document.hidden&&!host.matches(':focus-within'))select((chosen+1)%5)},4400)
}
pauseBtn.onclick=()=>{manual=!manual;if(!manual)select((chosen+1)%5);sync()}
function connect(){
 const frame=host.getBoundingClientRect(),chip=host.querySelector('.chip').getBoundingClientRect()
 const vertical=matchMedia('(max-width:740px)').matches
 const pt=(r,n)=>vertical?[r.left-frame.left+r.width*.5,r.top-frame.top+r.height*n]:[r.left-frame.left+r.width*n,r.top-frame.top+r.height*.5]
 function line([x,y],[a,b],on){
 const u=(x+a)*.5,v=(y+b)*.5
 const d='M'+x+','+y+(vertical?' C'+x+','+v+' '+a+','+v:' C'+u+','+y+' '+u+','+b)+' '+a+','+b
 return '<path d="'+d+'" class="'+(on?'power':'')+'"/>'+(on?'<path d="'+d+'" class="pulse" pathLength="100"/>':'')
 }
 const entry=pt(chip,0),exit=pt(chip,1)
 let paths=''
 if(vertical){
 const start=buttons[chosen].getBoundingClientRect(),end=outputs[chosen].getBoundingClientRect()
 const sx=start.right-frame.left,sy=start.top-frame.top+start.height/2,ex=end.left-frame.left,ey=end.top-frame.top+end.height/2
 const mid=(entry[1]+exit[1])/2
 const rail=(d)=>'<path class="power" d="'+d+'"/><path class="pulse" pathLength="100" d="'+d+'"/>'
 paths=rail('M'+sx+' '+sy+' h3 q6 0 6 6 V'+(mid-9)+' q0 9 -9 9 H'+(chip.right-frame.left))+rail('M'+(chip.left-frame.left)+' '+mid+' H'+ex+' q-8 0 -8 8 V'+(ey-8)+' q0 8 8 8')
 }else{
 buttons.forEach((b,k)=>paths+=line(pt(b.getBoundingClientRect(),1),entry,k===chosen))
 new Set(outputs).forEach(c=>paths+=line(exit,pt(c.getBoundingClientRect(),0),c===outputs[chosen]))
 }
 wires.innerHTML=paths
}
new ResizeObserver(connect).observe(host)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(host)
document.fonts.ready.then(connect)
select(0);sync()
const prompts=[...document.querySelectorAll('#requests button')],chat=document.querySelector('#response'),status=document.querySelector('#signalStatus'),gate=document.querySelector('#permission')
const bot=document.querySelector('#botScreen'),g=bot.getContext('2d')
let active=0,allow=false
function portrait(mood){
 g.clearRect(0,0,180,148)
 for(let y=0;y<37;y++)for(let x=0;x<45;x++){
 const dx=Math.abs(x-22),dy=Math.abs(y-18)
 let bright=false
 bright=dx<=18&&dy<=13&&dx+dy<29&&!(y>=(mood===1?18:15)&&y<=19&&Math.abs(dx-8)<=1)&&!((mood===3?y===25-Math.floor(dx/3)&&dx<=6:mood===2?Math.hypot(dx,y-24)<2.5:y>=23&&y<25&&dx<=2))&&!(Math.abs(y-14+dx*.5)<1&&y<15)
 g.fillStyle=bright?(mood===2?'#ff4c64':'#ffb1a5'):'#000000';g.fillRect(x*4,y*4,3,3)
 }
 if(!reduced.matches)bot.animate([{clipPath:'inset(0 0 95%)'},{clipPath:'inset(0)'}],{duration:320,easing:'steps(12)'})
}
function render(i){
 active=i
 const state=i===2&&allow?3:i
 status.textContent=['RESUMO','REVISÃO','BLOQUEADO','SIMULADO'][state]
 prompts.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 chat.innerHTML=[
 '<b>3 novidades em 5 commits</b><div class=scan><span>PDF com capa</span><span>Comandos com /</span><span>Sincronização offline</span></div>',
 '<b>Uma frase mais direta</b><div class=diff><del>Implementamos suporte à customização da capa do PDF.</del><ins>Escolha uma capa ao exportar seu PDF.</ins></div>',
 '<b>Preciso da sua aprovação.</b><p>Ative a permissão abaixo e repita o pedido.</p>',
 '<b>Agendamento simulado</b><div class=schedule><strong>10:00</strong><span>Sexta-feira<br>1.284 inscritos de exemplo</span></div>'
 ][state]
 portrait(state)
 if(!reduced.matches)chat.animate([{opacity:.2,translate:'0 4px'},{opacity:1,translate:'none'}],250)
}
gate.onclick=()=>{
 allow=!allow;gate.setAttribute('aria-checked',allow)
 document.querySelector('#scope').textContent=allow?'Ativado':'Desativado'
 if(active===2){if(!allow)render(2);else{status.textContent='AUTORIZADO';portrait(0);chat.innerHTML='<b>Permissão ativada.</b><p>Repita o pedido para simular o agendamento.</p>'}}
}
prompts.forEach((b,i)=>b.onclick=()=>render(i))
render(0)
})()
