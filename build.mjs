import { execFileSync } from 'node:child_process'
import { mkdirSync, copyFileSync } from 'node:fs'

const scripts = ['app.js', 'worker/index.js', 'server.mjs', 'test.mjs', 'build.mjs']
for (const file of scripts) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' })
}

mkdirSync('dist/worker', { recursive: true })
for (const file of [...scripts, 'index.html', 'style.css', 'package.json', 'wrangler.jsonc', 'README.md']) {
  copyFileSync(file, 'dist/' + file)
}
console.log('Versão pronta em dist/')
