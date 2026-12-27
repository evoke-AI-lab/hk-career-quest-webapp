// Package the portal build for Azure App Service: dist/, the server and a minimal package.json (start: node server.mjs), with no node_modules (server.mjs uses Node built-ins only).
// Run after `npm run build:365`; writes .deploy/app.zip.
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const marker = join(dist, '365-build.json')

let builtForPortal = false
try {
  builtForPortal = JSON.parse(readFileSync(marker, 'utf8')).builtForPortal === true
} catch {
  builtForPortal = false
}
if (!existsSync(join(dist, 'index.html')) || !builtForPortal) {
  console.error('dist/ is not a portal build. Run `npm run build:365` first.')
  process.exit(1)
}

const out = join(root, '.deploy')
const stage = join(out, 'app')
rmSync(out, { recursive: true, force: true })
mkdirSync(stage, { recursive: true })

cpSync(dist, join(stage, 'dist'), { recursive: true })
for (const file of ['server.mjs', 'coach-rules.mjs']) cpSync(join(root, file), join(stage, file))
// Fails here, and not on Azure, when the server imports a file that is missing in the line above.
await import(pathToFileURL(join(stage, 'server.mjs')).href)
const { name } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const pkg = { name, private: true, type: 'module', scripts: { start: 'node server.mjs' }, engines: { node: '>=24' } }
writeFileSync(join(stage, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`)

// -X leaves out extra file attributes (owner ids, macOS metadata), so the archive holds only the files themselves.
execFileSync('zip', ['-q', '-r', '-X', join(out, 'app.zip'), '.'], { cwd: stage, stdio: 'inherit' })
const mb = (statSync(join(out, 'app.zip')).size / 1024 / 1024).toFixed(1)
console.log(`Packaged .deploy/app.zip (${mb} MB)`)
