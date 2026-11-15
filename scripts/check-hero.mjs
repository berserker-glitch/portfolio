import { spawn } from 'node:child_process'
import { access, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'

// Local, headless file rendering over an OS pipe. No HTTP server, browser
// tools, browser downloads, or changes to the user's open browser session.
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
await access(chrome).catch(() => { throw new Error('Set CHROME_PATH to a local Chrome/Chromium executable.') })
const directory = path.resolve('output/implementation')
await mkdir(directory, { recursive: true })
const cases = [
  { name: 'small-phone', width: 320, height: 568 },
  { name: 'short-phone', width: 360, height: 480 },
  { name: 'retina-phone', width: 390, height: 844, dpr: 2 },
  { name: 'tall-phone', width: 430, height: 932 },
  { name: 'portrait-tablet', width: 768, height: 1024 },
  { name: 'landscape-tablet', width: 1024, height: 768 },
  { name: 'laptop', width: 1366, height: 768 },
  { name: 'notebook', width: 1280, height: 800 },
  { name: 'desktop', width: 1920, height: 1080 },
  { name: 'wide', width: 2560, height: 1440 },
  { name: 'ultrawide', width: 3440, height: 1440 },
  { name: '4k', width: 3840, height: 2160 },
  { name: 'short-landscape', width: 844, height: 390 },
  { name: 'small-landscape', width: 568, height: 320 },
  { name: 'fallback', width: 390, height: 844, fallback: true },
  { name: 'halftone-fallback', width: 390, height: 844, 'no-halftone': true },
  { name: 'reduced-motion', width: 390, height: 844, 'reduced-motion': true, lighting: true, pointer: true },
  { name: 'lighting-recovery', width: 1600, height: 900, lighting: true, pointer: true, interactions: true, 'context-loss': true },
]
const selected = process.argv.slice(2)
const configurations = selected.length ? cases.filter(entry => selected.includes(entry.name)) : cases
if (!configurations.length) throw new Error(`Choose a case: ${cases.map(entry => entry.name).join(', ')}`)
const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--enable-unsafe-swiftshader', '--hide-scrollbars'] })

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    let stderr = ''
    const timeout = setTimeout(() => { child.kill(); reject(new Error('Local hero rendering exceeded 45 seconds.')) }, 45_000)
    child.stdout.on('data', data => { stdout += data.toString() })
    child.stderr.on('data', data => { stderr += data.toString() })
    child.on('error', error => { clearTimeout(timeout); reject(error) })
    child.on('close', code => {
      clearTimeout(timeout)
      if (code === 0) resolve({ stdout, stderr })
      else reject(new Error(`${command} exited ${code}: ${stderr.slice(-1500)}`))
    })
  })
}

async function check(configuration) {
  const { name, ...settings } = configuration
  const argumentsList = [...Object.entries(settings).map(([key, value]) => `--${key}=${value}`), '--deterministic-frames']
  const built = await run(process.execPath, ['scripts/render-preview.mjs', ...argumentsList])
  const artifact = JSON.parse(built.stdout.trim())
  const displayWidth = Math.min(configuration.width, 1600)
  const displayHeight = Math.ceil(configuration.height * displayWidth / configuration.width)
  const screenshot = path.join(directory, `${name}.png`)
  const context = await browser.newContext({
    viewport: { width: displayWidth, height: displayHeight },
    deviceScaleFactor: 1,
    reducedMotion: settings['reduced-motion'] ? 'reduce' : 'no-preference',
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  let report
  try {
    await page.goto(pathToFileURL(artifact.path).href, { waitUntil: 'load' })
    await page.waitForFunction(() => Boolean(document.getElementById('hero-verification')?.textContent), null, { timeout: 15_000 })
    report = JSON.parse(await page.locator('#hero-verification').textContent())
    await page.screenshot({ path: screenshot, fullPage: true })
  } catch (error) {
    await writeFile(path.join(directory, `${name}-failure.log`), [error.message, ...errors].join('\n'))
    throw new Error(`${name}: verification did not finish. See ${name}-failure.log.`)
  } finally {
    await context.close()
  }
  const failures = []
  if (report.viewport[0] !== settings.width || report.viewport[1] !== settings.height) failures.push('incorrect test viewport')
  if (report.renderer !== (settings.fallback ? 'fallback' : 'webgl')) failures.push('renderer did not initialize')
  if (!report.images || report.glError || report.actualGlError) failures.push('asset or WebGL error')
  if (!settings.fallback) {
    const expectedEffect = settings['no-halftone'] ? 'none' : 'halftone-cmyk'
    if (report.effect !== expectedEffect || (!settings['no-halftone'] && report.effectError)) failures.push('CMYK filter did not initialize')
  }
  if (errors.length) failures.push('application exception')
  if (report.overflow || report.heroHeight !== settings.height) failures.push('page overflow')
  if (report.navigationSize > 15 || report.headlineRows.some(rows => rows !== 1)) failures.push('type sizing or headline wrapping')
  if (!settings.fallback && !settings['reduced-motion'] && report.shaderFrames < 1) failures.push('shader animation did not render')
  for (const [key, passes] of Object.entries(report.layout)) if (!passes) failures.push(key)
  if (report.interactions && Object.values(report.interactions).some(passes => !passes)) failures.push('header navigation')
  if (report.contextRecovery && Object.values(report.contextRecovery).some(passes => !passes)) failures.push('context recovery')
  if (report.pixelLighting) {
    const lighting = report.pixelLighting
    if (settings['reduced-motion']) {
      if (lighting.ambient.meanRGBDelta !== 0 || lighting.pointer.meanRGBDelta !== 0 || report.shaderFrames !== 0 || report.entranceAnimation !== 'none') failures.push('reduced motion changed pixels')
    } else if (lighting.ambient.meanRGBDelta < 0.5 || lighting.pointer.meanRGBDelta < 0.5) failures.push('lighting did not change pixels')
  }
  if (report.pixelHalftone && report.pixelHalftone.meanRGBDelta < 2) failures.push('CMYK filter did not change pixels')
  if (name === 'notebook' && report.canvas[0] < settings.width * 1.9) failures.push('CMYK grid is undersampled at 1280x800')
  const result = { name, ...report, screenshot, errors, failures }
  await writeFile(path.join(directory, `${name}-report.json`), JSON.stringify(result, null, 2))
  console.log(`${failures.length ? 'FAIL' : 'PASS'} ${name}: ${settings.width}x${settings.height}, ${report.renderer}, canvas ${report.canvas.join('x')}${failures.length ? ', ' + failures.join(', ') : ''}`)
  return result
}

const reports = []
// A small concurrency limit avoids competing GPU contexts and large image decodes.
try {
  for (let index = 0; index < configurations.length; index += 3) {
    const batch = await Promise.allSettled(configurations.slice(index, index + 3).map(check))
    for (const result of batch) {
      if (result.status === 'fulfilled') reports.push(result.value)
      else { console.error(result.reason); process.exitCode = 1 }
    }
  }
} finally {
  await browser.close()
}
await writeFile(path.join(directory, 'responsive-verification.json'), JSON.stringify(reports, null, 2))
if (reports.some(report => report.failures.length)) process.exitCode = 1

// Reading the PNG here confirms Chrome saved the requested visual artifact.
for (const report of reports) await readFile(report.screenshot)
