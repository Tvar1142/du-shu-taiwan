import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './style.css'

registerSW({ immediate: true })
createRoot(document.getElementById('root')!).render(<main className="p-8"><h1>讀島</h1><p>臺灣華語閱讀</p></main>)
