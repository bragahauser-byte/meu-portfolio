import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import SiteCursor from './cursor'
import './index.css'

// Prévia do iPhone Duo aberto: um iframe chamado "duo-fold" (ou ?fold=1)
// simula a dobradiça no meio da tela. No aparelho isso vem da Viewport
// Segments API, sem parâmetro nenhum. window.name sobrevive à navegação
// dentro do iframe e não vaza para outras abas/iframes.
if (window.name === 'duo-fold' || new URLSearchParams(location.search).get('fold') === '1') {
  window.name = 'duo-fold'
  document.documentElement.dataset.fold = '1'
}

// Dobráveis: postura (Device Posture API) e segmentos da tela (Viewport
// Segments API) viram atributos no <html> para o CSS. São APIs experimentais
// (Safari 27.1 atrás de flags): sem elas nada muda e o layout responsivo comum
// continua valendo. Nada de User-Agent.
{
  const root = document.documentElement
  type Posture = EventTarget & { type?: string }
  const posture = (navigator as unknown as { devicePosture?: Posture }).devicePosture
  const sync = () => {
    if (posture?.type) root.dataset.posture = posture.type
    const segs = (window as unknown as { viewport?: { segments?: { top: number; left: number }[] } }).viewport?.segments
    if (segs && segs.length === 2) root.dataset.segments = segs[1].top > segs[0].top + 10 ? 'v2' : 'h2'
    else delete root.dataset.segments
  }
  sync()
  posture?.addEventListener?.('change', sync)
  window.addEventListener('resize', sync)
}

// Depois de cada publicação os arquivos de código mudam de nome e os antigos
// saem do ar. Uma página aberta antes (ou um index.html ainda em cache, o
// GitHub Pages guarda 10 min) pede um arquivo que não existe mais: em vez de
// quebrar, recarrega uma vez para buscar a versão nova.
window.addEventListener('vite:preloadError', (e) => {
  const key = 'chunk-reload-at'
  const last = Number(sessionStorage.getItem(key) || 0)
  if (Date.now() - last < 30000) return
  e.preventDefault()
  sessionStorage.setItem(key, String(Date.now()))
  location.reload()
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <SiteCursor />
    </BrowserRouter>
  </React.StrictMode>,
)