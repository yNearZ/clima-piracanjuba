# Clima Piracanjuba

Painel em JavaScript e Node.js que consome a API de temperatura de Piracanjuba, Goiás. Acompanhe a estimativa atual, a sensação térmica e as faixas de temperatura para um, três ou sete dias.

## Rodar

Com Node.js 20 ou superior, execute `node server.mjs` e abra http://localhost:3030/. Sem dependências externas para instalar.

Use **Ver resposta da API** para conferir o JSON, o código HTTP e a duração da requisição. **Usar exemplo** carrega uma amostra fictícia e **Atualizar** consulta a API novamente. Também é possível abrir index.html diretamente em modo de demonstração.

## Testes

Execute `node test.mjs` para validar o servidor e a API sem internet. Os testes simulam respostas da fonte e falhas de rede.

## API

- GET http://localhost:3030/api/v1/atual retorna temperatura estimada e sensação térmica em °C.
- GET http://localhost:3030/api/v1/temperaturas?dias=3 aceita de 1 a 7 dias.
- GET http://localhost:3030/docs apresenta o contrato JSON.

O Worker serve apenas a API. Para publicar a API com uma conta Cloudflare, execute `npx wrangler login` e depois `npx wrangler deploy` nesta pasta. Utilize a URL devolvida pelo comando. Para hospedagem Node.js, configure HOST=0.0.0.0 e PORT conforme o serviço e inicie com node server.mjs.

A API permite leitura pública via CORS. Retorna 400 para parâmetros inválidos, 404 para rota desconhecida, 405 para métodos não permitidos e 503 quando não consegue consultar a fonte. Cache de 5 minutos por instância. Monitore o volume de chamadas ao publicar.

Estimativas da [Open-Meteo](https://open-meteo.com/) para a sede de Piracanjuba, no fuso America/Sao_Paulo. Não são medições de uma estação local. Dados reorganizados e traduzidos, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Mantenha o crédito visível junto aos dados. O serviço gratuito destina-se ao uso não comercial. Consulte os [termos e limites](https://open-meteo.com/en/terms).

[Consultar a fonte em JSON](https://api.open-meteo.com/v1/forecast?latitude=-17.3028&longitude=-49.0167&current=temperature_2m,apparent_temperature&daily=temperature_2m_min,temperature_2m_max&timezone=America%2FSao_Paulo&forecast_days=7)

