import { useEffect, useRef, useState, type ReactNode } from 'react'
import { EMAIL, INSTAGRAM, WHATSAPP } from './content'

const links = [['Services', 'services'], ['Our feed', 'feed'], ['Founders', 'founders'], ['Process', 'process']]

export function Logo({ home = '/' }: { home?: string }) {
  return (
    <a className="logo" href={home}>
      <img src="/hxm-mark.svg" width="40" height="40" alt="" />
      <span><strong>HYPERDRIVE</strong>{' '}<small>X MEDIA</small><span className="sr-only"> home</span></span>
    </a>
  )
}

export function SiteHeader({ enquiry = false }: { enquiry?: boolean }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOnOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    document.addEventListener('pointerdown', closeOnOutside)
    document.addEventListener('keydown', closeOnEscape)
    const desktop = matchMedia('(min-width: 861px)')
    const closeOnResize = () => { if (desktop.matches) setOpen(false) }
    desktop.addEventListener('change', closeOnResize)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside)
      document.removeEventListener('keydown', closeOnEscape)
      desktop.removeEventListener('change', closeOnResize)
    }
  }, [open])

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header" ref={header}>
        <div className="shell nav-inner">
          <Logo home={enquiry ? '/' : '#top'} />
          <div className="nav-actions">
            {enquiry
              ? <a className="nav-social" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">@hyperdrivexmedia</a>
              : <a className="button compact" href="/enquire/">Enquire now</a>}
            <button className="menu-toggle" ref={toggle} type="button" aria-controls="mobile-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
              <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span><span aria-hidden="true" /><span aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Main navigation" id="mobile-navigation" className={open ? 'nav-links open' : 'nav-links'}>
            <ul>{links.map(([label, target]) => <li key={target}><a href={(enquiry ? '/' : '') + '#' + target} onClick={() => setOpen(false)}>{label}</a></li>)}</ul>
          </nav>
        </div>
      </header>
    </>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow">{children}</p>
}

export function SectionHeader({ id, eyebrow, children, intro }: { id: string; eyebrow: string; children: ReactNode; intro?: ReactNode }) {
  return <div className="section-head" data-reveal><div><Eyebrow>{eyebrow}</Eyebrow><h2 id={id}>{children}</h2></div>{intro && <p className="section-intro">{intro}</p>}</div>
}

export function WhatsAppLink({ floating = false }: { floating?: boolean }) {
  return (
    <a className={floating ? 'button compact whatsapp-float' : 'button ghost whatsapp-action'} href={WHATSAPP} target="_blank" rel="noopener noreferrer"
      aria-label={floating ? 'Chat with Hyperdrive X Media on WhatsApp' : undefined}>
      <img className="whatsapp-icon" src="/whatsapp.svg" width="17" height="17" alt="" />
      <span>WhatsApp</span>
    </a>
  )
}

export function SiteFooter({ enquiry = false }: { enquiry?: boolean }) {
  return (
    <footer className="site-footer">
      <div className="shell">
        {!enquiry && <div className="footer-mark" aria-hidden="true">HXM✕</div>}
        <div className="footer-row">
          <p>{enquiry ? '© 2026 Hyperdrive X Media. Built to create impact.' : '© 2026 Hyperdrive X Media. We build brands through strategy & storytelling.'}</p>
          <ul>
            <li><a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a href={'mailto:' + EMAIL}>Email</a></li>
            <li><a href={WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
