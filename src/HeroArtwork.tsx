import { useEffect, useRef, useState } from 'react'
import { Edit, Post, Reach, Script, Shoot, Shot, stages } from './JourneyStages'
import './journey.css'

type Frame = readonly number[]
const scenes = [Script, Shoot, Edit, Post, Reach]
const easing = (t: number) => t * t * (3 - 2 * t)
const transition = 680

function corners([x, y, w, h, r]: Frame): Frame {
  return [x + r, y, x + w - r, y, x + w, y + r, x + w, y + h - r,
    x + w - r, y + h, x + r, y + h, x, y + h - r, x, y + r]
}

function outline([a, b, c, d, e, f, g, h, i, j, k, l, m, n, o, p]: Frame) {
  return `M${a} ${b}L${c} ${d}Q${e} ${d} ${e} ${f}L${g} ${h}Q${g} ${j} ${i} ${j}L${k} ${l}Q${m} ${l} ${m} ${n}L${o} ${p}Q${o} ${b} ${a} ${b}Z`
}

const frames = stages.map(stage => corners(stage.frame))
const windows = stages.map(stage => corners(stage.media))
const pictureOpacity = [.56, 1, 1, 1, 0]
const brandCross = [312, 138, 444, 266, 451, 260, 317, 132, 305, 260, 312, 266, 450, 138, 443, 132]
const blend = (from: Frame, to: Frame, t: number) => from.map((value, index) => value + (to[index] - value) * t)

export function HeroArtwork() {
  const art = useRef<HTMLDivElement>(null)
  const frame = useRef<SVGPathElement>(null)
  const media = useRef<SVGPathElement>(null)
  const mark = useRef<SVGPathElement>(null)
  const picture = useRef<SVGSVGElement>(null)
  const select = useRef<(index: number) => void>(() => {})
  const [stage, setStage] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const element = art.current!
    const svgFrame = frame.current!
    const svgMedia = media.current!
    const svgMark = mark.current!
    const shot = picture.current!
    const layers = [...element.querySelectorAll<SVGGElement>('[data-journey-scene]')]
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const html = document.documentElement
    let visible = !('IntersectionObserver' in window)
    let current = 0
    let previous = 0
    let position = frames[0]
    let windowPosition = windows[0]
    let from = position
    let fromWindow = windowPosition
    let cross = false
    let running = false
    let elapsed = 0
    let last = 0
    let raf = 0
    let timer = 0
    let outgoingOpacity = 1
    let shotOpacity = pictureOpacity[0]
    let fromShotOpacity = shotOpacity

    function draw(progress: number) {
      const t = easing(progress)
      if (cross) {
        const half = t < .5
        position = half ? blend(from, brandCross, t * 2) : blend(brandCross, frames[current], t * 2 - 1)
      } else {
        position = blend(from, frames[current], t)
      }
      windowPosition = blend(fromWindow, windows[current], t)
      svgFrame.setAttribute('d', outline(position))
      svgFrame.style.fillOpacity = String(cross ? Math.abs(1 - 2 * t) : 1)
      svgMedia.setAttribute('d', outline(windowPosition))
      svgMedia.style.opacity = String(cross ? Math.abs(1 - 2 * t) : 1)
      svgMark.style.opacity = String(cross ? Math.max(0, 1 - Math.abs(1 - 2 * t) * 3.2) : 0)
      const left = windowPosition[12]
      const top = windowPosition[1]
      shotOpacity = fromShotOpacity + (pictureOpacity[current] - fromShotOpacity) * t
      shot.setAttribute('x', String(left + 2))
      shot.setAttribute('y', String(top + 2))
      shot.setAttribute('width', String(windowPosition[4] - left - 4))
      shot.setAttribute('height', String(windowPosition[9] - top - 4))
      shot.style.opacity = String(cross ? shotOpacity * Math.max(0, 2 * t - 1) : shotOpacity)
      layers[current].style.opacity = String(easing(Math.max(0, (progress - .23) / .77)))
      if (previous !== current) layers[previous].style.opacity = String(outgoingOpacity * (1 - easing(Math.min(1, progress / .75))))
    }

    function go(index: number, animate: boolean) {
      previous = current
      current = index
      outgoingOpacity = Number(layers[previous].style.opacity)
      from = position
      fromWindow = windowPosition
      fromShotOpacity = shotOpacity
      cross = previous === stages.length - 1 && index === 0
      elapsed = 0
      setStage(current)
      layers.forEach((layer, i) => {
        const on = i === current || (animate && i === previous)
        layer.toggleAttribute('data-visible', on)
        layer.toggleAttribute('data-journey-still', i === current && !animate)
        if (!on) layer.style.opacity = '0'
      })
      draw(animate ? 0 : 1)
      if (!animate) previous = current
    }

    function clear() {
      clearTimeout(timer)
      cancelAnimationFrame(raf)
    }

    function tick() {
      if (!running) return
      const now = performance.now()
      elapsed += now - last
      last = now
      if (elapsed >= stages[current].duration) go((current + 1) % stages.length, true)
      if (previous !== current && elapsed < transition) {
        draw(elapsed / transition)
        raf = requestAnimationFrame(tick)
      } else {
        if (layers[previous].hasAttribute('data-visible') && previous !== current) {
          draw(1)
          layers[previous].removeAttribute('data-visible')
        }
        timer = window.setTimeout(tick, Math.max(0, stages[current].duration - elapsed))
      }
    }

    function sync() {
      setReduced(preference.matches)
      if (preference.matches && previous !== current && elapsed < transition) go(current, false)
      const next = visible && !document.hidden && !preference.matches &&
        !element.hasAttribute('data-user-paused') && !html.dataset.hxmIntro
      if (next === running) return
      clear()
      element.toggleAttribute('data-journey-running', next)
      if (!next) elapsed = Math.min(stages[current].duration, elapsed + performance.now() - last)
      running = next
      if (running) {
        last = performance.now()
        tick()
      }
    }

    select.current = index => {
      if (index === current) return
      clear()
      go(index, running)
      last = performance.now()
      tick()
    }

    const intersection = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    }, { threshold: .01 }) : null
    intersection?.observe(element)
    const attributes = new MutationObserver(sync)
    attributes.observe(html, { attributes: true, attributeFilter: ['data-hxm-intro'] })
    attributes.observe(element, { attributes: true, attributeFilter: ['data-user-paused'] })
    document.addEventListener('visibilitychange', sync)
    preference.addEventListener('change', sync)
    sync()

    return () => {
      clear()
      intersection?.disconnect()
      attributes.disconnect()
      document.removeEventListener('visibilitychange', sync)
      preference.removeEventListener('change', sync)
    }
  }, [])

  return <div className="hero-art" ref={art} role="region" aria-label="Content creation journey" data-user-paused={paused ? '' : undefined}>
    <svg className="journey-svg" data-journey-index={stage} viewBox="56 26 648 350" aria-hidden="true">
      <defs>
        <pattern id="journey-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#6c73ab" strokeOpacity=".36" strokeWidth=".65" />
        </pattern>
        <radialGradient id="journey-grid-glow">
          <stop stopColor="white" stopOpacity=".84" /><stop offset=".75" stopColor="white" stopOpacity=".18" /><stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="journey-grid-mask"><ellipse cx="380" cy="201" rx="323" ry="178" fill="url(#journey-grid-glow)" /></mask>
        <linearGradient id="journey-metal" x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#78adff" /><stop offset=".53" stopColor="#a0a4fa" /><stop offset="1" stopColor="#ac7dff" />
        </linearGradient>
        <linearGradient id="journey-surface" x2="0" y2="1">
          <stop stopColor="#161e3f" /><stop offset="1" stopColor="#0c122c" />
        </linearGradient>
        <linearGradient id="journey-shot" x2="0" y2="1">
          <stop stopColor="#373979" /><stop offset=".63" stopColor="#8575b5" /><stop offset="1" stopColor="#252751" />
        </linearGradient>
        <linearGradient id="journey-chart" x2="0" y2="1">
          <stop stopColor="#7872ff" stopOpacity=".37" /><stop offset="1" stopColor="#7872ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="journey-caption" x2="0" y2="1">
          <stop stopColor="#0b1030" stopOpacity="0" /><stop offset="1" stopColor="#0b1030" />
        </linearGradient>
        <radialGradient id="journey-sun">
          <stop stopColor="#d3c4f5" /><stop offset="1" stopColor="#9d86d1" />
        </radialGradient>
        <radialGradient id="journey-lens" cx=".38" cy=".34">
          <stop stopColor="#47599b" /><stop offset="1" stopColor="#0b102a" />
        </radialGradient>
      </defs>
      <path d="M56 26H704V376H56Z" fill="url(#journey-grid)" mask="url(#journey-grid-mask)" className="journey-decoration" />
      <path d="M79 95V51h38m526 0h38v44m0 209v45h-38m-526 0H79v-45" className="journey-rule journey-decoration" />
      <path d="M98 196h13m-6.5-6.5v13M649 196h13m-6.5-6.5v13" className="journey-accent journey-decoration" />
      <path ref={frame} className="journey-frame" data-opening-contour d={outline(frames[0])} fill="url(#journey-surface)" stroke="url(#journey-metal)" strokeWidth="1.55" />
      <Shot elementRef={picture} box={[525, 109, 108, 65]} />
      {scenes.map((Scene, index) => (
        <g data-journey-scene={index} data-visible={index === 0 ? '' : undefined} key={stages[index].name} style={{ opacity: index === 0 ? 1 : 0 }}>
          <Scene />
        </g>
      ))}
      <path ref={media} className="journey-window" d={outline(windows[0])} fill="none" stroke="url(#journey-metal)" strokeOpacity=".76" />
      <path ref={mark} className="journey-brand" d="m319 140 122 122m0-122-122 122m17-116 97 97m-96 8 94-94" strokeWidth="2.5" />
    </svg>
    <div className="journey-caption">
      <h2><span aria-hidden="true">0{stage + 1} / </span>{stages[stage].name}</h2>
      <p>{stages[stage].copy}</p>
    </div>
    <div className="journey-controls" role="group" aria-label="Content creation stages">
      {stages.map(({ name }, index) =>
        <button key={name} type="button" className="journey-step" aria-pressed={stage === index}
          onClick={() => select.current(index)}>{name}</button>
      )}
      <button className="journey-pause" type="button" aria-label={paused ? 'Play journey animation' : 'Pause journey animation'}
        hidden={reduced} onClick={() => setPaused(value => !value)}>
        <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
          <path d={paused ? 'M6 3.5 12 8l-6 4.5z' : 'M6 4v8m4-8v8'} fill={paused ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.35" />
        </svg>
      </button>
    </div>
  </div>
}
