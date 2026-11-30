<script lang="ts">
  import { arrow, autoUpdate, computePosition, flip, offset, shift, type ComputePositionReturn } from '@floating-ui/dom'
  import { fade } from 'svelte/transition'

  let target = $state<HTMLElement | SVGElement | null>(null)
  let popup = $state<HTMLDivElement>()
  let pointer = $state<HTMLSpanElement>()
  let position = $state.raw<ComputePositionReturn | null>(null)

  function anchorFor(element: EventTarget | null) {
    return element instanceof Element ? element.closest<HTMLElement | SVGElement>('[data-tip]') : null
  }

  function follow(next: HTMLElement | SVGElement | null) {
    if (target !== next) {
      target = next
      if (next) position = null
    }
  }

  function enter(event: MouseEvent | FocusEvent) {
    const anchor = anchorFor(event.target)
    if (anchor) follow(anchor)
  }

  function leave(event: MouseEvent | FocusEvent) {
    if (anchorFor(event.target)) follow(anchorFor(event.relatedTarget))
  }

  $effect(() => {
    const anchor = target
    const box = popup
    const marker = pointer
    if (!anchor || !box || !marker) return

    let active = true
    const stop = autoUpdate(anchor, box, async () => {
      if (!anchor.isConnected) {
        follow(null)
        return
      }
      const result = await computePosition(anchor, box, {
        placement: anchor.dataset.tipPlace === 'bottom' ? 'bottom' : 'top',
        middleware: [
          offset(10),
          flip({ fallbackAxisSideDirection: 'start' }),
          shift({ padding: 5 }),
          arrow({ element: marker, padding: 5 }),
        ],
      })
      if (active) position = result
    })
    return () => { active = false; stop() }
  })
</script>

<svelte:window
  onmouseover={enter} onmouseout={leave} onfocusin={enter} onfocusout={leave}
/>
{#if target?.dataset.tip}
  <div bind:this={popup} id="tooltip" role="tooltip" class="tip" transition:fade={{ duration: 150 }}
    class:definition={target.hasAttribute('data-tip-definition')} class:small={target.hasAttribute('data-tip-small')}
    style:left={(position?.x ?? 0) + 'px'} style:top={(position?.y ?? 0) + 'px'}
    style:visibility={position ? 'visible' : 'hidden'}>
    {#if target.dataset.tipTitle}<strong>{target.dataset.tipTitle}:</strong>{/if}
    {#each target.dataset.tip.split('\n') as line}
      <div>{#if line.includes(':') && target.dataset.tip.includes('\n')}<strong>{line.slice(0, line.indexOf(':') + 1)}</strong>{line.slice(line.indexOf(':') + 1)}{:else}{line}{/if}</div>
    {/each}
    <span bind:this={pointer} class="tip-arrow" data-placement={position?.placement}
      style:left={position?.middlewareData.arrow?.x != null ? position.middlewareData.arrow.x + 'px' : undefined}
      style:top={position?.middlewareData.arrow?.y != null ? position.middlewareData.arrow.y + 'px' : undefined}></span>
  </div>
{/if}
