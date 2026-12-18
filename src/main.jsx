import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { startMetaEvents } from '@/lib/metaEvents'
import { settleServerPath } from '@/lib/pagesInside'

// THE IPHONE APP WITH ITS PAGES INSIDE: an address that belongs to the server
// (the end of a log-out) is sent on to one of the app's own screens, and
// nothing is drawn meanwhile (src/lib/pagesInside.js). Never true anywhere
// else.
if (!settleServerPath()) {
  ReactDOM.createRoot(document.getElementById('root')).render(
    // <React.StrictMode>
    <App />
    // </React.StrictMode>,
  )

  // Facebook (Meta) app events: on or off for this open, before anyone signs in
  // (an install from an ad counts even if no account is ever made). Sends
  // nothing while META_EVENTS_LIVE is false (src/lib/metaEvents.js).
  startMetaEvents()
}

if (import.meta.hot) {
  import.meta.hot.on('vite:beforeUpdate', () => {
    window.parent?.postMessage({ type: 'sandbox:beforeUpdate' }, '*');
  });
  import.meta.hot.on('vite:afterUpdate', () => {
    window.parent?.postMessage({ type: 'sandbox:afterUpdate' }, '*');
  });
}



