// The last step of `npm run build`: puts a Brotli and a gzip copy next to every text file in dist/, for server.mjs to
// send, and stops the build when the first page has become too heavy. Other static hosts can ignore the copies.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'
import { TEXT_EXTENSIONS } from '../server.mjs'

// What a browser loads before the first page can be used, in bytes with Brotli.
const MAX_FIRST_LOAD = 150_000
const MAX_FIRST_CAREERS = 70_000

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const sizes = new Map() // path in dist/ -> bytes with Brotli

for (const path of readdirSync(dist, { recursive: true })) {
  const file = join(dist, path)
  if (!TEXT_EXTENSIONS.has(extname(path)) || path === '365-build.json' || !statSync(file).isFile()) continue
  const content = readFileSync(file)
  const br = brotliCompressSync(content, {
    params: { [constants.BROTLI_PARAM_LGWIN]: constants.BROTLI_MAX_WINDOW_BITS, [constants.BROTLI_PARAM_SIZE_HINT]: content.length },
  })
  writeFileSync(`${file}.br`, br)
  writeFileSync(`${file}.gz`, gzipSync(content, { level: 9 }))
  sizes.set(path, br.length)
}

/** The scripts and career files the page itself asks for; the others are loaded later. */
const page = readFileSync(join(dist, 'index.html'), 'utf8')
const first = [...sizes].filter(([path]) => /\.(js|json)$/.test(path) && page.includes(`${path}"`))
const total = (files) => files.reduce((sum, [, bytes]) => sum + bytes, 0)
const careers = first.filter(([path]) => path.endsWith('.json'))
const kB = (bytes) => `${(bytes / 1000).toFixed(1)} kB`
console.log(`Compressed ${sizes.size} files. First page: ${kB(total(first))} of script and data, ${kB(total(careers))} of it careers (Brotli).`)

if (careers.length !== 1 || total(first) >= MAX_FIRST_LOAD || total(careers) >= MAX_FIRST_CAREERS) {
  console.error(`The first page must load one career file, less than ${kB(MAX_FIRST_CAREERS)} of careers and less than ${kB(MAX_FIRST_LOAD)} in all:`)
  for (const [path, bytes] of first) console.error(`  ${path}: ${kB(bytes)}`)
  process.exit(1)
}
