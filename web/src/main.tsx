import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App'
import { captureSessionTokenFromUrl } from './core/api/sessionToken'

// Before the router reads the URL and before the first session request.
captureSessionTokenFromUrl()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
