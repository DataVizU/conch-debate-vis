<script lang="ts">
  import { flushSync, onMount } from 'svelte'
  import Home from './Home.svelte'
  import { debates, loadDebate, type DebateView } from './lib/data'

  type LoadedDebate = { component: typeof import('./Debate.svelte').default; data: DebateView }
  type Page = (LoadedDebate & { kind: 'debate'; path: string }) | { kind: 'home' | 'loading' | 'failed' | 'unknown-debate' | 'missing' }
  const defaultPath = '/debate/' + debates[0].id
  const cache = new Map<string, LoadedDebate>()
  let navigation = 0
  let page = $state.raw<Page>({ kind: typeof location === 'undefined' || location.pathname === '/' ? 'home' : 'loading' })
  let english = $state(true)
  // Keep the selected themes across debate routes until the document reloads.
  const themeStore: { selected: string[] } = { selected: [] }

  function focusPage(hash: string) {
    const fragment = hash.slice(1)
    const anchor = fragment === 'top' ? document.body : document.getElementById(fragment) ?? document.getElementsByName(fragment)[0]
    const target = anchor || document.querySelector<HTMLElement>('[data-route-page]')
    if (!(target instanceof HTMLElement)) return
    if (fragment) {
      target.scrollIntoView()
    } else {
      // Reset vertical scroll only when the new page starts outside the viewport.
      const inViewport = () => {
        const top = target.getBoundingClientRect().top
        return top >= 0 && top <= document.documentElement.clientHeight
      }
      if (!inViewport()) {
        document.documentElement.scrollTop = 0
        if (!inViewport()) target.scrollIntoView()
      }
    }
    target.focus()
  }

  async function openRoute(url: URL, push = false) {
    const request = ++navigation
    let path = url.pathname.replace(/\/+$/, '') || '/'
    if (path === '/debate') {
      path = defaultPath
      url = new URL(path + url.hash, url)
    }
    const id = path.split('/')[2]
    let next: Page
    if (path === '/') next = { kind: 'home' }
    else if (!path.startsWith('/debate/')) next = { kind: 'missing' }
    else if (!debates.some(d => d.id === id)) next = { kind: 'unknown-debate' }
    else {
      if (page.kind === 'home') {
        // Save the article's scroll position before replacing it with the loading view.
        if (push) history.pushState(null, '', url)
        page = { kind: 'loading' }
      }
      const cached = cache.get(id)
      if (cached) next = { kind: 'debate', path, ...cached }
      else {
        try {
          const [{ default: component }, data] = await Promise.all([import('./Debate.svelte'), loadDebate(id)])
          cache.set(id, { component, data })
          next = { kind: 'debate', path, component, data }
        } catch {
          next = { kind: 'failed' }
        }
      }
    }
    if (request !== navigation) return
    if (location.href !== url.href) {
      if (push) history.pushState(null, '', url)
      else history.replaceState(null, '', url)
    }
    flushSync(() => { page = next })
    if (push) focusPage(url.hash)
  }

  function navigate(event: MouseEvent) {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
    if (!link || link.origin !== location.origin || link.target || event.defaultPrevented ||
        event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (link.href === location.href) {
      // Reselecting the visible debate supersedes an earlier in-flight click.
      navigation++
    } else void openRoute(new URL(link.href), true)
  }

  onMount(() => { void openRoute(new URL(location.href)) })
</script>

<svelte:head>
  {#if page.kind !== 'home'}
    <title>{page.kind === 'missing' ? '404: This page could not be found.' : 'Debate Vis'}</title>
  {/if}
</svelte:head>
<svelte:window onpopstate={() => void openRoute(new URL(location.href))} onclick={navigate} />

{#if page.kind === 'home'}
  <Home />
{:else if page.kind === 'loading'}
  <main class="grid min-h-screen place-items-center"><p role="status">Loading debate…</p></main>
{:else if page.kind === 'debate'}
  {#key page.path}
    <page.component data={page.data} {english} {themeStore} onlanguage={() => english = !english} />
  {/key}
{:else if page.kind === 'failed'}
  <p role="alert">Could not load this debate.</p>
{:else if page.kind === 'unknown-debate'}
  <div role="alert">Debate not found</div>
{:else if page.kind === 'missing'}
  <main class="not-found"><div><h1>404</h1><h2>This page could not be found.</h2></div></main>
{/if}

<style>
  .not-found {
    display: grid;
    place-items: center;
    width: fit-content;
    min-height: 100vh;
    color: black;
    font-family: system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    text-align: center;
  }
  .not-found h1, .not-found h2 { display: inline-block; line-height: 49px; }
  .not-found h1 { margin-right: 20px; padding-right: 23px; border-right: 1px solid rgb(0 0 0 / .3); font-size: 24px; font-weight: 500; vertical-align: top; }
  .not-found h2 { font-size: 14px; font-weight: 400; }
  @media (prefers-color-scheme: dark) {
    :global(body:has(.not-found)) { background: black; }
    .not-found { color: white; }
    .not-found h1 { border-color: rgb(255 255 255 / .3); }
  }
</style>
