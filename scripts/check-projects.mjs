import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const directory = path.resolve('output/implementation')
await mkdir(directory, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  ignoreDefaultArgs: ['--hide-scrollbars'],
})
const cases = [
  { name: 'projects-desktop', width: 1440, height: 900 },
  { name: 'projects-wide', width: 1828, height: 829 },
  { name: 'projects-tablet', width: 900, height: 1024 },
  { name: 'projects-phone', width: 390, height: 844 },
  { name: 'projects-small-phone', width: 320, height: 568 },
  { name: 'projects-landscape', width: 844, height: 390 },
  { name: 'projects-reduced', width: 390, height: 844, reduced: true },
]
const requested = process.argv.slice(2)
const configurations = requested.length ? cases.filter(item => requested.includes(item.name)) : cases
if (!configurations.length) { await browser.close(); throw new Error('No matching project verification case.') }

function bundle(configuration) {
  return new Promise((resolve, reject) => {
    const args = ['scripts/render-preview.mjs', '--stage=page', `--width=${configuration.width}`, `--height=${configuration.height}`]
    const child = spawn(process.execPath, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = '', stderr = ''
    child.stdout.on('data', value => { stdout += value.toString() })
    child.stderr.on('data', value => { stderr += value.toString() })
    child.on('error', reject)
    child.on('close', code => {
      if (code) reject(new Error(stderr))
      else resolve(JSON.parse(stdout.trim()))
    })
  })
}

async function check(configuration) {
  const artifact = await bundle(configuration)
  const context = await browser.newContext({
    viewport: { width: configuration.width, height: configuration.height },
    reducedMotion: configuration.reduced ? 'reduce' : 'no-preference',
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  try {
    await page.goto(pathToFileURL(artifact.path).href, { waitUntil: 'load' })
    await page.waitForSelector('.projects-list')
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map(image => {
        image.loading = 'eager'
        return image.decode()
      }))
    })
    const layout = await page.evaluate(() => {
      const work = document.getElementById('work')
      const cards = [...work.querySelectorAll('.project-card')]
      const bounds = cards.map(card => card.getBoundingClientRect())
      const clientWidth = document.documentElement.clientWidth
      const sections = [...document.querySelectorAll('main section')]
      const sectionBounds = sections.map(section => section.getBoundingClientRect())
      const about = document.getElementById('about')
      const techStack = document.getElementById('tech-stack')
      const contact = document.getElementById('contact')
      const contentBounds = [...document.querySelectorAll('.about-shell, .about-introduction, .about-description, .about-capabilities, .tech-stack, .tech-stack-group li, .contact-footer, .contact-email, .contact-copy, .back-to-top')].map(element => element.getBoundingClientRect())
      return {
        titles: cards.map(card => card.querySelector('h3').textContent.trim()),
        projectPreviews: cards.map(card => {
          const preview = card.querySelector('img.project-preview')
          return preview?.naturalWidth === 1280 && preview.naturalHeight === 800
            && preview.src.startsWith('data:image/webp;base64,')
        }),
        mainLandmarks: document.querySelectorAll('main').length,
        overflow: document.documentElement.scrollWidth > clientWidth,
        cardsFit: bounds.every(box => box.left >= 0 && box.right <= clientWidth + 1),
        cardsOverlap: bounds.some((box, index) => bounds.slice(index + 1).some(other => box.left < other.right - 1 && box.right > other.left + 1 && box.top < other.bottom - 1 && box.bottom > other.top + 1)),
        continuousBoundary: Math.abs(document.querySelector('.hero').getBoundingClientRect().bottom - work.getBoundingClientRect().top) <= 1,
        modalIDs: cards.map(card => card.dataset.project),
        sectionOrder: sections.map(section => section.id),
        sectionsOrdered: sectionBounds.every((box, index) => index <= 1 || box.top >= sectionBounds[index - 1].bottom - 1),
        sectionContentFits: contentBounds.every(box => box.left >= 0 && box.right <= clientWidth + 1),
        stackInAbout: about.contains(techStack),
        emailDestination: contact.querySelector('.contact-email').getAttribute('href'),
        githubDestination: contact.querySelector('.contact-github').getAttribute('href'),
        displayFontLoaded: document.fonts.check('italic 32px "Instrument Serif"'),
      }
    })
    await page.locator('.hero-work-link').click()
    await page.waitForFunction(() => {
      const work = document.getElementById('work')
      const margin = parseFloat(getComputedStyle(work).scrollMarginTop) || 0
      return Math.abs(work.getBoundingClientRect().top - margin) <= 2
    })
    const anchorWorks = new URL(page.url()).hash === '#work'
    await page.screenshot({ path: path.join(directory, `${configuration.name}-section.png`) })

    await page.locator('.view-options button').last().click()
    await page.waitForSelector('[data-view=list]')
    const listFits = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('.project-card')].map(card => card.getBoundingClientRect())
      return document.documentElement.scrollWidth <= innerWidth && cards.every((card, i) => !i || card.top >= cards[i - 1].bottom - 1)
    })
    await page.locator('.project-card').first().click({position: { x: 40, y: 40 }})
    await page.waitForSelector('#project-dialog[open]')
    await page.keyboard.press('Escape')
    await page.locator('.view-options button').first().click()
    await page.waitForSelector('[data-view=grid]')
    const dialogs = []
    for (const id of layout.modalIDs) {
      const trigger = page.locator(`[data-project="${id}"] .project-open`)
      await trigger.click()
      await page.waitForFunction(() => document.querySelector('#project-dialog')?.open)
      const open = await page.evaluate(() => {
        const dialog = document.querySelector('#project-dialog')
        const box = dialog.getBoundingClientRect()
        return {
          name: document.getElementById('project-dialog-title')?.textContent,
          modal: dialog.matches(':modal'),
          scrollLocked: document.body.style.overflow === 'hidden',
          fits: box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight,
          features: dialog.querySelectorAll('.project-features li').length,
        }
      })
      if (id === '9anon-ai') await page.screenshot({ path: path.join(directory, `${configuration.name}-dialog.png`) })
      await page.keyboard.press('Escape')
      await page.waitForFunction(() => !document.querySelector('#project-dialog').open && document.body.style.overflow !== 'hidden')
      dialogs.push({ ...open, focusReturned: await trigger.evaluate(element => element === document.activeElement) })
    }
    const firstTrigger = page.locator('.project-open').first()
    await firstTrigger.click()
    await page.locator('.project-dialog-close').click()
    await page.waitForFunction(() => !document.querySelector('#project-dialog').open && document.body.style.overflow !== 'hidden')
    const closeButtonWorks = true
    await firstTrigger.click()
    await page.mouse.click(4, 4)
    await page.waitForFunction(() => !document.querySelector('#project-dialog').open && document.body.style.overflow !== 'hidden')
    const backdropWorks = true
    await firstTrigger.focus()
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => document.querySelector('#project-dialog').open)
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    const keyboardFocusTrapped = await page.evaluate(() => document.querySelector('#project-dialog').contains(document.activeElement))
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => !document.querySelector('#project-dialog').open && document.body.style.overflow !== 'hidden')

    const navigation = []
    for (const id of ['work', 'about', 'contact']) {
      await page.locator(`.hero-navigation a[href="#${id}"]`).click()
      await page.waitForFunction(targetID => {
        const target = document.getElementById(targetID)
        const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0
        const destination = window.scrollY + target.getBoundingClientRect().top - margin
        const maximum = Math.max(0, document.documentElement.scrollHeight - innerHeight)
        return location.hash === `#${targetID}` && Math.abs(window.scrollY - Math.max(0, Math.min(destination, maximum))) <= 2
      }, id)
      navigation.push(await page.evaluate(targetID => ({
        id: targetID,
        hash: location.hash === `#${targetID}`,
        focus: document.activeElement === document.getElementById(targetID),
      }), id))
      if (id !== 'work') {
        await page.locator(`#${id}`).screenshot({ path: path.join(directory, `${configuration.name}-${id}.png`) })
      }
    }
    await page.keyboard.press('Tab')
    const emailKeyboardReachable = await page.locator('.contact-email').evaluate(element => element === document.activeElement && element.matches(':focus-visible'))
    await page.keyboard.press('Tab')
    const copyKeyboardReachable = await page.locator('.contact-copy').evaluate(element => element === document.activeElement && element.matches(':focus-visible'))
    await page.keyboard.press('Tab')
    const githubKeyboardReachable = await page.locator('.contact-github').evaluate(element => element === document.activeElement && element.matches(':focus-visible'))
    await page.keyboard.press('Tab')
    const backToTopKeyboardReachable = await page.locator('.back-to-top').evaluate(element => element === document.activeElement)
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => location.hash === '#home' && window.scrollY === 0)
    const backToTopWorks = true
    await page.evaluate(() => document.activeElement?.blur())
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForFunction(() => window.scrollY === 0)
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    await page.screenshot({ path: path.join(directory, `${configuration.name}-page.png`), fullPage: true })
    const expected = [
      '9anon AI', 'Mohibi Maths', 'El Patio Cultural', 'Reservo', 'Screny',
      'Pegasus Ride', 'PushPast', 'Dobe Chat', 'Centre Al-Khawarizmi', 'Tap', 'Tangier Taxi',
    ]
    const failures = []
    if (JSON.stringify(layout.titles) !== JSON.stringify(expected)) failures.push('project selection')
    if (layout.projectPreviews.length !== expected.length || layout.projectPreviews.some(preview => !preview)) failures.push('project screenshots')
    if (layout.mainLandmarks !== 1 || layout.overflow || !layout.cardsFit || layout.cardsOverlap || !layout.continuousBoundary) failures.push('layout')
    if (!listFits) failures.push('project list')
    if (!anchorWorks || !closeButtonWorks || !backdropWorks || !keyboardFocusTrapped) failures.push('navigation or closing')
    if (JSON.stringify(layout.sectionOrder) !== JSON.stringify(['home', 'work', 'about', 'contact']) || !layout.sectionsOrdered || !layout.sectionContentFits || !layout.stackInAbout) failures.push('page section layout')
    if (!layout.displayFontLoaded) failures.push('display typography')
    if (layout.emailDestination !== 'mailto:yassermbarek25@gmail.com' || layout.githubDestination !== 'https://github.com/berserker-glitch') failures.push('contact destinations')
    if (navigation.some(target => !target.hash || !target.focus) || !githubKeyboardReachable || !emailKeyboardReachable || !copyKeyboardReachable || !backToTopKeyboardReachable || !backToTopWorks) failures.push('section navigation or keyboard access')
    if (dialogs.some(dialog => !dialog.modal || !dialog.scrollLocked || !dialog.fits || !dialog.focusReturned || dialog.features !== 3)) failures.push('project dialog')
    if (errors.length) failures.push('application exception')
    const report = { viewport: [configuration.width, configuration.height], reducedMotion: !!configuration.reduced, ...layout, anchorWorks, closeButtonWorks, backdropWorks, keyboardFocusTrapped, navigation, emailKeyboardReachable, backToTopKeyboardReachable, backToTopWorks, dialogs, errors, failures }
    await writeFile(path.join(directory, `${configuration.name}-report.json`), JSON.stringify(report, null, 2))
    console.log(`${failures.length ? 'FAIL' : 'PASS'} ${configuration.name}: ${configuration.width}x${configuration.height}${failures.length ? ' ' + failures.join(', ') : ''}`)
    if (failures.length) process.exitCode = 1
    return report
  } finally {
    await context.close()
  }
}

const reports = []
try {
  // Limit concurrent full-page captures.
  for (let index = 0; index < configurations.length; index += 2) {
    const batch = await Promise.allSettled(configurations.slice(index, index + 2).map(check))
    for (const result of batch) {
      if (result.status === 'fulfilled') reports.push(result.value)
      else { console.error(result.reason); process.exitCode = 1 }
    }
  }
} finally { await browser.close() }
await writeFile(path.join(directory, 'projects-verification.json'), JSON.stringify(reports, null, 2))
