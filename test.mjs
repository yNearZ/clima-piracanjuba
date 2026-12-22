import api from './worker/index.js'
import assert from 'node:assert/strict'
let calls=0
const repeat=x=>Array(7).fill(x)
global.fetch=async()=>{if(++calls===1)throw Error();return Response.json({current:{time:'2026-12-22T12:00',temperature_2m:23,apparent_temperature:25},daily:{time:repeat('2026-12-22'),temperature_2m_min:repeat(18),temperature_2m_max:repeat(30)}})}
const get=(path,method='GET')=>api.fetch(new Request('https://example.org'+path,{method}))
assert.equal((await get('/')).status,503)
assert.equal((await (await get('/')).json()).previsao.length,7)
assert.equal((await (await get('/api/v1/temperaturas?dias=3')).json()).previsao.length,3)
assert.equal((await (await get('/api/v1/atual')).json()).atual.temperatura,23)
for(const [p,m,s] of [['/?dias=0','GET',400],['/','OPTIONS',204],['/','POST',405],['/docs','GET',200],['/x','GET',404],['/','HEAD',200]])assert.equal((await get(p,m)).status,s)
assert.equal(calls,2)
console.log('OK')

const {server}=await import('./server.mjs')
const {once}=await import('node:events')
server.listen(0,'127.0.0.1')
await once(server,'listening')
try{
 const base='http://127.0.0.1:'+server.address().port
 const http=(await import('node:http')).get
 const request=path=>new Promise((resolve,reject)=>http(base+path,r=>{
  let body=''
  r.on('data',chunk=>body+=chunk)
  r.on('end',()=>resolve({status:r.statusCode,body}))
 }).on('error',reject))
 for(const path of ['/','/app.js','/style.css','/docs'])assert.equal((await request(path)).status,200)
 assert.equal((await request('/server.mjs')).status,404)
 assert.equal(JSON.parse((await request('/api/v1/temperaturas?dias=3')).body).previsao.length,3)
 console.log('Painel e API OK')
}finally{server.close()}
