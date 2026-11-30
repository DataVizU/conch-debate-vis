import { hydrate, mount } from 'svelte'
import App from './App.svelte'
import './app.css'
import './ui.css'
import './home.css'

const target = document.getElementById('app')
if (!target) throw new Error('Missing application root')
const hasArticle = target.hasAttribute('data-prerendered')

if (hasArticle && location.pathname === '/') {
  hydrate(App, { target })
} else {
  // A catch-all navigation can receive the article as the Workers SPA fallback.
  if (hasArticle) {
    target.replaceChildren()
    document.head.querySelectorAll('meta[name]:not([name=viewport]), meta[property], link[rel=author], script[type="application/ld+json"]').forEach(node => node.remove())
  }
  mount(App, { target })
}
