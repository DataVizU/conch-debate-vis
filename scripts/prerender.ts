// Build the public article once. All assets, including the debate entry points,
// can then be served directly by Workers Static Assets.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import debates from '../src/data/debates.json' with { type: 'json' }

const server = await createServer({
  appType: 'custom',
  cacheDir: 'node_modules/.vite-prerender',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, ws: false, watch: null },
})

try {
  const { default: App } = await server.ssrLoadModule('/src/App.svelte') as typeof import('../src/App.svelte')
  const { render } = await server.ssrLoadModule('svelte/server') as typeof import('svelte/server')
  const { head, body } = render(App)
  const shell = await readFile('dist/index.html', 'utf8')
  await mkdir('dist/debate', { recursive: true })
  for (const path of ['debate', ...debates.map(({ id }) => 'debate/' + id)]) {
    await writeFile('dist/' + path + '.html', shell)
  }
  const article = shell.replace('<title>Debate Vis</title>', () => head)
    .replace('<div id="app"></div>', () => '<div id="app" data-prerendered>' + body + '</div>')
  await writeFile('dist/index.html', article)
} finally {
  await server.close()
}
