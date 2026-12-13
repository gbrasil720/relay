const changes=[['feat: PDF cover','Exporte documentos em PDF com capa personalizada.','Seu PDF ganhou uma capa! Escolha a sua antes de exportar.'],['chore: update deps','Atualizamos as dependências do aplicativo.','Demos uma geral nas bibliotecas por aqui.'],['feat: slash commands','Digite / para inserir blocos no editor.','Digite / e pronto, todos os blocos à mão.'],['fix: offline sync','Suas alterações sincronizam ao recuperar a conexão.','Caiu a internet? A gente sincroniza tudo quando ela voltar.'],['ci: cache build','Reduzimos o tempo de compilação.','Os builds do time ficaram mais rápidos.']]
const $=s=>document.querySelector(s),a=$('article'),dlg=$('dialog'),statusEl=$('.status')
let dirty=false,scheduled=false,selected=[true,false,true,true,false],lastTone=0
const names=['feat: export PDF with cover','chore: update dependencies','feat: add slash commands','fix: sync after reconnect','ci: cache build']
list.innerHTML=names.map((n,i)=>'<label><input type=checkbox '+(selected[i]?'checked':'')+'>'+n+'</label>').join('')
function reset(){scheduled=false;statusEl.textContent='Rascunho';approve.textContent='Aprovar e agendar →';approve.disabled=!a.innerText.trim()}
function update(){
let chosen=changes.filter((_,i)=>selected[i])
$('.meters').innerHTML=selected.map(on=>'<i class="'+(on?'enabled':'')+'"></i>').join('')
count.textContent=chosen.length+' de 5 alterações selecionadas'
a.innerHTML=chosen.length?'<h3>'+(lastTone?'Olha o que chegou na Tinta!':'Novidades da semana na Tinta')+'</h3>'+chosen.map(x=>'<p>'+x[lastTone+1]+'</p>').join('')+'<p>Ana, da Tinta</p>':''
dirty=false;reset()
}
function change(){
if(dirty&&!confirm('Gerar outro rascunho vai substituir suas edições. Continuar?')){tone.selectedIndex=lastTone;selected.forEach((v,i)=>list.children[i].firstChild.checked=v);return}
selected=changes.map((_,i)=>list.children[i].firstChild.checked);lastTone=tone.selectedIndex;update()
}
list.onchange=tone.onchange=change;a.oninput=()=>{dirty=true;reset()};a.contentEditable='plaintext-only';update()
function show(html){modal.innerHTML=html;dlg.showModal()}
closeBtn.onclick=()=>dlg.close()
preview.onclick=()=>{show('<small>Ana da Tinta · novidades@tinta.app</small><div style="white-space:pre-line;margin-top:30px;line-height:1.65"></div>');modal.lastChild.textContent=a.innerText||'Rascunho vazio'}
approve.onclick=()=>{if(scheduled){reset();return}
show('<small>Demonstração</small><h3>Agendar edição #14?</h3><p>Sexta-feira, às 10h · 1.284 inscritos fictícios.<br>Nenhum e-mail será enviado.</p><button class=primary>Simular agendamento</button>')
modal.lastChild.onclick=()=>{scheduled=true;statusEl.textContent='Agendado · sex, 10h';approve.textContent='Desfazer';dlg.close()}}
function palette(){show('<small>Comandos da Relay</small><h3>O que deseja fazer?</h3>')
for(let [name,fn] of [['Selecionar commits',()=>list.querySelector('input').focus()],['Editar e-mail',()=>a.focus()],['Ver prévia',()=>preview.click()],['Ver simulação do MCP',()=>mcp.scrollIntoView()]]){
let btn=document.createElement('button');btn.textContent=name;btn.onclick=()=>{dlg.close();fn()};modal.append(btn)}}
commands.onclick=palette;document.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dlg.open?dlg.close():palette()}}
