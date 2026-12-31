import '@fontsource-variable/archivo/wdth.css'
import './index.css'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Router } from 'wouter'
import { WagmiProvider } from 'wagmi'
import App from './App'
import { queryClient, wagmiConfig } from './lib/chain'
import { base, lang } from './lib/i18n'

document.documentElement.lang = lang === 'en' ? 'en' : 'es-PE'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <Router base={base}>
          <App />
        </Router>
      </QueryClientProvider>
    </WagmiProvider>
  </StrictMode>,
)
