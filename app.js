const byId = id => document.getElementById(id)
const standalone = location.protocol === 'file:'
const degrees = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '°'
const service = standalone ? 'Open-Meteo direta' : 'API Piracanjuba'

function endpoint(days) {
  if (!standalone) return '/api/v1/temperaturas?dias=' + days

  const params = new URLSearchParams({
    latitude: '-17.3028',
    longitude: '-49.0167',
    current: 'temperature_2m,apparent_temperature',
    daily: 'temperature_2m_min,temperature_2m_max',
    timezone: 'America/Sao_Paulo',
    forecast_days: days
  })
  return 'https://api.open-meteo.com/v1/forecast?' + params
}

function normalize(data) {
  if (!standalone) return data
  const { current, daily } = data
  return {
    atual: {
      hora_local: current.time,
      temperatura: current.temperature_2m,
      sensacao_termica: current.apparent_temperature
    },
    previsao: daily.time.map((date, i) => ({
      data: date,
      minima: daily.temperature_2m_min[i],
      maxima: daily.temperature_2m_max[i]
    }))
  }
}

function dayRow(day, index, low, range) {
  const row = document.createElement('div')
  row.className = 'day'
  row.innerHTML = '<b></b><span></span><div class="track"><i></i></div><span></span>'

  const date = new Date(day.data + 'T12:00:00')
  const label = date.toLocaleDateString('pt-BR', { weekday: 'short' })
  const stamp = document.createElement('small')
  stamp.textContent = day.data.slice(5).split('-').reverse().join('/')
  row.firstChild.textContent = index ? label : 'Hoje'
  row.firstChild.append(stamp)
  row.children[1].textContent = degrees(day.minima)
  row.children[1].title = 'Mínima'
  row.lastChild.textContent = degrees(day.maxima)
  row.lastChild.title = 'Máxima'

  const bar = row.querySelector('i')
  bar.style.marginLeft = 100 * (day.minima - low) / range + '%'
  bar.style.width = 100 * (day.maxima - day.minima) / range + '%'
  return row
}

function render({ atual, previsao }, days) {
  const valid = previsao.length === days && previsao.every(day =>
    Number.isFinite(day.minima) && Number.isFinite(day.maxima) && day.minima <= day.maxima
  )
  if (!valid || !Number.isFinite(atual.temperatura) || !Number.isFinite(atual.sensacao_termica)) {
    throw new Error('Resposta incompleta')
  }

  const [date, time] = atual.hora_local.split('T')
  byId('stamp').textContent = 'GO · ' + date.split('-').reverse().join('/') + ' · ' + time
  byId('temp').textContent = degrees(atual.temperatura) + 'C'
  byId('feel').textContent = 'Sensação de ' + degrees(atual.sensacao_termica) + 'C'

  const low = Math.min(...previsao.map(day => day.minima)) - 1
  const range = Math.max(...previsao.map(day => day.maxima)) + 1 - low
  byId('forecast').replaceChildren(...previsao.map((day, i) => dayRow(day, i, low, range)))
}

async function load() {
  const days = Number(byId('days').value)
  const path = endpoint(days)
  const state = byId('state')
  const start = performance.now()
  let status = 'Sem resposta HTTP'

  byId('refresh').disabled = byId('days').disabled = true
  byId('request').textContent = 'GET ' + path
  byId('latency').textContent = ''
  byId('json').textContent = ''
  state.textContent = 'Consultando ' + service + '…'
  delete state.dataset.ok

  try {
    const response = await fetch(path, { signal: AbortSignal.timeout(12000), cache: 'no-store' })
    status = 'HTTP ' + response.status
    const data = await response.json()
    byId('json').textContent = JSON.stringify(data, null, 2)
    if (!response.ok) throw new Error(data.erro)
    render(normalize(data), days)
    state.dataset.ok = 'true'
    state.textContent = service + ' · ' + status
  } catch (error) {
    state.dataset.ok = 'false'
    state.textContent = service + ' · ' + status
    byId('temp').textContent = '—'
    byId('feel').textContent = 'Temperatura indisponível'
    byId('stamp').textContent = 'GOIÁS · BRASIL'
    byId('forecast').textContent = 'Não foi possível obter a previsão. Tente atualizar.'
    if (!byId('json').textContent) byId('json').textContent = error.message
  } finally {
    byId('latency').textContent = Math.round(performance.now() - start) + ' ms'
    byId('refresh').disabled = byId('days').disabled = false
  }
}

byId('refresh').onclick = load
byId('days').onchange = load
load()
