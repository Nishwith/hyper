import assert from 'node:assert/strict'
import { mkdir, mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { chromium } from 'playwright'

const origin = process.env.HXM_TEST_URL ?? 'http://127.0.0.1:5175'
const stages = ['Script', 'Shoot', 'Edit', 'Post', 'Reach']
const output = await mkdtemp(join(tmpdir(), 'hxm-journey-'))
console.log('Journey captures:', output)
const browser = await chromium.launch({ channel: 'chrome' })
const dimensions = [['desktop', 1440, 900], ['laptop', 1366, 768], ['tablet', 768, 1024], ['mobile', 390, 844]]

try {
  for (const [name, width, height] of dimensions) {
    const mobile = name === 'mobile'
    const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile })
    await context.addInitScript(() => sessionStorage.setItem('hxm-opening-v2', '1'))
    const page = await context.newPage()
    await page.goto(origin)
    await page.evaluate(() => document.fonts.ready)
    const art = page.locator('.hero-art')
    const outline = art.locator('[data-opening-contour]')
    const caption = art.getByRole('heading')
    const pick = name => art.getByRole('button', { name, exact: true })
    const selected = () => art.locator('[aria-pressed="true"]').textContent()
    await art.waitFor()
    await page.waitForFunction(() => document.querySelector('[data-journey-running]'))
    await art.getByRole('button', { name: 'Pause journey animation' }).click()
    const geometry = await art.boundingBox()
    const directory = join(output, name)
    await mkdir(directory)
    for (const stage of stages) {
      if (stage === 'Shoot' && !mobile) {
        await pick(stage).focus()
        await page.keyboard.press('Enter')
      } else await pick(stage).click()
      await art.locator('[aria-pressed="true"]').filter({ hasText: stage }).waitFor()
      assert.equal(await selected(), stage)
      assert.equal(await caption.innerText(), '0' + (stages.indexOf(stage) + 1) + ' / ' + stage.toUpperCase())
      assert.deepEqual(await art.boundingBox(), geometry)
      await page.screenshot({ path: join(directory, stage + '.jpg'), quality: 88 })
    }
    await page.waitForTimeout(3050)
    assert.equal(await selected(), 'Reach')
    await art.getByRole('button', { name: 'Play journey animation' }).click()
    const before = await outline.getAttribute('d')
    await page.waitForFunction(() => Number(document.querySelector('.journey-brand').style.opacity) > .2, null, { polling: 'raf' })
    assert.notEqual(await outline.getAttribute('d'), before)
    await page.waitForFunction(() => document.querySelector('.journey-controls [aria-pressed="true"]').textContent === 'Script')
    await page.locator('.site-footer').scrollIntoViewIfNeeded()
    await page.waitForFunction(() => !document.querySelector('[data-journey-running]'))
    const frozen = await outline.getAttribute('d')
    await page.waitForTimeout(750)
    assert.equal(await outline.getAttribute('d'), frozen)
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForFunction(() => document.querySelector('[data-journey-running]'))
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await page.waitForFunction(() => !document.querySelector('[data-journey-running]'))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await pick('Edit').click()
    assert.equal(await selected(), 'Edit')
    assert.equal(await art.getByRole('button', { name: /journey animation/ }).count(), 0)
    assert.equal(await art.locator('.journey-playhead').evaluate(el => getComputedStyle(el).animationName), 'none')
    console.log(name, 'manual selection, stable geometry, branded loop, pause, visibility and reduced motion')
    await context.close()
  }

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.addInitScript(() => {
    window.journeyOrder = []
    new MutationObserver(() => {
      const stage = document.querySelector('.journey-step[aria-pressed="true"]')?.textContent
      if (stage && window.journeyOrder.at(-1) !== stage) window.journeyOrder.push(stage)
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed'] })
  })
  await page.goto(origin, { waitUntil: 'commit' })
  await page.locator('[data-opening-ready]').waitFor({ state: 'attached' })
  const recording = join(output, 'motion')
  await mkdir(recording)
  const started = performance.now()
  while (performance.now() - started < 16600) {
    const elapsed = Math.round(performance.now() - started)
    await page.screenshot({ path: join(recording, String(elapsed).padStart(5, '0') + '.jpg'), quality: 74 })
    await new Promise(resolve => setTimeout(resolve, 60))
  }
  assert.deepEqual(await page.evaluate(() => window.journeyOrder), [...stages, 'Script'])
  console.log('Autoplay recorded from the opening through all five stages and back to Script.')
  await page.close()
} finally {
  await browser.close()
}
