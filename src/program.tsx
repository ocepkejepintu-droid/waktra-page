import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import ProgramPage from './concepts/b/program/ProgramPage'
import { SWARARABA } from './concepts/b/program/swararaba'
import { PANGGUNG } from './concepts/b/program/panggung'
import { KOMUNITAS } from './concepts/b/program/komunitas'

// Programme pages of the Panggung Malam concept. Each HTML file names its page in <html data-page="...">.
const PAGES = { swararaba: SWARARABA, panggung: PANGGUNG, komunitas: KOMUNITAS }
const key = document.documentElement.dataset.page as keyof typeof PAGES
const copy = PAGES[key] ?? SWARARABA

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProgramPage copy={copy} />
  </StrictMode>,
)
