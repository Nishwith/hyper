import { useEffect, useRef } from 'react'

type Widget = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string
  remove: (id: string) => void
}
type TurnstileWindow = Window & { turnstile?: Widget }

let loadPromise: Promise<Widget> | undefined

function loadTurnstile() {
  const existing = (window as TurnstileWindow).turnstile
  if (existing) return Promise.resolve(existing)
  if (loadPromise) return loadPromise
  loadPromise = new Promise<Widget>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    const timer = window.setTimeout(() => fail(), 12000)
    function fail() {
      clearTimeout(timer)
      script.remove()
      loadPromise = undefined
      reject(new Error('Verification could not load.'))
    }
    script.onload = () => {
      const widget = (window as TurnstileWindow).turnstile
      if (!widget) return fail()
      clearTimeout(timer)
      resolve(widget)
    }
    script.onerror = fail
    document.head.append(script)
  })
  return loadPromise
}

export function Turnstile({ siteKey, onToken, onError }: { siteKey: string; onToken: (token: string) => void; onError: (error: string) => void }) {
  const element = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let cancelled = false
    let instance: { widget: Widget; id: string } | undefined
    loadTurnstile().then(widget => {
      if (!element.current || cancelled) return
      instance = { widget, id: widget.render(element.current, {
        sitekey: siteKey, theme: 'dark', size: element.current.clientWidth < 300 ? 'compact' : 'flexible', action: 'enquiry',
        callback: (token: string) => { onToken(token); onError('') },
        'expired-callback': () => onToken(''),
        'error-callback': () => { onToken(''); onError('Verification could not load. Please try again.') },
      }) }
    }).catch(() => { if (!cancelled) onError('Verification could not load. Please try again.') })

    return () => {
      cancelled = true
      if (instance) instance.widget.remove(instance.id)
    }
  }, [siteKey, onToken, onError])
  return <div className="turnstile" ref={element} />
}
