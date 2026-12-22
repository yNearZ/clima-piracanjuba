const el=id=>document.getElementById(id)
const degree=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1})+'°'
let demo=false
function sample(n){
 const dates=[[19,28],[20,31],[21,33],[22,32],[20,27],[17,25],[18,29]]
 return {exemplo:true,municipio:'Piracanjuba',atual:{hora_local:'2026-01-05T14:00',temperatura:26.4,sensacao_termica:27.5},
 previsao:dates.slice(0,n).map(([minima,maxima],i)=>({data:'2026-01-'+String(5+i).padStart(2,'0'),minima,maxima}))}
}
function render({atual,previsao}){
 el('temp').textContent=degree(atual.temperatura)+'C'
 el('feel').textContent='Sensação de '+degree(atual.sensacao_termica)+'C'
 el('stamp').textContent=demo?'EXEMPLO  /  DADOS FICTÍCIOS':'GOIÁS  /  '+atual.hora_local.slice(0,10).split('-').reverse().join('/')+' • '+atual.hora_local.slice(11,16)
 const low=Math.min(...previsao.map(d=>d.minima))-1
 const span=Math.max(...previsao.map(d=>d.maxima))+1-low
 el('forecast').replaceChildren(...previsao.map(({data,minima,maxima},i)=>{
  const row=document.createElement('div')
  row.className='day'
  row.innerHTML='<b></b><span></span><div class="track"><i></i></div><span></span>'
  const date=new Date(data+'T12:00:00')
  row.firstChild.textContent=(!demo&&!i?'Hoje':date.toLocaleDateString('pt-BR',{weekday:'short'}))+' '+data.slice(5).split('-').reverse().join('/')
  row.children[1].textContent=degree(minima)
  row.lastChild.textContent=degree(maxima)
  const bar=row.querySelector('i')
  bar.style.marginLeft=100*(minima-low)/span+'%'
  bar.style.width=100*(maxima-minima)/span+'%'
  return row
 }))
}
async function load(useDemo){
 demo=useDemo
 const count=Number(el('days').value)
 const path='/api/v1/temperaturas?dias='+count
 const controls=['refresh','days','demo'].map(el)
 controls.forEach(c=>c.disabled=true)
 el('status').textContent='Consultando a API…'
 el('request').textContent=demo?'Amostra local':'GET '+path
 el('json').textContent=''
 try{
  let data=sample(count)
  if(!demo){
   const start=performance.now()
   const response=await fetch(path,{signal:AbortSignal.timeout(11000),cache:'no-store'})
   el('request').textContent+=' • HTTP '+response.status+' • '+Math.round(performance.now()-start)+' ms'
   data=await response.json()
   el('json').textContent=JSON.stringify(data,null,2)
   if(!response.ok)throw Error()
  }
  render(data)
  el('json').textContent=JSON.stringify(data,null,2)
  el('status').textContent=demo?'Demonstração com valores fictícios':'Consulta concluída • '+data.previsao.length+' dia(s)'
 }catch{
  el('temp').textContent='—'
  el('stamp').textContent='GOIÁS / BRASIL'
  el('feel').textContent='Sem dados disponíveis'
  el('forecast').replaceChildren()
  el('status').textContent=location.protocol==='file:'?'Execute node server.mjs e abra localhost:3030.':'Falha na consulta. Tente atualizar ou use o exemplo.'
  if(!el('json').textContent)el('json').textContent='Sem resposta JSON.'
 }finally{
  controls.forEach(c=>c.disabled=false)
  el('demo').textContent=demo?'Voltar à API':'Usar exemplo'
 }
}
el('demo').onclick=()=>load(!demo)
el('refresh').onclick=()=>load(false)
el('days').onchange=()=>load(demo)
load(location.protocol==='file:')
