import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './ui/styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Offline support. Browsers allow service workers only on HTTPS and localhost.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(console.error);
  // Ask the browser not to clear saved progress. Firefox would interrupt the user with a question.
  if (!navigator.userAgent.includes('Firefox')) navigator.storage?.persist?.().catch(() => {});
}
