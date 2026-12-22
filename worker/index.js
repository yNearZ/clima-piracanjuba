const url='https://api.open-meteo.com/v1/forecast?latitude=-17.3028&longitude=-49.0167&current=temperature_2m,apparent_temperature&daily=temperature_2m_min,temperature_2m_max&timezone=America%2FSao_Paulo&forecast_days=7'
const source={nome:'Open-Meteo',link:'https://open-meteo.com/',licenca:'https://creativecommons.org/licenses/by/4.0/',tratamento:'Campos traduzidos e reagrupados'}
const city={municipio:'Piracanjuba',uf:'GO',pais:'Brasil',latitude:-17.3028,longitude:-49.0167,fuso:'America/Sao_Paulo',unidade:'°C',fonte:source}
let cache, pending
async function query(){
 const res=await fetch(url,{signal:AbortSignal.timeout(8000)})
 if(!res.ok)throw Error()
 const {current:c,daily:d}=await res.json()
 if(!c?.time||!Number.isFinite(c.temperature_2m)||!Number.isFinite(c.apparent_temperature)||d?.time?.length!==7)throw Error()
 const previsao=d.time.map((data,i)=>{
  const minima=d.temperature_2m_min[i],maxima=d.temperature_2m_max[i]
  if(!data||!Number.isFinite(minima)||!Number.isFinite(maxima)||minima>maxima)throw Error()
  return {data,minima,maxima}
 })
 const value={...city,consultado_em_utc:new Date().toISOString(),atual:{hora_local:c.time,temperatura:c.temperature_2m,sensacao_termica:c.apparent_temperature,tipo:'Estimativa de modelo meteorológico'},previsao}
 cache={value,expires:Date.now()+300000}
 return value
}
async function data(){
 if(cache?.expires>Date.now())return cache.value
 pending??=query().finally(()=>{pending=null})
 return pending
}
export default {async fetch(request){
 const {pathname:path,searchParams:q}=new URL(request.url)
 const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET, HEAD, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'}
 function send(value,status=200){
  return new Response(request.method==='HEAD'||status===204?null:JSON.stringify(value,null,2),{status,headers})
 }
 if(request.method==='OPTIONS')return send(null,204)
 if(!['GET','HEAD'].includes(request.method)){headers.Allow='GET, HEAD, OPTIONS';return send({erro:'Use GET.'},405)}
 if(path==='/docs')return send({...city,rotas:{'/':'Temperatura atual estimada e previsão de sete dias','/api/v1/temperaturas?dias=3':'De 1 a 7 dias, incluindo hoje','/api/v1/atual':'Somente condições atuais'},acesso:'GET sem chave para uso não comercial. Atribua os dados à Open-Meteo.',origem:url})
 if(!['/','/api/v1/temperaturas','/api/v1/atual'].includes(path))return send({erro:'Rota desconhecida.',ajuda:'/docs'},404)
 const days=q.get('dias')??'7'
 if(!/^[1-7]$/.test(days)||q.getAll('dias').length>1||[...q.keys()].some(k=>k!=='dias'||path==='/api/v1/atual'))return send({erro:'Parâmetro inválido. Consulte /docs.'},400)
 try{
  const {previsao,...current}=await data()
  headers['Cache-Control']='public, max-age=60'
  return send(path==='/api/v1/atual'?current:{...current,previsao:previsao.slice(0,Number(days))})
 }catch{
  headers['Retry-After']='60'
  return send({erro:'Fonte meteorológica temporariamente indisponível.',consulta_direta:url},503)
 }
}}
