# BarakahPOS Frontend Client

React 19 single-page application (SPA) built with Vite 7 and Tailwind CSS 4.

## Supported Browsers & Device Compatibility

Tailwind CSS v4 and modern React 19 features require modern browser rendering engines. Supported minimums:

| Browser / Platform | Minimum Supported Version | Notes |
|---|---|---|
| **Google Chrome / Chromium** | **Chrome 111+** | Modern CSS color functions and cascade layers |
| **Mozilla Firefox** | **Firefox 128+** (including ESR) | Full modern CSS feature set |
| **Apple Safari / iOS Safari** | **Safari 16.4+** | WebKit modern CSS support |
| **Microsoft Edge** | **Edge 111+** | Chromium-based |
| **Android WebView / Chrome** | **Chrome 111+** | Used on modern Android POS tablets |

> **Older Devices Advisory:** Very old Android devices running legacy Android WebViews (below Chrome 111) or iOS versions below 16.4 may experience incomplete CSS styling. Ensure shop tablets run an updated browser version.

## Camera Barcode Scanner Security Requirements

The built-in camera barcode scanner utilizes the browser's `navigator.mediaDevices.getUserMedia` API via `@zxing/library`:
- **Secure Context Required:** Browsers restrict camera hardware access strictly to **Secure Contexts**.
  - **Local Development:** Allowed on `http://localhost` and `http://127.0.0.1`.
  - **LAN / Production:** Must be served over **HTTPS** (with a valid SSL/TLS certificate). Plain `http://` access over local IP addresses (e.g. `http://192.168.1.50:5173`) will result in camera permission denial by the browser.

## Available Scripts

- `npm run dev`: Start Vite development server (restricted to localhost).
- `npm run build`: Build production-ready bundle into `dist/`.
- `npm run lint`: Execute ESLint across all source files.
- `npm run format`: Format source code with Prettier.
- `npm run format:check`: Check source formatting against Prettier rules.
- `npm run preview`: Locally preview production build.

## Key Features

- Single-page application using React Router DOM
- Domain-driven feature directories (`features/sales`, `features/products`, `features/customers`, etc.)
- Tailored for touchscreens and desktop with minimum 36px touch targets
- WCAG AA compliant contrast and keyboard accessibility
- Support for 80mm thermal receipts and standard A4 printing
