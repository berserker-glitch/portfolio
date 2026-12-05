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
const mimeTypes = { '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.ttf': 'font/ttf' }
const assets = new Map()
async function inlineAsset(url) {
  if (!assets.has(url)) {
    const bytes = await readFile(path.join('public', url.replace(/^\//, '')))
    assets.set(url, `data:${mimeTypes[path.extname(url)]};base64,${bytes.toString('base64')}`)
  }
  return assets.get(url)
}

const imagePaths = [...new Set(javascript.match(/\/(?:scene|projects)\/[a-z0-9-]+\.webp/g) || [])]
for (const imagePath of imagePaths) javascript = javascript.replaceAll(imagePath, await inlineAsset(imagePath))
const fontPaths = [...new Set(css.match(/\/fonts\/[a-z-]+\.(?:woff2|ttf)/g) || [])]
for (const fontPath of fontPaths) css = css.replaceAll(fontPath, await inlineAsset(fontPath))

const testSetup = options.fallback ? `
const getContext = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function(type, ...args) {
  return type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl' ? null : getContext.call(this, type, ...args);
};` : ''

const halftoneFallbackSetup = options['no-halftone'] ? `
const nativeGetExtension = WebGLRenderingContext.prototype.getExtension;
WebGLRenderingContext.prototype.getExtension = function(name) {
  return name === 'OES_standard_derivatives' ? null : nativeGetExtension.call(this, name);
};` : ''

const motionSetup = `
const nativeMatchMedia = window.matchMedia.bind(window);
window.matchMedia = query => {
  const media = nativeMatchMedia(query);
  if (${Boolean(options['reduced-motion'])} && query.includes('prefers-reduced-motion')) {
    Object.defineProperty(media, 'matches', { value: !query.includes('no-preference') });
  }
  if (${Boolean(options.pointer)} && query.includes('pointer: fine')) Object.defineProperty(media, 'matches', { value: true });
  return media;
};
${options.dpr ? `Object.defineProperty(window, 'devicePixelRatio', { value: ${Number(options.dpr)}, configurable:true });` : ''}`

const frameInstrumentation = `
window.__shaderDraws = 0;
window.__animationRequests = 0;
const nativeRequestFrame = window.requestAnimationFrame.bind(window);
const nativeCancelFrame = window.cancelAnimationFrame.bind(window);
const frameCallbacks = new Map();
let nextFrameId = 1;
window.requestAnimationFrame = callback => {
  window.__animationRequests++;
  if (!${Boolean(options['deterministic-frames'])}) return nativeRequestFrame(callback);
  const id = nextFrameId++;
  frameCallbacks.set(id, callback);
  return id;
};
window.cancelAnimationFrame = id => {
  if (${Boolean(options['deterministic-frames'])}) frameCallbacks.delete(id);
  else nativeCancelFrame(id);
};
window.__advanceShaderFrames = () => {
  const start=performance.now();
  for (let step=1;step<=3;step++) {
    const callbacks=[...frameCallbacks.values()];
    frameCallbacks.clear();
    callbacks.forEach(callback=>callback(start+step*40));
  }
};
if (window.WebGLRenderingContext) {
  const nativeDraw = WebGLRenderingContext.prototype.drawArrays;
  WebGLRenderingContext.prototype.drawArrays = function(...args) {
    window.__shaderDraws++;
    return nativeDraw.apply(this, args);
  };
}`

const checks = `
async function verify() {
  if (!document.querySelector('.meadow-scene')) {
    await new Promise(resolve => {
      const observer = new MutationObserver(() => {
        if (document.querySelector('.meadow-scene')) { observer.disconnect(); resolve(); }
      });
      observer.observe(document.getElementById('root'), { childList: true, subtree: true });
    });
  }
  await document.fonts.ready;
  document.querySelectorAll('img[loading="lazy"]').forEach(image => { image.loading = 'eager'; });
  await Promise.all([...document.images].map(image => image.decode().catch(() => null)));
  await Promise.all(document.getAnimations()
    .filter(animation => animation.effect?.getTiming().iterations !== Infinity)
    .map(animation => animation.finished.catch(() => null)));
  const scene = document.querySelector('.meadow-scene');
  if (scene && scene.dataset.renderer === 'loading') {
    await new Promise(resolve => {
      const observer = new MutationObserver(() => { if (scene.dataset.renderer !== 'loading') { observer.disconnect(); resolve(); } });
      observer.observe(scene, { attributes: true, attributeFilter: ['data-renderer'] });
      setTimeout(() => { observer.disconnect(); resolve(); }, 1500);
    });
  }
  await Promise.all(scene.getAnimations({ subtree: true })
    .filter(animation => animation.effect?.getTiming().iterations !== Infinity)
    .map(animation => animation.finished.catch(() => null)));
  const hero = document.querySelector('.hero');
  const result = {
    viewport: [window.innerWidth, window.innerHeight],
    renderer: scene?.dataset.renderer,
    images: [...document.images].every(image => image.complete && image.naturalWidth > 0),
    overflow: document.documentElement.scrollWidth > window.innerWidth,
    heroHeight: Math.round(hero?.getBoundingClientRect().height || 0),
    headline: document.querySelector('h1')?.innerText,
    glError: scene?.dataset.glError || null,
    effect: scene?.dataset.effect || null,
    effectError: scene?.dataset.effectError || null,
    layers: document.querySelectorAll('.scene-layer').length,
    canvas: [document.querySelector('canvas')?.width, document.querySelector('canvas')?.height],
    lighting: scene?.dataset.lighting || null,
    navigationSize: parseFloat(getComputedStyle(document.querySelector('.hero-navigation')).fontSize),
    headlineRows: [...document.querySelectorAll('h1 span')].map(element => Math.round(element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight)))
  };
  const rect = selector => document.querySelector(selector).getBoundingClientRect();
  const copyBox = rect('.hero-copy');
  const headerBox = rect('.hero-header');
  const heroBox = hero.getBoundingClientRect();
  const navBox = rect('.hero-navigation');
  result.layout = {
    headerClear: copyBox.top >= headerBox.bottom + 12,
    footerClear: copyBox.bottom <= heroBox.bottom - 24,
    headerFits: navBox.left >= headerBox.left && navBox.right <= headerBox.right,
    navigationCentered: Math.abs(navBox.left + navBox.width / 2 - (heroBox.left + heroBox.width / 2)) <= 1,
    copyFits: copyBox.left >= 0 && copyBox.right <= window.innerWidth && copyBox.bottom <= hero.getBoundingClientRect().bottom,
    nativeCanvas: scene?.dataset.renderer !== 'webgl' || document.querySelector('canvas').width >= hero.clientWidth
  };
  window.__heroLayout = ['.hero-header', '.hero-eyebrow', '.hero-copy', 'h1', '.hero-description', '.hero-work-link'].map(selector => {
    const element = document.querySelector(selector);
    if (!element) return null;
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {selector, x:Math.round(box.x), y:Math.round(box.y), w:Math.round(box.width), h:Math.round(box.height), font:style.fontFamily, size:style.fontSize, top:style.top};
  });
  if (${Boolean(options.interactions)}) {
    const links = [...document.querySelectorAll('.hero-navigation > a')];
    result.interactions = {
      localDestinations: links.map(link => link.getAttribute('href')).join(',') === '#work,#about,#contact',
      targetsPresent: links.every(link => document.querySelector(link.getAttribute('href'))),
      nativeLinks: links.every(link => !link.hasAttribute('target')),
    };
  }
  const frameCount = window.__shaderDraws;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (${Boolean(options['deterministic-frames'])}) window.__advanceShaderFrames();
  result.shaderFrames = window.__shaderDraws - frameCount;
  result.reducedMotion = reduced;
  if (reduced) {
    result.animationRequests = window.__animationRequests;
    result.entranceAnimation = getComputedStyle(document.querySelector('.hero-copy')).animationName;
  }
  if (${Boolean(options.lighting)} && scene?.dataset.renderer === 'webgl') {
    const canvas = document.querySelector('canvas');
    const gl = canvas.getContext('webgl');
    const program = gl.getParameter(gl.CURRENT_PROGRAM);
    const timeLocation = gl.getUniformLocation(program, 'u_time');
    const pointerLocation = gl.getUniformLocation(program, 'u_pointer');
    const savedTime = gl.getUniform(program, timeLocation);
    const savedPointer = gl.getUniform(program, pointerLocation);
    const savedViewport = gl.getParameter(gl.VIEWPORT);
    // Request a synchronous redraw through the renderer's existing visibility
    // lifecycle, including when reduced motion has no queued animation frame.
    document.dispatchEvent(new Event('visibilitychange'));
    const filteredPixels = new Uint8Array(128 * 72 * 4);
    gl.readPixels(0, 0, 128, 72, gl.RGBA, gl.UNSIGNED_BYTE, filteredPixels);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    const originalPixels = new Uint8Array(128 * 72 * 4);
    gl.readPixels(0, 0, 128, 72, gl.RGBA, gl.UNSIGNED_BYTE, originalPixels);
    const capture = (time, x, y) => {
      gl.viewport(0, 0, 128, 72);
      gl.uniform1f(timeLocation, time);
      gl.uniform2f(pointerLocation, x, y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      const pixels = new Uint8Array(128 * 72 * 4);
      gl.readPixels(0, 0, 128, 72, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      return pixels;
    };
    const difference = (a,b) => {
      let sum=0, changed=0, maximum=0;
      for(let index=0; index<a.length; index+=4) {
        const delta=(Math.abs(a[index]-b[index])+Math.abs(a[index+1]-b[index+1])+Math.abs(a[index+2]-b[index+2]))/3;
        sum+=delta; if(delta>1) changed++; maximum=Math.max(maximum,delta);
      }
      return { meanRGBDelta:Number((sum/(a.length/4)).toFixed(2)), changedPercent:Number((changed/(a.length/4)*100).toFixed(1)), maximumRGBDelta:Number(maximum.toFixed(1)) };
    };
    const initial = capture(0,0,0);
    const later = capture(6,0,0);
    const pointed = capture(0,1,-1);
    result.pixelLighting = { elapsedSeconds:6, ambient:difference(initial,later), pointer:difference(initial,pointed) };
    result.pixelHalftone = difference(originalPixels, filteredPixels);
    gl.uniform1f(timeLocation, savedTime);
    gl.uniform2fv(pointerLocation, savedPointer);
    gl.viewport(...savedViewport);
    gl.drawArrays(gl.TRIANGLES,0,6);
    result.actualGlError=gl.getError();
    // Restore both render passes after inspecting the underlying light shader.
    document.dispatchEvent(new Event('visibilitychange'));
  }
  if (${Boolean(options['context-loss'])} && scene?.dataset.renderer === 'webgl') {
    const canvas = document.querySelector('canvas');
    const extension = canvas.getContext('webgl').getExtension('WEBGL_lose_context');
    if (extension) {
      const lost = new Promise(resolve => canvas.addEventListener('webglcontextlost', () => setTimeout(resolve, 0), { once:true }));
      extension.loseContext();
      await lost;
      const fallbackOnLoss = scene.dataset.renderer === 'fallback';
      const restored = new Promise(resolve => canvas.addEventListener('webglcontextrestored', () => setTimeout(resolve, 0), { once:true }));
      extension.restoreContext();
      await Promise.race([restored, new Promise(resolve => setTimeout(resolve, 2000))]);
      result.contextRecovery = { fallbackOnLoss, restored:scene.dataset.renderer === 'webgl', effectRestored:scene.dataset.effect === 'halftone-cmyk' };
      result.renderer = scene.dataset.renderer;
      result.glError = scene.dataset.glError || null;
    }
  }
  await Promise.all(scene.getAnimations({ subtree: true })
    .filter(animation => animation.effect?.getTiming().iterations !== Infinity)
    .map(animation => animation.finished.catch(() => null)));
  window.__heroVerification = result;
  const report = parent.document.createElement('script');
  report.id = 'hero-verification';
  report.type = 'application/json';
  report.textContent = JSON.stringify(result);
  parent.document.body.appendChild(report);
  console.info('HERO_VERIFICATION ' + JSON.stringify(result));
}
await verify();`

const documentHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}
${stage === 'background' ? '.hero-header,.hero-copy,.skip-link{visibility:hidden!important}' : ''}
</style></head><body><div id="root"></div><script type="module">${testSetup}\n${halftoneFallbackSetup}\n${motionSetup}\n${frameInstrumentation}\n${javascript.replaceAll('</script', '<\\/script')}\n${checks}</script></body></html>`

// A real iframe viewport exercises height/orientation media queries too. Scaling
// its outer frame lets the renderer inspect 4K without changing the app layout.
const escapedDocument = documentHtml.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const scale = displayWidth / width
const html = stage === 'page' ? documentHtml : `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:transparent}.viewport{position:relative;width:${displayWidth}px;height:${Math.ceil(height * scale)}px;overflow:hidden}iframe{display:block;border:0;width:${width}px;height:${height}px;transform:scale(${scale});transform-origin:top left}</style></head><body><div class="viewport"><iframe title="Portfolio hero at ${width} by ${height}" width="${width}" height="${height}" srcdoc="${escapedDocument}"></iframe></div></body></html>`

const suffix = [options.fallback && 'fallback', options['reduced-motion'] && 'reduced', options.interactions && 'interactions', options['context-loss'] && 'recovery', options.lighting && 'lighting', options.dpr && 'retina', options['deterministic-frames'] && 'check'].filter(Boolean).join('-')
const filename = `${stage}-${width}${suffix ? '-' + suffix : ''}.html`
const destination = path.join(outputDirectory, filename)
await writeFile(destination, html)
console.log(JSON.stringify({ path: destination, width, height, bytes: Buffer.byteLength(html), stage }))
