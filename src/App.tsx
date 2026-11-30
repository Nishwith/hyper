import { useEffect, useLayoutEffect, useState } from 'react'
import { playOpening } from './opening'
import { brands, EMAIL, founders, INSTAGRAM, media, ORIGINAL, PHONE, PHONE_LINK, processSteps, services, stats } from './content'
import { Portfolio } from './Portfolio'
import { Eyebrow, SectionHeader, SiteFooter, SiteHeader, WhatsAppLink } from './SiteChrome'
import { EnquiryPage } from './EnquiryPage'
import { HeroArtwork } from './HeroArtwork'

const topics = ['Brand Strategy', 'Creative Campaigns', 'Personal Branding', 'Storytelling', 'Social Media', 'Growth']

function Marquee() {
  const [paused, setPaused] = useState(false)
  return (
    <div className={paused ? 'marquee paused' : 'marquee'} data-motion-loop>
      <span className="sr-only" id="marquee-instructions">Press Space to pause or resume the ticker.</span>
      <div className="marquee-window" role="region" aria-label="Agency disciplines" aria-describedby="marquee-instructions" tabIndex={0}
        onKeyDown={event => {
          if (event.key !== ' ' || event.repeat || matchMedia('(prefers-reduced-motion: reduce)').matches) return
          event.preventDefault()
          setPaused(value => !value)
        }}>
        <span className="sr-only">{topics.join(', ')}</span>
        <div className="marquee-track" aria-hidden="true">
          {[0, 1].map(copy => (
            <div key={copy} className="marquee-group">
              {topics.map((topic, index) => <span className={index % 2 ? 'outline' : ''} key={topic}>{topic}<i>×</i></span>)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Home() {
  useLayoutEffect(playOpening, [])
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const reveals = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('arrived')
      reveals.unobserve(entry.target)
    }), { threshold: 0.08 })
    const loops = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.toggleAttribute('data-motion-active', entry.isIntersecting)
    }))
    document.querySelectorAll('[data-reveal]').forEach(element => reveals.observe(element))
    document.querySelectorAll('[data-motion-loop]').forEach(element => loops.observe(element))
    return () => {
      reveals.disconnect()
      loops.disconnect()
    }
  }, [])

  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <section id="top" className="hero" aria-labelledby="hero-title" tabIndex={-1}>
          <HeroArtwork />
          <div className="shell hero-inner">
            <Eyebrow>Creative marketing agency &amp; personal branding</Eyebrow>
            <h1 id="hero-title"><span>We make brands</span>{' '}<span className="outline">impossible</span>{' '}<span>to <em className="gradient">ignore.</em></span></h1>
            <p className="hero-copy">Strategy meets creativity. We help businesses and founders build brands people notice, remember and trust.</p>
            <div className="hero-actions"><a className="button" href="/enquire/">Enquire now</a><a className="button ghost" href="#feed">See our work</a></div>
          </div>
        </section>
        <Marquee />

        <section className="section manifesto" aria-labelledby="manifesto-title">
          <div className="shell">
            <h2 className="eyebrow" id="manifesto-title">The HXM way</h2>
            <p className="manifesto-copy" data-reveal>Most brands don’t have a visibility problem. They have a <strong>sameness</strong> problem. We build brands through <strong>strategy</strong> and <strong>storytelling</strong>, then put them on <strong className="gradient">hyperdrive.</strong></p>
            <dl className="stats">
              {stats.map(([number, label]) => <div className="stat" key={number}><dt>{number}</dt><dd>{label}</dd></div>)}
            </dl>
          </div>
        </section>

        <section className="section services" id="services" aria-labelledby="services-title" tabIndex={-1}>
          <div className="shell">
            <SectionHeader id="services-title" eyebrow="What we do" intro="Six disciplines, one team. Pick one or plug us in end to end.">Our creative <span className="gradient">engine.</span></SectionHeader>
            <ul className="services-list">
              {services.map(([name, description], index) => {
                const number = String(index + 1).padStart(2, '0')
                return <li className="service-card" key={name}>
                  <span className="service-label" aria-hidden="true">Service</span>
                  <span className="service-index" aria-hidden="true" data-number={number}>{number}</span>
                  <div className="service-copy" data-reveal><h3>{name}</h3><p>{description}</p></div>
                </li>
              })}
            </ul>
          </div>
        </section>

        <Portfolio />

        <section className="section brands" id="brands" aria-labelledby="brands-title">
          <div className="shell">
            <SectionHeader id="brands-title" eyebrow="Behind the lens" intro="Automotive and corporate campaigns photographed by co-founder Akhil Shaik.">Brands we’ve <span className="gradient">shot for.</span></SectionHeader>
            <ul className="brands-list">{brands.map(brand => <li key={brand}>{brand}</li>)}<li><a href="#enquire">Your brand next</a></li></ul>
          </div>
        </section>

        <section className="section founders" id="founders" aria-labelledby="founders-title" tabIndex={-1}>
          <div className="shell">
            <SectionHeader id="founders-title" eyebrow="The founders">Two minds. <span className="outline">One engine.</span></SectionHeader>
            <div className="founder-grid">
              {founders.map((founder, index) => <article className="founder" key={founder.name} data-reveal>
                <div className="portrait">
                  {media(founder.image) && <img src={media(founder.image)} alt={founder.name + ', co-founder of Hyperdrive X Media'} width={1000} height={founder.height} loading="lazy" decoding="async" />}
                </div>
                <span className="founder-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div className="founder-copy"><p className="role">{founder.role}</p><h3>{founder.name}</h3><p>{founder.bio}</p></div>
              </article>)}
            </div>
          </div>
        </section>

        <section className="section process" id="process" aria-labelledby="process-title" tabIndex={-1}>
          <div className="shell">
            <SectionHeader id="process-title" eyebrow="How we work">From brief to <span className="gradient">breakthrough.</span></SectionHeader>
            <ol className="process-list">
              {processSteps.map(([name, description], index) => <li key={name}><span className="outline" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><h3>{name}</h3><p>{description}</p></li>)}
            </ol>
          </div>
        </section>

        <section className="section contact" id="enquire" aria-labelledby="contact-title" tabIndex={-1}>
          <div className="contact-art" aria-hidden="true" data-reveal><img src="/hxm-mark.svg" width="600" height="600" loading="lazy" alt="" /></div>
          <div className="shell">
            <SectionHeader id="contact-title" eyebrow="Let’s build your brand"><span>Ready to go</span>{' '}<span className="gradient">hyperdrive?</span></SectionHeader>
            <div className="contact-action" data-reveal>
              <div><h3>Start a project</h3><p>Tell us where you want to take your brand. It takes two minutes.</p></div>
              <div className="contact-buttons"><a className="button contact-primary" href="/enquire/">Enquire now</a><WhatsAppLink /></div>
            </div>
            <address className="contact-details">
              <dl>
                <div><dt>Email</dt><dd><a href={'mailto:' + EMAIL}>{EMAIL}</a></dd></div>
                <div><dt>Phone / WhatsApp</dt><dd><a href={PHONE_LINK}>{PHONE}</a></dd></div>
                <div><dt>Instagram</dt><dd><a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">@hyperdrivexmedia</a></dd></div>
                <div><dt>Website</dt><dd><a href={ORIGINAL}>hyperdrivexmedia.com</a></dd></div>
              </dl>
            </address>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}

export function App({ page }: { page: 'home' | 'enquire' }) {
  return <>{page === 'enquire' ? <EnquiryPage /> : <Home />}<WhatsAppLink floating /></>
}
