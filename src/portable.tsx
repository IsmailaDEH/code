import { createRoot } from 'react-dom/client'
import App from './components/App'

// Dans un fichier local, les PDF sont chargés à la demande depuis les données embarquées.
document.addEventListener('click', (e) => {
  const a = e.target instanceof Element ? e.target.closest('a') : null
  const href = a?.getAttribute('href')
  if (!a || !href?.startsWith('/fiches/')) return
  e.preventDefault()
  const pdf = document.getElementById(href)?.textContent
  if (!pdf) return
  const url = URL.createObjectURL(
    new Blob([Uint8Array.from(atob(pdf), (c) => c.charCodeAt(0))], { type: 'application/pdf' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = href.split('/').pop()!
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
})
createRoot(document.getElementById('app')!).render(<App />)
