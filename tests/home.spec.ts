import { expect, test } from './fixtures'

test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'], args: ['--disable-features=OverlayScrollbar'] } })

test('the article and author links fit phone and desktop viewports with scrollbars', async ({ page }) => {
  await page.route('https://www.youtube.com/embed/**', route => route.fulfill({ contentType: 'text/html', body: '' }))
  await page.goto('/')
  for (const width of [320, 390, 640, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const layout = await page.evaluate(() => {
      const root = document.documentElement
      const emails = [...document.querySelectorAll('a[href^="mailto:"]')]
      return {
        overflow: root.scrollWidth - root.clientWidth,
        emailsFit: emails.every(link => {
          const box = link.getBoundingClientRect()
          const cell = link.parentElement!.getBoundingClientRect()
          return box.left >= cell.left - 1 && box.right <= cell.right + 1
        }),
      }
    })
    expect(layout, `viewport ${width}px`).toEqual({ overflow: 0, emailsFit: true })
  }
})

test('paper navigation preserves all author, demo, publication and video destinations', async ({ page }) => {
  await page.route('https://www.youtube.com/embed/**', route => route.fulfill({ contentType: 'text/html', body: '' }))
  await page.goto('/')
  await expect(page.locator('h2')).toHaveText([
    'Authors', 'Demo Video', 'Resources', 'Abstract', 'Introduction',
    'User Study Results', 'Acknowledgments', 'Citation',
  ])
  const links = await page.locator('a').evaluateAll(anchors =>
    anchors.map(a => [a.getAttribute('href'), a.getAttribute('target')]),
  )
  expect(links).toEqual([
    ['mailto:qianhechen01@gmail.com', null],
    ['mailto:yong-wang@ntu.edu.sg', null],
    ['mailto:sakaaanayu@gmail.com', null],
    ['mailto:rex_wang@hust.edu.cn', null],
    ['/debate', null],
    ['https://conch-debate-explanation.datavizu.workers.dev/', '_blank'],
    ['https://doi.org/10.1109/tvcg.2025.3634629', '_blank'],
    ['https://arxiv.org/abs/2507.14482', '_blank'],
    ['/debate', null],
  ])
  const video = page.locator('iframe[title="YouTube video player"]')
  await expect(video).toHaveAttribute('src', 'https://www.youtube.com/embed/kTC33Ta6W2A?si=N4GIh-4iHU6i9F9i')
  await expect(video).toHaveAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share')
  await expect(video).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin')
  expect(await video.evaluate(frame => frame.hasAttribute('allowfullscreen'))).toBe(true)
  await expect(page.locator('a[href="/debate"] img')).toHaveAttribute('alt', 'The user interface of Conch')
})
