(()=>{
const $=s=>document.querySelector(s)
const panel=$('#panel'),params=new URLSearchParams(location.search)
// Where to land after signing in: a path on this site only.
const nextPath=(p=>p&&p.startsWith('/')&&!p.startsWith('//')?p:'/dashboard')(params.get('next'))
const next=location.origin+nextPath
const back=location.origin+'/entrar'+(nextPath==='/dashboard'?'':'?next='+encodeURIComponent(nextPath))
const ERRORS={
 invite:'Para criar uma conta você precisa de um convite. Entre na lista de espera na página inicial.',
 expired:'O link expirou ou já foi usado. Peça um novo abaixo.',
 generic:'Não conseguimos concluir o acesso. Tente de novo.'
}
const gh=title=>'<button type="button" class="github" id=github><img src="/lp/github.svg" alt="">'+title+'</button>'
const emailForm=label=>'<form id=emailForm><label for=email>E-mail de trabalho</label><input id=email type=email required autocomplete=email placeholder="ana@tinta.app"><p class=error id=error role=alert hidden></p><button class=send>'+label+'</button></form>'
const head=(tag,title,desc)=>'<div class=label>'+tag+'</div><h1>'+title+'</h1><p>'+desc+'</p>'
const pages={
'entrar':head('Entrar','Bem-vindo de volta.','Use a conta do GitHub conectada ao seu repositório.')+gh('Continuar com GitHub')+'<div class=sep>ou receba um link por e-mail</div>'+emailForm('Enviar link de acesso')+'<p class=help>Sem senha. O link vale por 15 minutos.</p><p class=swap>Ainda não tem conta? <a href="/criar-conta">Criar conta</a></p>',
'criar-conta':head('Criar conta','Sua primeira edição começa aqui.','A Relay só lê os repositórios que você escolher. Nenhum e-mail sai sem sua aprovação.')+gh('Criar conta com GitHub')+'<div class=sep>ou use o e-mail que recebeu o convite</div>'+emailForm('Continuar')+'<p class=help>Ao continuar, você aceita a <a href="/privacidade">política de privacidade</a>.</p><p class=swap><a href="/convite">Tenho um código de convite</a> · <a href="/entrar">Entrar</a></p>',
'convite':head('Acesso antecipado','Você tem um convite?','Use o código que recebeu por e-mail para criar sua conta.')+'<form id=redeem><label for=code>Código do convite</label><input autocomplete=off required id=code placeholder="Cole o código do e-mail"></form>'+gh('Resgatar e entrar com GitHub')+'<div class=sep>ou receba um link por e-mail</div>'+emailForm('Resgatar com link por e-mail')+'<p class=swap>Ainda sem convite? <a href="/#acesso">Entrar na lista</a> · <a href="/entrar">Entrar</a></p>',
'link-enviado':head('Link enviado','Confira seu e-mail.','Use o link enviado para <strong id=destination></strong> para entrar na Relay.')+'<dl><div><dt>De</dt><dd>ola@userelay.site</dd></div><div><dt>Assunto</dt><dd>Seu link de acesso à Relay</dd></div><div><dt>Expira em</dt><dd id=timer>15:00</dd></div></dl><p class=error id=error role=alert hidden></p><p class=help>Não encontrou? Confira o spam ou <button id=resend>reenviar link</button>.</p><p class=swap><a href="/entrar">Usar outro e-mail</a></p>'
}
function notice(title,body){$('#infoTitle').textContent=title;$('#info').textContent=body;$('dialog').showModal()}
function showError(text){const el=$('#error');if(!el)return notice('Algo deu errado',text);el.textContent=text;el.hidden=!text}
async function post(path,body){
 const res=await fetch('/api/auth'+path,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(body)})
 const data=await res.json().catch(()=>null)
 if(!res.ok)throw Error(res.status===429?'Muitas tentativas. Espere um minuto e tente de novo.':data?.message||ERRORS.generic)
 return data
}
// The invite code rides along to the sign-up, for a login email that isn't the invited one.
function keepCode(){
 const code=$('#code')?.value.trim()
 if(!code){$('#code').focus();return false}
 if(!/^[0-9a-f-]{36}$/i.test(code)){notice('Código inválido','Confira o código no e-mail do convite e cole de novo.');return false}
 document.cookie='relay_invite='+code+';path=/;max-age=3600;samesite=lax'+(location.protocol==='https:'?';secure':'')
 return true
}
const sendLink=email=>post('/sign-in/magic-link',{email,callbackURL:next,newUserCallbackURL:next,errorCallbackURL:back})
let ticker
function render(page,email){
 clearInterval(ticker)
 if(!pages[page])page='entrar'
 panel.innerHTML=pages[page]
 document.title=$('.label').textContent+' · Relay'
 const error=params.get('error')
 if(error&&page==='entrar')showError(/user|sign_?up|create/i.test(error)?ERRORS.invite:/token|expired|invalid/i.test(error)?ERRORS.expired:ERRORS.generic)
 if(page==='convite'&&params.get('code'))$('#code').value=params.get('code')
 if($('#github'))$('#github').onclick=async()=>{
  if(page==='convite'&&!keepCode())return
  $('#github').disabled=true
  try{
   const data=await post('/sign-in/social',{provider:'github',callbackURL:next,newUserCallbackURL:next,errorCallbackURL:back,disableRedirect:true})
   location.href=data.url
  }catch(e){
   $('#github').disabled=false
   notice('GitHub indisponível',/provider/i.test(e.message)?'O login com GitHub ainda não está ativo. Use o link por e-mail.':e.message)
  }
 }
 if($('#emailForm'))$('#emailForm').onsubmit=async e=>{
  e.preventDefault()
  if(page==='convite'&&!keepCode())return
  const button=$('#emailForm button'),value=$('#email').value.trim()
  button.disabled=true;showError('')
  try{
   await sendLink(value)
   sessionStorage.setItem('relay:link-email',value)
   history.pushState(null,'','/link-enviado'+location.search)
   render('link-enviado',value)
   $('h1').tabIndex=-1;$('h1').focus()
  }catch(err){showError(err.message)}
  finally{button.disabled=false}
 }
 if(page==='link-enviado'){
  email??=sessionStorage.getItem('relay:link-email')
  if(!email)return location.replace('/entrar'+location.search)
  $('#destination').textContent=email
  let started=Date.now()
  const update=()=>{
   const seconds=Math.floor((Date.now()-started)/1000),left=Math.max(0,900-seconds)
   const fmt=n=>String(n).padStart(2,'0')
   $('#timer').textContent=left?fmt(Math.floor(left/60))+':'+fmt(left%60):'Link expirado'
   $('#resend').disabled=seconds<60
   $('#resend').textContent=seconds<60?'aguarde '+(60-seconds)+'s para reenviar':'reenvie o link'
  }
  update();ticker=setInterval(update,1000)
  $('#resend').onclick=async()=>{
   $('#resend').disabled=true;showError('')
   try{await sendLink(email);started=Date.now();update()}catch(err){showError(err.message);update()}
  }
 }
}
// Already signed in: go straight on.
fetch('/api/auth/get-session',{credentials:'include'}).then(r=>r.ok?r.json():null).then(s=>{if(s?.user)location.replace(nextPath)}).catch(()=>{})
render(location.pathname.slice(1))
addEventListener('popstate',()=>render(location.pathname.slice(1)))
})()
