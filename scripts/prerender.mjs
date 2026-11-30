import { readFile, writeFile } from 'node:fs/promises'
import { loadEnv } from 'vite'
import { renderPage } from '../.prerender/entry-server.js'

const settings = { ...loadEnv('production', process.cwd(), ''), ...process.env }
const publicBuild = settings.SITE_PUBLIC === 'true'
const sharingImage = settings.SITE_OG_IMAGE ? new URL(settings.SITE_OG_IMAGE) : null
if (sharingImage && sharingImage.protocol !== 'https:') throw new Error('SITE_OG_IMAGE must use HTTPS')

for (const [file, page, path] of [
  ['dist/index.html', 'home', '/'],
  ['dist/enquire/index.html', 'enquire', '/enquire/'],
]) {
  let html = await readFile(file, 'utf8')
  html = html.replace(/(<div id="root"[^>]*>)(<\/div>)/, (_, open, close) => open + renderPage(page) + close)
  if (sharingImage) {
    html = html.replace(/(<meta property="og:image" content=")[^"]+/, (_, open) => open + sharingImage.href.replaceAll('&', '&amp;'))
  } else if (publicBuild || settings.VITE_REFERENCE_MEDIA === 'off') {
    html = html.replace(/^ *<meta (?:property="og:image[^"]*"|name="twitter:card")[^>]*>\r?\n/gm, '')
  }
  if (publicBuild) {
    const canonical = new URL(path, settings.SITE_ORIGIN)
    if (canonical.protocol !== 'https:') throw new Error('SITE_ORIGIN must use HTTPS for public builds')
    html = html.replace('<meta name="robots" content="noindex,nofollow">', [
      '<meta name="robots" content="index,follow">',
      `<link rel="canonical" href="${canonical.href}">`,
      `<meta property="og:url" content="${canonical.href}">`,
    ].join('\n  '))
  }
  await writeFile(file, html)
}
