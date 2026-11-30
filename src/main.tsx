import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import './styles.css'
import './enquiry.css'

const root = document.getElementById('root')
if (!root) throw new Error('Application root missing')
const app = <App page={root.dataset.page === 'enquire' ? 'enquire' : 'home'} />
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
