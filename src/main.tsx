import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { Toaster } from '@/components/ui/sonner'
import { AppRoutes } from './app/router.tsx'
import { LanguageProvider } from './i18n/language.tsx'
import { DemoProvider } from './store/demo-store.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <DemoProvider>
        <BrowserRouter>
          <AppRoutes />
          <Toaster position="top-center" />
        </BrowserRouter>
      </DemoProvider>
    </LanguageProvider>
  </StrictMode>,
)
