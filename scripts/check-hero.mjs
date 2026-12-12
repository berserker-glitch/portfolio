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
  { name: 'reduced-motion', width: 390, height: 844, 'reduced-motion': true },
]
const selected = process.argv.slice(2)
const configurations = selected.length ? cases.filter(entry => selected.includes(entry.name)) : cases
if (!configurations.length) throw new Error(`Choose a case: ${cases.map(entry => entry.name).join(', ')}`)
const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--hide-scrollbars'] })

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
  const argumentsList = [`--width=${settings.width}`, `--height=${settings.height}`]
  const built = await run(process.execPath, ['scripts/render-preview.mjs', ...argumentsList])
  const artifact = JSON.parse(built.stdout.trim())
  const displayWidth = Math.min(configuration.width, 1600)
  const displayHeight = Math.ceil(configuration.height * displayWidth / configuration.width)
  const screenshot = path.join(directory, `${name}.png`)
  const context = await browser.newContext({
    viewport: { width: displayWidth, height: displayHeight },
    deviceScaleFactor: settings.dpr || 1,
    reducedMotion: settings['reduced-motion'] ? 'reduce' : 'no-preference',
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  let report
  try {
    await page.goto(pathToFileURL(artifact.path).href, { waitUntil: 'load' })
    const frame = page.frames().find(frame => frame.parentFrame())
    await frame.waitForSelector('.hero-copy')
    report = await frame.evaluate(async () => {
      await document.fonts.ready
      const hero = document.querySelector('.hero')
      await Promise.all(hero.getAnimations({subtree: true}).map(animation => animation.finished))
      const title = hero.querySelector('h1')
      const links = [...hero.querySelectorAll('.hero-header a')]
      const boxes = links.map(link => link.getBoundingClientRect())
      return {
        viewport: [innerWidth, innerHeight],
        headlineHeight: title.offsetHeight / parseFloat(getComputedStyle(title).lineHeight),
        overflow: document.documentElement.scrollWidth > innerWidth,
        fits: boxes.every((a, i) => a.left >= 0 && a.right <= innerWidth && boxes.slice(i + 1).every(b =>
          a.bottom <= b.top || a.top >= b.bottom || a.left >= b.right || a.right <= b.left)),
        photo: hero.querySelector('.postcard img').naturalWidth > 0,
        font: document.fonts.check('italic 64px "Instrument Serif"'),
        animation: getComputedStyle(hero.querySelector('.hero-copy')).animationName,
        resume: !!hero.querySelector('a[download][href="/yasser-mbarek-resume.pdf"]'),
        navigation: links.every(link => !link.hash || document.querySelector(link.hash)),
      }
    })
    await page.screenshot({ path: screenshot })
  } finally {
    await context.close()
  }
  const failures = []
  if (report.viewport[0] !== settings.width || report.viewport[1] !== settings.height) failures.push('incorrect viewport')
  if (report.overflow || !report.fits || Math.abs(report.headlineHeight - 2) > 0.25) failures.push('layout')
  if (!report.photo || !report.font) failures.push('assets')
  if (!report.navigation || !report.resume) failures.push('links')
  if (settings['reduced-motion'] && report.animation !== 'none') failures.push('animation')
  if (errors.length) failures.push('application exception')
  const result = { name, ...report, screenshot, errors, failures }
  await writeFile(path.join(directory, `${name}-report.json`), JSON.stringify(result, null, 2))
  console.log(`${failures.length ? 'FAIL' : 'PASS'} ${name}: ${settings.width}x${settings.height}${failures.length ? ', ' + failures.join(', ') : ''}`)
  return result
}

const reports = []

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
