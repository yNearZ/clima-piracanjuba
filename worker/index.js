const source = 'https://api.open-meteo.com/v1/forecast'
const location = {
  municipio: 'Piracanjuba',
  uf: 'GO',
  pais: 'Brasil',
  latitude: -17.3028,
  longitude: -49.0167,
  fuso: 'America/Sao_Paulo',
  unidade: '°C',
  fonte: {
    nome: 'Open-Meteo',
    link: 'https://open-meteo.com/',
    licenca: 'https://creativecommons.org/licenses/by/4.0/',
    tratamento: 'Campos traduzidos e reagrupados'
  }
}

const params = new URLSearchParams({
  latitude: location.latitude,
  longitude: location.longitude,
  current: 'temperature_2m,apparent_temperature',
  daily: 'temperature_2m_min,temperature_2m_max',
  timezone: location.fuso,
  forecast_days: 7
})
const url = source + '?' + params
const paths = ['/', '/api/v1/temperaturas', '/api/v1/atual']
let cache
let pending

async function query() {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error('HTTP ' + response.status)

  const { current, daily } = await response.json()
  if (!current?.time || !Number.isFinite(current.temperature_2m) ||
      !Number.isFinite(current.apparent_temperature) || daily?.time?.length !== 7) {
    throw new Error('Resposta incompleta')
  }

  const previsao = daily.time.map((data, i) => {
    const minima = daily.temperature_2m_min[i]
    const maxima = daily.temperature_2m_max[i]
    if (!data || !Number.isFinite(minima) || !Number.isFinite(maxima) || minima > maxima) {
      throw new Error('Previsão inválida')
    }
    return { data, minima, maxima }
  })

  const value = {
    ...location,
    consultado_em_utc: new Date().toISOString(),
    atual: {
      hora_local: current.time,
      temperatura: current.temperature_2m,
      sensacao_termica: current.apparent_temperature,
      tipo: 'Estimativa de modelo meteorológico'
    },
    previsao
  }
  cache = { value, expires: Date.now() + 300000 }
  return value
}

async function weather() {
  if (cache?.expires > Date.now()) return cache.value
  pending ??= query().finally(() => { pending = null })
  return pending
}

async function handle(request) {
  const { pathname, searchParams } = new URL(request.url)
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff'
  }

  function send(value, status = 200) {
    const empty = request.method === 'HEAD' || status === 204
    return new Response(empty ? null : JSON.stringify(value, null, 2), { status, headers })
  }

  if (request.method === 'OPTIONS') return send(null, 204)
  if (!['GET', 'HEAD'].includes(request.method)) {
    headers.Allow = 'GET, HEAD, OPTIONS'
    return send({ erro: 'Use GET.' }, 405)
  }

  if (pathname === '/docs') {
    return send({
      ...location,
      rotas: {
        '/api/v1/temperaturas?dias=3': 'De 1 a 7 dias, incluindo hoje',
        '/api/v1/atual': 'Condições atuais'
      },
      acesso: 'GET sem chave para uso não comercial. Atribua os dados à Open-Meteo.',
      origem: url
    })
  }

  if (!paths.includes(pathname)) return send({ erro: 'Rota desconhecida.', ajuda: '/docs' }, 404)
  const currentOnly = pathname === '/api/v1/atual'
  const days = searchParams.get('dias') ?? '7'
  const invalid = [...searchParams.keys()].some(key => key !== 'dias' || currentOnly)
  if (invalid || !/^[1-7]$/.test(days) || searchParams.getAll('dias').length > 1) {
    return send({ erro: 'Parâmetro inválido. Consulte /docs.' }, 400)
  }

  try {
    const { previsao, ...current } = await weather()
    return send(currentOnly ? current : { ...current, previsao: previsao.slice(0, Number(days)) })
  } catch {
    headers['Retry-After'] = '60'
    return send({ erro: 'Fonte meteorológica indisponível.', consulta_direta: url }, 503)
  }
}

export default { fetch: handle }
