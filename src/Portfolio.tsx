import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { INSTAGRAM, media, posts } from './content'
import { SectionHeader } from './SiteChrome'

const formatDate = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
const clampIndex = (index: number) => Math.min(posts.length - 1, Math.max(0, index))

export function Portfolio() {
  const rail = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [lastVisible, setLastVisible] = useState(0)
  const [atEnd, setAtEnd] = useState(false)
  const target = useRef<number | null>(null)

  function scrollTo(index: number) {
    const viewport = rail.current
    const slide = viewport?.children.item(clampIndex(index)) as HTMLElement | null
    if (!viewport || !slide) return
    const left = Math.min(slide.offsetLeft, viewport.scrollWidth - viewport.clientWidth)
    if (Math.abs(viewport.scrollLeft - left) < 2) return
    target.current = clampIndex(index)
    viewport.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  useEffect(() => {
    const viewport = rail.current
    if (!viewport) return
    let slides: { left: number; right: number }[] = []
    let width = 0
    let endPosition = 0
    let frame = 0

    const scheduleUpdate = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const position = viewport.scrollLeft
        const closest = slides.reduce((best, slide, index) =>
          Math.abs(slide.left - position) < Math.abs(slides[best].left - position) ? index : best, 0)
        const lastComplete = slides.findLastIndex(slide => slide.right <= position + width + 2)
        setAtEnd(endPosition - position < 3)
        setActive(closest)
        setLastVisible(Math.max(closest, lastComplete))
      })
    }

    const measure = () => {
      width = viewport.clientWidth
      endPosition = viewport.scrollWidth - width
      slides = Array.from(viewport.children, element => {
        const slide = element as HTMLElement
        return { left: slide.offsetLeft, right: slide.offsetLeft + slide.offsetWidth }
      })
      scheduleUpdate()
    }

    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    measure()
    const endScroll = () => { target.current = null }
    viewport.addEventListener('scroll', scheduleUpdate, { passive: true })
    viewport.addEventListener('scrollend', endScroll)
    viewport.addEventListener('pointerdown', endScroll, { passive: true })
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      viewport.removeEventListener('scroll', scheduleUpdate)
      viewport.removeEventListener('scrollend', endScroll)
      viewport.removeEventListener('pointerdown', endScroll)
    }
  }, [])

  const move = (step: number) => {
    if (step < 0 && atEnd && rail.current) {
      const viewport = rail.current
      const previous = (Array.from(viewport.children) as HTMLElement[]).findLastIndex(slide => slide.offsetLeft < viewport.scrollLeft - 4)
      return scrollTo(previous)
    }
    scrollTo((target.current ?? active) + step)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    if (event.key === 'ArrowRight') move(1)
    if (event.key === 'ArrowLeft') move(-1)
    if (event.key === 'Home') scrollTo(0)
    if (event.key === 'End') scrollTo(posts.length - 1)
  }

  return (
    <section className="section portfolio" id="feed" aria-labelledby="feed-title" tabIndex={-1}>
      <div className="shell">
        <SectionHeader id="feed-title" eyebrow="Fresh from the feed" intro={<>Reels and posts from <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">@hyperdrivexmedia</a>. Swipe through, tap to watch.</>}>
          Latest <span className="outline">drops.</span>
        </SectionHeader>
        <div className="carousel-tools">
          <span className="carousel-count" aria-live="polite" aria-atomic="true">
            {String(active + 1).padStart(2, '0')}{lastVisible > active && '–' + String(lastVisible + 1).padStart(2, '0')} <span>/</span> {String(posts.length).padStart(2, '0')}
          </span>
          <div className="carousel-buttons">
            <button type="button" aria-label="Previous work" aria-controls="work-rail" disabled={active === 0} onClick={() => move(-1)}><span aria-hidden="true">‹</span></button>
            <button type="button" aria-label="Next work" aria-controls="work-rail" disabled={atEnd} onClick={() => move(1)}><span aria-hidden="true">›</span></button>
          </div>
        </div>
        <div id="work-rail" className="work-rail" role="region" aria-roledescription="carousel" aria-label="Instagram portfolio" tabIndex={0} ref={rail} onKeyDown={onKeyDown}>
          {posts.map(post => (
            <a key={post.code} className="work-item" href={'https://www.instagram.com/' + (post.type === 'reel' ? 'reel' : 'p') + '/' + post.code + '/'} target="_blank" rel="noopener noreferrer">
              <div className={'work-media' + (post.width > post.height ? ' landscape' : '')}>
                {media('ig/' + post.code + '.jpg') && <img src={media('ig/' + post.code + '.jpg')} width={post.width} height={post.height} alt="" loading="lazy" decoding="async" />}
                {post.type === 'reel' && <span className="play-icon" aria-hidden="true" />}
              </div>
              <div className="work-caption"><p className="work-meta">{post.type} <span>·</span> <time dateTime={post.date}>{formatDate.format(new Date(post.date))}</time></p><h3>{post.title}</h3></div>
              <span className="sr-only">Open on Instagram in a new tab</span>
            </a>
          ))}
        </div>
        <div className="feed-footer"><p>New work drops every week.</p><a className="text-link" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Follow @hyperdrivexmedia</a></div>
      </div>
    </section>
  )
}
