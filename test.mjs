import assert from 'node:assert/strict'
import { once } from 'node:events'
import { server } from './server.mjs'

server.listen(0, '127.0.0.1')
await once(server, 'listening')
const base = 'http://127.0.0.1:' + server.address().port
const get = (path, method = 'GET') => fetch(base + path, { method })

try {
  for (const path of ['/', '/index.html', '/app.js', '/style.css', '/docs']) {
    assert.equal((await get(path)).status, 200, path)
  }
  assert.equal((await get('/server.mjs')).status, 404)
  assert.equal((await get('/api/v1/atual', 'OPTIONS')).status, 204)
  assert.equal((await get('/api/v1/atual', 'POST')).status, 405)

  for (const days of ['0', '8', 'abc', '2&dias=3']) {
    assert.equal((await get('/api/v1/temperaturas?dias=' + days)).status, 400)
  }
  console.log('Rotas, arquivos e validações OK')

  if (process.argv.includes('--live')) {
    for (const days of [7, 3, 1]) {
      const response = await get('/api/v1/temperaturas?dias=' + days)
      const data = await response.json()
      console.log(response.status, data.atual ?? data.erro)
      assert.equal(response.status, 200)
      assert.equal(data.previsao.length, days)
      assert.ok(Number.isFinite(data.atual.temperatura))
      assert.ok(data.previsao.every(day => day.minima <= day.maxima))
    }
    const current = await get('/api/v1/atual')
    assert.equal(current.status, 200)
    assert.ok(Number.isFinite((await current.json()).atual.sensacao_termica))
  }
} finally {
  server.close()
}
