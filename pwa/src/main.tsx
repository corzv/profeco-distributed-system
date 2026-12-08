import React from 'react';
import { createRoot } from 'react-dom/client';
import Auth from './Auth';
import './styles.css';
import './refine.css';

createRoot(document.getElementById('root')!).render(<React.StrictMode><Auth /></React.StrictMode>);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(registration => {
      const available = () => window.dispatchEvent(new CustomEvent('pwa-update', { detail: registration }));
      if (registration.waiting) available();
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => { if (worker.state === 'installed' && navigator.serviceWorker.controller) available(); });
      });
    }).catch(() => {
      window.dispatchEvent(new CustomEvent('pwa-error'));
    });
  });
}
