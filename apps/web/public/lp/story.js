const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function translateExample(){
const on=translateBtn.getAttribute('aria-pressed')!=='true'
translateBtn.setAttribute('aria-pressed',on)
document.querySelector('main').classList.toggle('raw',!on)
exampleText.textContent=on?'Agora você pode exportar PDFs com capa.':'feat(export): add cover page to PDF'
if(!reduced.matches)example.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],320)
}
translateBtn.onclick=example.onclick=translateExample
const samples=[['Seu PDF agora tem capa','Escolha uma capa na hora de exportar o PDF. O título e a autoria já aparecem na primeira página.'],['Olha a capa nova!','Terminou de escrever? Agora dá para escolher a capa direto na exportação. Seu PDF já sai pronto para compartilhar.'],['Nova opção de exportação','Ao exportar um documento em PDF, você já pode incluir uma capa com título e autoria.']]
