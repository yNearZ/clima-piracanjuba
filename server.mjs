import {readFileSync} from 'node:fs'
const assets=new Map([['/','index.html','text/html'],['/app.js','app.js','text/javascript'],['/style.css','style.css','text/css']].map(([path,name,type])=>[path,{type,body:readFileSync(new URL(name,import.meta.url))}]))
import {createServer} from 'node:http'
import api from './worker/index.js'
import {pathToFileURL} from 'node:url'
export const server=createServer(async(req,res)=>{
 try{
 const asset=assets.get(req.url.split('?')[0])
 if(asset&&['GET','HEAD'].includes(req.method)){
  res.writeHead(200,{'Content-Type':asset.type+'; charset=utf-8','X-Content-Type-Options':'nosniff'})
  return res.end(asset.body)
 }
 const request=new Request('http://localhost'+req.url,{method:req.method})
 const response=await api.fetch(request)
 res.writeHead(response.status,Object.fromEntries(response.headers))
 res.end(Buffer.from(await response.arrayBuffer()))
 }catch{res.writeHead(400);res.end()}
})
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.PORT||3030)
 server.listen(port,process.env.HOST||'127.0.0.1',()=>console.log('Painel em http://localhost:'+port+'/'))
}

