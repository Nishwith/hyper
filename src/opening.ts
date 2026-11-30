const NS = 'http://www.w3.org/2000/svg'
const logoLines = [
  [[67,53,112,8],[68,56,116,22],[64,52,98,4]],
  [[67,67,112,112],[68,64,116,98],[64,68,98,116]],
  [[53,67,8,112],[52,64,4,98],[56,68,22,116]],
  [[53,53,8,8],[52,56,4,22],[56,52,22,4]],
]
const steps = 32
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (t: number) => Math.max(0, Math.min(1, t))
const smooth = (t: number) => { const x = clamp(t); return x * x * (3 - 2 * x) }

export function playOpening() {
  const html = document.documentElement
  if (html.dataset.hxmIntro !== 'brand') return
  const root = document.getElementById('root')
  const outline = document.querySelector<SVGPathElement>('.blueprint-silhouette')
  if (!root || !outline) {
    delete html.dataset.hxmIntro
    return
  }

  const svg = document.createElementNS(NS, 'svg')
  svg.classList.add('opening-mask')
  svg.setAttribute('data-opening-mask', '')
  svg.setAttribute('aria-hidden', 'true')
  const defs = document.createElementNS(NS, 'defs')
  defs.innerHTML = '<linearGradient id="opening-ink"><stop stop-color="#2e6bff"/><stop offset=".53" stop-color="#9aaaff"/><stop offset="1" stop-color="#8b5cff"/></linearGradient><radialGradient id="opening-glow"><stop stop-color="#6759ff" stop-opacity=".21"/><stop offset="1" stop-color="#6759ff" stop-opacity="0"/></radialGradient>'
  svg.append(defs)
  const glow = document.createElementNS(NS, 'circle')
  glow.setAttribute('fill', 'url(#opening-glow)')
  glow.setAttribute('r', '52')
  svg.append(glow)
  const guides = document.createElementNS(NS, 'path')
  guides.setAttribute('stroke', 'url(#opening-ink)')
  guides.setAttribute('stroke-width', '.8')
  guides.setAttribute('stroke-dasharray', '3 6')
  svg.append(guides)
  const paths = logoLines.map(arm => arm.map(() => {
    const path = document.createElementNS(NS, 'path')
    path.setAttribute('stroke', 'url(#opening-ink)')
    path.setAttribute('pathLength', '1')
    svg.append(path)
    return path
  }))
  const center = document.createElementNS(NS, 'circle')
  center.setAttribute('fill', '#f3f5ff')
  svg.append(center)
  document.body.append(svg)
  root.inert = true
  outline.closest('.hero-art')?.setAttribute('data-opening-handoff', '')

  const contourLength = outline.getTotalLength()
  const contour = logoLines.map((_, arm) =>
    Array.from({ length: steps + 1 }, (_, point) =>
      outline.getPointAtLength(contourLength * (arm + point / steps) / 4)))
  // Use the existing wheel geometry so the trace lands on the real illustration.
  const wheels = [...document.querySelectorAll<SVGGElement>('.blueprint-wheel')].map(wheel => {
    const ring = document.createElementNS(NS, 'circle')
    ring.setAttribute('stroke', 'url(#opening-ink)')
    ring.setAttribute('pathLength', '1')
    svg.append(ring)
    return { wheel, ring }
  })

  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const start = performance.now()
  let frame = 0
  function finish() {
    clearTimeout(deadline)
    cancelAnimationFrame(frame)
    svg.remove()
    root!.inert = false
    delete html.dataset.hxmIntro
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('pagehide', finish)
    preference.removeEventListener('change', onPreference)
  }
  const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') finish() }
  const onPreference = () => { if (preference.matches) finish() }
  const deadline = window.setTimeout(finish, 2450)
  window.addEventListener('keydown', onKey)
  window.addEventListener('pagehide', finish)
  preference.addEventListener('change', onPreference)

  function draw(now: number) {
    const elapsed = now - start
    const matrix = outline!.getScreenCTM()
    if (!svg.isConnected || !html.dataset.hxmIntro || elapsed >= 2100 || !matrix) return finish()
    if (elapsed >= 1400 && html.dataset.hxmIntro !== 'reveal') {
      html.dataset.hxmIntro = 'reveal'
      root!.inert = false
    }
    const transit = smooth((elapsed - 600) / 800)
    const reveal = smooth((elapsed - 1400) / 660)
    const logoScale = Math.min(innerWidth, innerHeight) < 600 ? .55 : .69
    const cx = svg.clientWidth / 2
    const cy = svg.clientHeight / 2
    const join = new DOMPoint(535, 249).matrixTransform(matrix)
    glow.setAttribute('cx', String(mix(cx, join.x, transit)))
    glow.setAttribute('cy', String(mix(cy, join.y, transit)))
    glow.setAttribute('opacity', String(smooth(elapsed / 410) * (1 - transit)))
    const left = new DOMPoint(36, 424).matrixTransform(matrix)
    const right = new DOMPoint(970, 424).matrixTransform(matrix)
    const top = new DOMPoint(246, 170).matrixTransform(matrix)
    guides.setAttribute('d', `M${left.x},${left.y}H${mix(left.x, right.x, transit)} M${top.x},${top.y}V${mix(top.y,left.y,transit)}`)
    guides.setAttribute('opacity', String(transit * .47))
    center.setAttribute('cx', String(mix(cx, join.x, transit)))
    center.setAttribute('cy', String(mix(cy, join.y, transit)))
    center.setAttribute('r', String(3.5 * logoScale * smooth((elapsed - 175) / 280)))
    center.setAttribute('opacity', String(1 - transit))
    svg.style.opacity = String(1 - reveal)
    paths.forEach((arm, a) => arm.forEach((path, l) => {
      const [x1,y1,x2,y2] = logoLines[a][l]
      const stroke = smooth((elapsed - a * 38 - l * 33) / 385)
      const trail = l ? Math.sin(transit * Math.PI) * (l === 1 ? 12 : -9) : 0
      const points = contour[a].map((point, i) => {
        const p = i / steps
        const toX = matrix.a * point.x + matrix.c * point.y + matrix.e
        const toY = matrix.b * point.x + matrix.d * point.y + matrix.f
        const sx = cx + (mix(x1,x2,p * stroke) - 60) * logoScale
        const sy = cy + (mix(y1,y2,p * stroke) - 60) * logoScale
        const t = smooth(transit * (1.45 - .45 * p))
        const x = mix(sx, toX, t)
        const y = mix(sy, toY + trail * Math.sin(p * Math.PI), t)
        return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`
      })
      path.setAttribute('d', points.join(''))
      path.setAttribute('stroke-width', String(mix((l ? 2.5 : 7) * logoScale, l ? .7 : 1.65, transit)))
      path.setAttribute('opacity', String(stroke * (l ? 1 - transit * .88 : 1)))
    }))
    for (const { wheel, ring } of wheels) {
      const transform = wheel.getScreenCTM()
      if (!transform) continue
      const progress = smooth((elapsed - 1040) / 355)
      ring.setAttribute('cx', String(transform.e))
      ring.setAttribute('cy', String(transform.f))
      ring.setAttribute('r', String(63 * Math.hypot(transform.a, transform.b)))
      ring.setAttribute('stroke-width', '1.2')
      ring.setAttribute('stroke-dasharray', `${progress} 1`)
      ring.setAttribute('opacity', String(progress))
    }
    frame = requestAnimationFrame(draw)
  }
  svg.setAttribute('data-opening-ready', '')
  frame = requestAnimationFrame(draw)
  return finish
}
