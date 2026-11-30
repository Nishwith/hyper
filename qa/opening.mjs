import assert from 'node:assert/strict'
import { mkdir, mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { chromium } from 'playwright'
const origin = process.env.HXM_TEST_URL ?? 'http://127.0.0.1:5175'
const browser = await chromium.launch({ channel: 'chrome' })
const output = await mkdtemp(join(tmpdir(), 'hxm-opening-'))
console.log('Opening frames:',output)
try {
  for (const [name, width, height] of [['desktop',1280,720], ['tablet',768,1024], ['mobile',390,844]]) {
    const context = await browser.newContext({ viewport: { width,height }, isMobile: name === 'mobile', reducedMotion: 'no-preference' })
    const page = await context.newPage()
    await page.addInitScript(() => {
      window.openingStates = []
      new MutationObserver(() => {
        const stage = document.documentElement?.dataset.hxmIntro
        if (window.openingStates.at(-1) !== stage) window.openingStates.push(stage)
      }).observe(document, { attributes:true, subtree:true, attributeFilter:['data-hxm-intro'] })
    })
    const directory = join(output,name)
    await mkdir(directory,{ recursive:true })
    await page.goto(origin,{ waitUntil:'commit' })
    await page.locator('[data-opening-ready]').waitFor({ state:'attached' })
    const before = await page.locator('.hero').evaluate(e => e.getBoundingClientRect().toJSON())
    const started = performance.now()
    let count = 0
    while (performance.now() - started < 2330) {
      const stamp = Math.round(performance.now() - started)
      await page.screenshot({ path:join(directory, String(stamp).padStart(4,'0')+'.jpg'), quality:80, scale:'css' })
      count++
      await new Promise(resolve => setTimeout(resolve,45))
    }
    const states = await page.evaluate(() => window.openingStates.filter(Boolean))
    assert.deepEqual(states,['brand','reveal'])
    assert.equal(await page.locator('[data-opening-mask]').count(),0)
    assert.equal(await page.locator('#root').evaluate(e=>e.inert),false)
    assert.deepEqual(await page.locator('.hero').evaluate(e=>e.getBoundingClientRect().toJSON()),before)
    await page.reload()
    assert.deepEqual(await page.evaluate(() => window.openingStates.filter(Boolean)),[])
    await page.goto(origin + '/enquire/')
    await page.goto(origin)
    assert.deepEqual(await page.evaluate(() => window.openingStates.filter(Boolean)),[])
    await context.close()
    console.log(name, count, 'frames, both stages, stable layout and session replay check')
  }
  const reduced = await browser.newPage({ reducedMotion:'reduce' })
  await reduced.goto(origin)
  assert.equal(await reduced.locator('[data-hxm-intro]').count(),0)
  await reduced.close()
  const failure = await browser.newPage()
  await failure.route('**/assets/*.js',route => route.abort())
  await failure.goto(origin)
  await failure.locator('h1').waitFor({ timeout:4200 })
  assert.equal(await failure.locator('[data-hxm-intro]').count(),0)
  console.log('Reduced-motion and failed-module fallback passed.')
} finally {
  await browser.close()
}
