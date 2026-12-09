import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import './style.css'

const root = createRoot(document.getElementById('root')!)
function render(offline: boolean) { root.render(<App offline={offline} />) }
render(Boolean(navigator.serviceWorker?.controller))

const register = () => {
  registerSW({ immediate: true, onOfflineReady: () => render(true) })
  void navigator.serviceWorker?.ready.then(() => render(true))
}
if (document.readyState === 'complete') register()
else window.addEventListener('load', register, { once: true })
