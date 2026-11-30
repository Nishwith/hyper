import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const base = new URL(process.env.HXM_TEST_URL ?? 'http://127.0.0.1:4173')
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname), 'Browser QA only submits to a local demo')
const source = 'https://hyperdrivexmedia.com/'
const sizes = [[1920, 1080], [1440, 900], [1366, 768], [1280, 720], [1024, 768], [768, 1024], [430, 932], [390, 844], [360, 800]]
const shortLaptopSizes = [[1366, 640], [1280, 600]]
const whatsappUrl = 'https://api.whatsapp.com/send/?phone=917702531118&text=Hi+Hyperdrive+X+Media%2C+I%E2%80%99d+like+to+discuss+a+project.&type=phone_number&app_absent=0'
const output = new URL('./screenshots/', import.meta.url)
const path = name => decodeURIComponent(new URL(name, output).pathname.replace(/^\/([a-z]:\/)/i, '$1'))
await mkdir(output, { recursive: true })

const browser = await chromium.launch({ channel: process.env.HXM_CHROME_CHANNEL || 'chrome' })
const measurements = []
const originals = []
let mobileMotion

async function ready(page) {
  await page.evaluate(() => document.fonts.ready)
  await page.locator('h1').waitFor()
}

async function sizeAndOverflow(page, kind) {
  return page.evaluate(kind => {
    const doc = document.documentElement
    const rect = selector => document.querySelector(selector)?.getBoundingClientRect()
    const headline = document.querySelector('h1')
    const range = document.createRange()
    range.selectNodeContents(headline)
    const horizontal = Array.from(range.getClientRects()).filter(rect => rect.width > 1)
    const header = rect(kind === 'ref' ? '#nav' : '.site-header')
    const actions = rect(kind === 'ref' ? '.hero-ctas' : '.hero-actions')
    const marquee = rect('.marquee')
    const services = document.querySelector('.services-list')
    return {
      width: innerWidth, height: innerHeight, layoutWidth: doc.clientWidth, scrollWidth: doc.scrollWidth,
      overflow: doc.scrollWidth - doc.clientWidth,
      headlineWidth: Math.round(rect('h1').width),
      headlineOverflow: horizontal.some(rect => rect.left < -1 || rect.right > doc.clientWidth + 1),
      navHeight: header ? Math.round(header.height) : null,
      heroHeight: rect('.hero') ? Math.round(rect('.hero').height) : null,
      ctaBottom: actions ? Math.round(actions.bottom + scrollY) : null,
      marqueeBottom: marquee ? Math.round(marquee.bottom + scrollY) : null,
      serviceColumns: services ? getComputedStyle(services).gridTemplateColumns.split(' ').length : null,
      documentHeight: doc.scrollHeight,
    }
  }, kind)
}

async function screenshot(page, name, fullPage = false) {
  await page.screenshot({ path: path(name), type: 'jpeg', quality: 90, fullPage, animations: 'disabled', caret: 'hide' })
}

async function revealImages(page) {
  await page.evaluate(async () => {
    const images = Array.from(document.images)
    images.forEach(image => { image.loading = 'eager' })
    await Promise.all(images.map(image => image.decode().catch(() => {})))
  })
  const missing = await page.locator('img').evaluateAll(images => images.filter(image => !image.naturalWidth).map(image => image.getAttribute('src')))
  assert.deepEqual(missing, [], 'Every original image should render in the reference-media preview')
}

async function assertAxe(page, name) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  assert.deepEqual(result.violations.map(violation => ({
    id: violation.id, impact: violation.impact, nodes: violation.nodes.map(node => node.target),
  })), [], name)
}

async function focusIs(page, locator) {
  assert.equal(await locator.evaluate(element => element === document.activeElement), true)
}

async function assertWhatsApp(page, isHome) {
  const dock = page.getByRole('link', { name: 'Chat with Hyperdrive X Media on WhatsApp' })
  assert.equal(await dock.getAttribute('href'), whatsappUrl)
  assert.equal(await dock.getAttribute('target'), '_blank')
  assert.ok(await dock.getByText('WhatsApp', { exact: true }).isVisible())
  if (isHome) {
    const inline = page.locator('#enquire').getByRole('link', { name: 'WhatsApp', exact: true })
    assert.equal(await inline.getAttribute('href'), whatsappUrl)
    assert.equal(await inline.getAttribute('target'), '_blank')
  }
  const position = await dock.evaluate(element => {
    const { left, right, bottom } = element.getBoundingClientRect()
    const sections = Array.from(document.querySelectorAll('#root section, .site-header, .marquee, .site-footer'))
    const measure = () => sections.map(section => {
      const {x,y,width,height} = section.getBoundingClientRect()
      return [x,y,width,height]
    })
    const before = measure()
    element.style.display = 'none'
    const after = measure()
    element.style.removeProperty('display')
    return { right, bottom, position: getComputedStyle(element).position, before, after }
  })
  const viewport = page.viewportSize()
  assert.equal(position.position, 'fixed')
  assert.ok(position.right <= viewport.width - 8 && position.right >= viewport.width - 30)
  assert.ok(position.bottom <= viewport.height - 7 && position.bottom >= viewport.height - 24)
  assert.deepEqual(position.before, position.after, 'Removing the floating link leaves the layout unchanged')
}

async function assertHeroClearance(page) {
  const overlap = await page.evaluate(() => {
    const outline = document.querySelector('.blueprint-silhouette')
    const car = outline.getBoundingClientRect()
    const matrix = outline.getScreenCTM().inverse()
    const texts = Array.from(document.querySelectorAll('.hero .eyebrow,.hero h1,.hero-copy,.hero-actions a'))
    return texts.filter(element => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const range = document.createRange()
        range.selectNodeContents(walker.currentNode)
        for (const rect of range.getClientRects()) {
          if (rect.width <= 1) continue
          for (let y = Math.max(rect.top, car.top); y < Math.min(rect.bottom, car.bottom); y += 3) {
            for (let x = Math.max(rect.left, car.left); x < Math.min(rect.right, car.right); x += 3) {
              const point = new DOMPoint(x, y).matrixTransform(matrix)
              if (outline.isPointInFill(point) || outline.isPointInStroke(point)) return true
            }
          }
        }
      }
      return false
    }).map(element => element.textContent.trim())
  })
  assert.deepEqual(overlap, [], 'The vehicle sits clear of the hero text and actions')
}

async function sampleMobileMotion(page) {
  const client = await page.context().newCDPSession(page)
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  try {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await ready(page)
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.blueprint-trails')).animationPlayState === 'running')
    const result = await page.evaluate(() => new Promise(resolve => {
      const frames = []
      const rotor = document.querySelector('.blueprint-rotor')
      const initialAngle = getComputedStyle(rotor).transform
      let first
      let previous
      const frame = time => {
        first ??= time
        if (previous !== undefined) frames.push(time - previous)
        previous = time
        if (time - first < 950) return requestAnimationFrame(frame)
        frames.sort((a, b) => a - b)
        const percentile = value => Math.round(frames[Math.floor((frames.length - 1) * value)] * 10) / 10
        resolve({ cpuThrottle: 4, frames: frames.length, medianMs: percentile(.5), p95Ms: percentile(.95), maxMs: percentile(1),
          wheelsMoved: getComputedStyle(rotor).transform !== initialAngle })
      }
      requestAnimationFrame(frame)
    }))
    assert.equal(result.wheelsMoved, true, 'Wheel rotation advances in mobile emulation')
    return result
  } finally {
    await client.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    await client.detach()
    await page.emulateMedia({ reducedMotion: 'reduce' })
  }
}

async function doTouchSwipe(page, rail) {
  await rail.scrollIntoViewIfNeeded()
  const { x, y, width, height } = await rail.boundingBox()
  const client = await page.context().newCDPSession(page)
  const touch = (type, x, y) => client.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
  })
  const start = x + width * .78
  const center = Math.min((await page.viewportSize()).height - 38, y + height * .42)
  await touch('touchStart', start, center)
  for (let index = 1; index <= 10; index++) await touch('touchMove', start - width * .062 * index, center)
  await touch('touchEnd', 0, 0)
  await page.waitForFunction(() => document.querySelector('#work-rail').scrollLeft > 90)
  await client.detach()
}

try {
  for (const [width, height] of [...sizes, ...shortLaptopSizes]) {
    const mobile = width <= 430
    const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: 'reduce' })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(base.href, { waitUntil: 'domcontentloaded' })
    await ready(page)
    assert.equal(await page.locator('.hero-art img').count(), 0)
    assert.ok(await page.locator('.hero-blueprint').isVisible())
    const measurement = await sizeAndOverflow(page, 'local')
    measurements.push(measurement)
    assert.equal(measurement.overflow, 0, width + ' home overflow')
    assert.equal(measurement.headlineOverflow, false, width + ' headline overflow')
    assert.ok(measurement.ctaBottom < height, width + ' hero CTA visibility')
    if (width > 900) assert.ok(measurement.marqueeBottom <= height + 1, width + ' opening through marquee fits')
    await assertHeroClearance(page)
    assert.equal(measurement.serviceColumns, width > 950 ? 3 : width > 650 ? 2 : 1)
    assert.equal(await page.locator('.service-card').count(), 6)
    assert.equal(await page.locator('.founder').first().evaluate(element => getComputedStyle(element).aspectRatio), '4 / 5')
    await assertWhatsApp(page, true)
    assert.equal(await page.locator('.marquee button').count(), 0)
    assert.equal(await page.locator('.marquee-track').evaluate(element => getComputedStyle(element).animationName), 'none')
    assert.equal(await page.locator('.blueprint-rotor').first().evaluate(element => getComputedStyle(element).animationName), 'none')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await screenshot(page, 'home-' + width + 'x' + height + '.jpg')

    if (width === 1440 || width === 390) {
      await revealImages(page)
      await screenshot(page, 'home-full-' + width + '.jpg', true)
      await assertAxe(page, 'home ' + width)
      for (const [section, title] of [['#services', 'services'], ['#founders', 'founders'], ['#enquire', 'closing']]) {
        await page.locator(section + ' .shell').screenshot({
          path: path(title + '-' + width + '.jpg'), quality: 90, animations: 'disabled',
          style: '.site-header, .whatsapp-float { visibility: hidden; }',
        })
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    }

    if (width === 1440) {
      const ticker = page.getByRole('region', { name: 'Agency disciplines' })
      await ticker.press('Space')
      assert.equal(await page.locator('.marquee-track').evaluate(element => getComputedStyle(element).animationPlayState), 'paused')
      await ticker.press('Space')
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.marquee-track')).animationPlayState === 'running')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.getByRole('link', { name: 'Skip to content' }).focus()
      await page.keyboard.press('Enter')
      await focusIs(page, page.locator('main'))
      await page.getByRole('link', { name: 'See our work' }).click()
      assert.equal(new URL(page.url()).hash, '#feed')
      const rail = page.getByRole('region', { name: 'Instagram portfolio' })
      const next = page.getByRole('button', { name: 'Next work' })
      const previous = page.getByRole('button', { name: 'Previous work' })
      assert.ok(await previous.isDisabled())
      await next.click()
      await page.waitForFunction(() => document.querySelector('#work-rail').scrollLeft > 50)
      await previous.click()
      await page.waitForFunction(() => document.querySelector('#work-rail').scrollLeft === 0)
      await rail.focus()
      await page.keyboard.press('ArrowRight')
      await page.waitForFunction(() => document.querySelector('#work-rail').scrollLeft > 50)
      await page.keyboard.press('End')
      await page.waitForFunction(() => document.querySelector('#work-rail').scrollWidth - document.querySelector('#work-rail').clientWidth - document.querySelector('#work-rail').scrollLeft < 2)
      assert.ok(await next.isDisabled())
      await page.keyboard.press('Home')
      await page.waitForFunction(() => document.querySelector('#work-rail').scrollLeft === 0)
      assert.match(await rail.getByRole('link', { name: /SUV showcase/ }).getAttribute('href'), /instagram\.com\/reel/)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.locator('.service-card').first().hover()
      await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.service-index'), '::after').opacity) > .7)
      await page.emulateMedia({ reducedMotion: 'reduce' })
    }
    if (width === 390) {
      mobileMotion = await sampleMobileMotion(page)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const menu = page.getByRole('button', { name: 'Open menu' })
      await menu.focus()
      await page.keyboard.press('Enter')
      await page.keyboard.press('Tab')
      await focusIs(page, page.getByRole('link', { name: 'Services', exact: true }))
      await page.keyboard.press('Escape')
      await focusIs(page, menu)
      await menu.click()
      await page.getByRole('link', { name: 'Our feed' }).click()
      assert.equal(new URL(page.url()).hash, '#feed')
      assert.equal(await menu.getAttribute('aria-expanded'), 'false')
      await doTouchSwipe(page, page.getByRole('region', { name: 'Instagram portfolio' }))
    }

    const desktopForm = width === 1440
    const mobileForm = width === 390
    if (desktopForm || mobileForm) {
      await page.locator('.site-header').getByRole('link', { name: 'Enquire now' }).click()
      await ready(page)
      await page.getByText('Demo mode.', { exact: false }).waitFor()
      assert.equal((await sizeAndOverflow(page, 'local')).overflow, 0)
      await assertWhatsApp(page, false)
      await assertAxe(page, 'form step one ' + width)
      await screenshot(page, 'enquiry-full-' + width + '.jpg', true)
      await page.getByRole('link', { name: 'Start your enquiry' }).click()
      assert.equal(new URL(page.url()).hash, '#project-enquiry')
      await focusIs(page, page.getByRole('heading', { name: 'Project enquiry' }))
      await page.getByRole('button', { name: 'Next' }).click()
      await page.getByText('Enter your name', { exact: false }).waitFor()
      await focusIs(page, page.getByLabel('Your name *'))
      await page.getByLabel('Your name *').fill('Demo Visitor')
      await page.getByLabel('Business / brand name *').fill('Example Studio')
      await page.getByLabel('WhatsApp number *').fill('+1 202 555 0149')
      await page.getByLabel('Email address *').fill('invalid-email')
      await page.getByLabel('Instagram profile link').fill('https://instagram.com/example')
      await page.getByLabel('What industry are you in? *').selectOption('Business / Startup')
      await page.getByRole('button', { name: 'Next' }).click()
      await page.getByText('Enter a valid email address.').waitFor()
      await page.getByLabel('Email address *').fill('demo@example.invalid')
      await page.getByRole('button', { name: 'Next' }).click()
      await page.getByRole('heading', { name: /What do you need/ }).waitFor()
      await assertWhatsApp(page, false)
      await page.getByRole('button', { name: 'Back' }).click()
      assert.equal(await page.getByLabel('Your name *').inputValue(), 'Demo Visitor')
      await page.getByRole('button', { name: 'Next' }).click()
      await page.getByRole('button', { name: 'Next' }).click()
      await page.getByText('Choose at least one service from the list.').waitFor()
      await page.getByRole('checkbox', { name: 'Personal branding' }).check()
      await page.getByRole('checkbox', { name: 'Storytelling & strategy' }).check()
      await page.getByLabel('What’s your biggest challenge right now? *').fill('Verify this local sample enquiry.')
      await page.getByLabel('Ideal reels per month').selectOption('4–8 reels')
      await page.getByLabel('Monthly marketing budget').selectOption('Open to recommendation')
      if (desktopForm) await assertAxe(page, 'form step two')
      if (mobileForm) await screenshot(page, 'enquiry-step-2-390x844.jpg')
      await page.getByRole('button', { name: 'Next' }).click()
      await page.getByRole('radio', { name: 'Just exploring' }).check()
      await assertWhatsApp(page, false)
      await page.getByLabel('Anything else we should know? (Optional)').fill('Synthetic test data.')
      await page.getByRole('button', { name: 'Send my enquiry' }).click()
      await page.getByText('Agree to be contacted about this enquiry.').waitFor()
      await page.getByRole('checkbox', { name: /I agree/ }).check()

      const submissionIds = []
      let releaseResponse
      const blocked = new Promise(resolve => { releaseResponse = resolve })
      await page.route('**/api/enquiry', async route => {
        if (route.request().method() !== 'POST') return route.continue()
        submissionIds.push((await route.request().allHeaders())['idempotency-key'])
        if (submissionIds.length === 1) {
          await blocked
          return route.fulfill({ status: 503, json: { message: 'Temporary demo failure. Please try again.', code: 'temporary' } })
        }
        return route.continue()
      })
      await page.getByRole('button', { name: 'Send my enquiry' }).click()
      const sending = page.getByRole('button', { name: 'Sending…' })
      await sending.waitFor()
      assert.ok(await sending.isDisabled())
      await page.locator('form').evaluate(form => form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })))
      releaseResponse()
      await page.getByRole('alert').waitFor()
      assert.equal(submissionIds.length, 1)
      await page.getByRole('button', { name: 'Send my enquiry' }).click()
      await page.getByRole('heading', { name: 'You’ve completed the demo.' }).waitFor()
      assert.equal(submissionIds.length, 2)
      assert.equal(submissionIds[0], submissionIds[1])
      assert.equal(await page.getByRole('link', { name: 'Continue on WhatsApp' }).count(), 0)
      await focusIs(page, page.getByRole('heading', { name: 'You’ve completed the demo.' }))
      if (mobileForm) await screenshot(page, 'enquiry-success-390x844.jpg')
      await page.getByRole('link', { name: 'Back to home' }).click()
      await page.getByRole('heading', { name: 'We make brands impossible to ignore.' }).waitFor()
    } else {
      await page.goto(new URL('/enquire/', base).href, { waitUntil: 'domcontentloaded' })
      await ready(page)
      await page.getByText('Demo mode.', { exact: false }).waitFor()
      assert.equal((await sizeAndOverflow(page, 'local')).overflow, 0)
      await assertWhatsApp(page, false)
    }
    assert.deepEqual(errors, [], 'No application JavaScript errors')
    await context.close()
    console.log('Local layout verified:', width + '×' + height)
  }

  // Reference review uses only GET/HEAD on the original site.
  for (const [width, height] of sizes) {
    const mobile = width <= 430
    const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: 'reduce' })
    await context.route('**/*', route => ['GET', 'HEAD'].includes(route.request().method()) ? route.continue() : route.abort())
    const page = await context.newPage()
    await page.goto(source, { waitUntil: 'domcontentloaded' })
    await ready(page)
    originals.push(await sizeAndOverflow(page, 'ref'))
    if (width === 1440 || width === 1366 || width === 390) await screenshot(page, 'reference-' + width + 'x' + height + '.jpg')
    await context.close()
  }
  await writeFile(new URL('./measurements.json', import.meta.url), JSON.stringify({ browser: browser.version(), implementation: measurements, reference: originals, mobileMotion }, null, 2) + '\n')
  console.log('Passed layout, browser interactions, demo form, touch and axe checks.')
} finally {
  await browser.close()
}
