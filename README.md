# Clima Piracanjuba

Painel responsivo e API de temperaturas para Piracanjuba, Goiás. Mostra temperatura estimada, sensação térmica e intervalos de mínima e máxima para um, três ou sete dias. Nenhuma leitura é simulada.

## Usar o painel

Abra `index.html` diretamente para consultar a Open-Meteo pelo navegador. Para verificar a API do projeto, use Node.js 20 ou superior e execute `node server.mjs`. Abra http://localhost:3030/ e confira o indicador **API Piracanjuba**.

A seção **Resposta da API** exibe a requisição e o JSON recebido. O painel identifica o serviço consultado, o código HTTP e o tempo total de consulta. Em caso de falha, os valores são removidos.

## Comandos

| Comando | Função |
| --- | --- |
| `node build.mjs` | Valida a sintaxe e reúne a versão executável em dist/ |
| `node test.mjs` | Testa rotas, métodos e parâmetros sem consultar o serviço externo |
| `node test.mjs --live` | Exige resposta real da fonte nos testes de integração |
| `node server.mjs` | Inicia o painel e a API sem dependências externas |

## API

| Rota GET | Resposta |
| --- | --- |
| [/api/v1/atual](http://localhost:3030/api/v1/atual) | Temperatura e sensação térmica em °C |
| [/api/v1/temperaturas?dias=7](http://localhost:3030/api/v1/temperaturas?dias=7) | Condições atuais e previsão para 1 a 7 dias |
| [/docs](http://localhost:3030/docs) | Fonte, coordenadas e rotas |

O servidor mantém as leituras por até cinco minutos em memória. Requisições simultâneas compartilham a mesma consulta. A API retorna HTTP 503 se a fonte falhar e não houver cache válido.

Para publicar somente a API com Cloudflare Workers, use o arquivo wrangler.jsonc. Para servir também o painel em uma hospedagem Node.js, configure HOST e PORT conforme o provedor.

Dados de [Open-Meteo](https://open-meteo.com/) sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), traduzidos e reagrupados. Estimativas meteorológicas para a sede do município no fuso America/Sao_Paulo. O serviço gratuito é destinado a [uso não comercial](https://open-meteo.com/en/terms).
