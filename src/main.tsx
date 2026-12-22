import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App, { loadReservation } from './App.tsx'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

if (root.hasAttribute('data-prerendered')) {
  loadReservation().then(() => {
    // Ce qu'une visiteuse a déjà tapé avant que React soit prêt est remis dans le formulaire
    const typed = [...root.querySelectorAll<HTMLInputElement>('input[id]')]
      .filter((el) => el.value !== el.defaultValue)
      .map((el) => [el.id, el.value])
    if (typed.length) {
      const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
      const wait = () => new Promise((done) => setTimeout(done, 60))
      const ready = new MutationObserver(async () => {
        ready.disconnect()
        // React vide d'abord les champs, puis chaque valeur est remise l'une après l'autre
        for (const [id, value] of typed) {
          await wait()
          const el = document.getElementById(id)
          if (!(el instanceof HTMLInputElement) || el.value) continue
          setValue.call(el, value)
          el.dispatchEvent(new Event('input', { bubbles: true }))
        }
      })
      ready.observe(root, { attributeFilter: ['data-prerendered'] })
    }
    hydrateRoot(root, app)
  })
} else {
  createRoot(root).render(app)
}
