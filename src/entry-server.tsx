import { renderToString } from 'react-dom/server'
import { App } from './App'

export function renderPage(page: 'home' | 'enquire') {
  return renderToString(<App page={page} />)
}
