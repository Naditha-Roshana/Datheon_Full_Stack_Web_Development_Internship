import { defineConfig } from 'vite'

// The Content Security Policy tells the browser exactly where the page may load things from.
// If a bug (or an attacker) tries to load or run anything else, the browser refuses.
//
// It is added only to the production build. The dev server needs extra permissions
// (live reload), so the policy would get in the way while you work.
const CSP = [
  "default-src 'self'",
  "script-src 'self'", // only our own bundled script, no inline scripts, no eval
  "style-src 'self' https://fonts.googleapis.com", // our stylesheet and the Google Fonts stylesheet
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data: https://fakestoreapi.com", // data: is for the small tab icon
  "connect-src https://fakestoreapi.com", // fetch() may only talk to the product API
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'", // our forms are handled by JavaScript and never sent anywhere
].join('; ')

function contentSecurityPolicy() {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
          injectTo: 'head-prepend',
        },
      ]
    },
  }
}

export default defineConfig({
  plugins: [contentSecurityPolicy()],
})