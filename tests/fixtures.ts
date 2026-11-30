import { expect, test as base } from '@playwright/test'

// Keep a broken data chunk or a client exception from passing as a partial render.
export const test = base.extend<{ runtimeHealth: void }>({
  runtimeHealth: [async ({ page, baseURL }, use) => {
    const failures: string[] = []
    if (!baseURL) throw Error('Missing test baseURL')
    const origin = new URL(baseURL).origin
    page.on('pageerror', error => failures.push(error.message))
    page.on('console', message => {
      if (message.type() === 'error' && message.location().url.startsWith(origin + '/')) {
        failures.push(message.text())
      }
    })
    page.on('response', response => {
      if (response.url().startsWith(origin + '/') && response.status() >= 400) {
        failures.push(response.status() + ' ' + response.url())
      }
    })
    await use()
    expect(failures, 'browser runtime and same-origin resources').toEqual([])
  }, { auto: true }],
})

export { expect }
