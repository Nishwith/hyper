try {
  if (!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !sessionStorage.getItem('hxm-opening-v1')) {
    sessionStorage.setItem('hxm-opening-v1', '1')
    document.documentElement.dataset.hxmIntro = 'brand'
    setTimeout(() => {
      if (document.querySelector('[data-opening-ready]')) return
      delete document.documentElement.dataset.hxmIntro
      document.querySelector('[data-opening-mask]')?.remove()
      const root = document.getElementById('root')
      if (root) root.inert = false
    }, 3000)
  }
} catch {
  // Storage can be disabled. In that case the homepage opens immediately.
}
