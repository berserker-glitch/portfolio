import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

// Render the actual application without starting a development or preview server.
const options = Object.fromEntries(process.argv.slice(2).map(value => {
  const [key, entry = 'true'] = value.replace(/^--/, '').split('=')
  return [key, entry]
}))
const width = Number(options.width || 1600)
const height = Number(options.height || Math.round(width * 941 / 1672))
const displayWidth = Math.min(Number(options['display-width'] || width), 1600)
const stage = options.stage || 'hero'
const outputDirectory = path.resolve('output/implementation')
await mkdir(outputDirectory, { recursive: true })

const result = await build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  jsx: 'automatic',
  outdir: 'output/implementation/bundle',
  target: ['es2022'],
  external: ['/fonts/*'],
  define: { 'process.env.NODE_ENV': '"production"' },
})

let javascript = result.outputFiles.find(file => file.path.endsWith('.js')).text
let css = result.outputFiles.find(file => file.path.endsWith('.css')).text
css = css.replaceAll('100svh', `${height}px`)
const mimeTypes = { '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf' }
const assets = new Map()
async function inlineAsset(url) {
  if (!assets.has(url)) {
    const bytes = await readFile(path.join('public', url.replace(/^\//, '')))
    assets.set(url, `data:${mimeTypes[path.extname(url)]};base64,${bytes.toString('base64')}`)
  }
  return assets.get(url)
}

const imagePaths = [...new Set(javascript.match(/\/(?:projects\/[a-z0-9-]+\.webp|tangier\.jpg|favicon\.svg)/g) || [])]
for (const imagePath of imagePaths) javascript = javascript.replaceAll(imagePath, await inlineAsset(imagePath))
const fontPaths = [...new Set(css.match(/\/fonts\/[a-z-]+\.(?:woff2|ttf)/g) || [])]
for (const fontPath of fontPaths) css = css.replaceAll(fontPath, await inlineAsset(fontPath))

const documentHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="root"></div><script type="module">${javascript.replaceAll('</script', '<\\/script')}</script></body></html>`

// A real iframe viewport exercises height/orientation media queries too. Scaling
// its outer frame lets the renderer inspect 4K without changing the app layout.
const escapedDocument = documentHtml.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const scale = displayWidth / width
const html = stage === 'page' ? documentHtml : `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:transparent}.viewport{position:relative;width:${displayWidth}px;height:${Math.ceil(height * scale)}px;overflow:hidden}iframe{display:block;border:0;width:${width}px;height:${height}px;transform:scale(${scale});transform-origin:top left}</style></head><body><div class="viewport"><iframe title="Portfolio hero at ${width} by ${height}" width="${width}" height="${height}" srcdoc="${escapedDocument}"></iframe></div></body></html>`

const destination = path.join(outputDirectory, `${stage}-${width}x${height}.html`)
await writeFile(destination, html)
console.log(JSON.stringify({ path: destination, width, height, bytes: Buffer.byteLength(html), stage }))
