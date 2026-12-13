(()=>{
const forms=[...document.querySelectorAll('.join')]
const KEY='relay:waitlist-email'
const done=email=>{for(const form of forms){form.querySelector('div').hidden=true;form.querySelector('output').textContent='Você está na lista! O convite vai chegar em '+email+'.'}}
try{const saved=localStorage.getItem(KEY);if(saved)done(saved)}catch{}
document.querySelector('.outline').onclick=()=>document.querySelector('#acesso input').focus({preventScroll:true})
for(const f of forms)f.onsubmit=async e=>{
 e.preventDefault()
 const field=f.querySelector('input'),out=f.querySelector('output')
 const email=field.value.trim()
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){out.textContent='Confira seu endereço de e-mail.';return}
 forms.forEach(form=>form.querySelector('button').disabled=true)
 out.textContent='Enviando…'
 try{
 const q=new URLSearchParams(location.search),cut=v=>v?.slice(0,2048)||undefined
 const res=await fetch('/trpc/waitlist.join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,source:f.dataset.source,referrer:cut(document.referrer),utmSource:cut(q.get('utm_source')),utmMedium:cut(q.get('utm_medium')),utmCampaign:cut(q.get('utm_campaign')),locale:navigator.language.slice(0,35)}),signal:AbortSignal.timeout(16000)})
 if(res.ok){
 done(email.toLowerCase())
 try{localStorage.setItem(KEY,email.toLowerCase())}catch{}
 document.dispatchEvent(new CustomEvent('relay:joined',{detail:{source:f.dataset.source}}))
 return
 }
 if(res.status===429){out.textContent='Muitas tentativas. Tente novamente em alguns minutos.';return}
 if(res.status===400){out.textContent='Confira o e-mail informado e tente novamente.';return}
 throw Error()
 }catch{out.textContent='Não conseguimos confirmar. Tente novamente.'}
 finally{forms.forEach(form=>form.querySelector('button').disabled=false)}
}
const mailCopy=document.querySelector('#mailCopy')
for(const [title,body] of samples){
 const ghost=document.createElement('div')
 ghost.setAttribute('aria-hidden','true')
 ghost.innerHTML='<h3></h3><p></p>'
 ghost.firstChild.textContent=title
 ghost.lastChild.textContent=body
 mailCopy.parentElement.append(ghost)
}
let toneIndex=-1
;[...voices.children].forEach((btn,i)=>btn.onclick=()=>{
 if(i===toneIndex)return
 for(const b of voices.children)b.setAttribute('aria-pressed',b===btn)
 subject.textContent=samples[i][0]
 bodyText.textContent=samples[i][1]
 mailCopy.getAnimations().forEach(animation=>animation.cancel())
 if(toneIndex>=0&&!reduced.matches)mailCopy.animate([{opacity:.3},{opacity:1}],{duration:180,easing:'ease-out'})
 toneIndex=i
})
voices.firstChild.click()
minimum.oninput=()=>{
 const min=+minimum.value
 number.textContent=min;minus.disabled=min===1;plus.disabled=min===6
 let pending=0,sent=0
 weeks.innerHTML=[1,1,3,0,2,4].map((n,i)=>{
 pending+=n
 const total=pending,ok=total>=min
 if(ok){sent++;pending=0}
 const rows=Array.from({length:9},(_,k)=>'<i class="'+(k<total?'lit':'')+'" style="--delay:'+(k*34+i*12)+'ms"></i>').join('')
 return '<div class="column '+(ok?'delivered':'')+'"><div class=pile aria-hidden="true">'+rows+'</div><b>Sem. '+(i+1)+'</b><span>'+(ok?'Envia '+total:total?'Guarda '+total:'Sem envio')+'</span></div>'
 }).join('')
 report.textContent=sent+(sent===1?' edição enviada':' edições enviadas')+' · '+pending+(pending===1?' novidade pendente':' novidades pendentes')
}
plus.onclick=()=>{minimum.stepUp();minimum.oninput()};minus.onclick=()=>{minimum.stepDown();minimum.oninput()};minimum.oninput()
})()
