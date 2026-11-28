import React from 'react';

// Eruda — mobile browser DevTools (dev only)
/* eslint-disable no-console */
if (import.meta.env.DEV) {
  import('eruda').then(({ default: eruda }) => {
    eruda.init();
    console.info('Barakah POS — Eruda DevTools ready.');

    // Auto-log current route on every navigation
    const logRoute = () =>
      console.info('Route:', window.location.pathname);

    logRoute();
    window.addEventListener('popstate', logRoute);

    // Override console.error to include route
    const _error = console.error.bind(console);
    console.error = (...args) => {
      _error('Route:', window.location.pathname);
      _error(...args);
    };
  });
}
/* eslint-enable no-console */
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
