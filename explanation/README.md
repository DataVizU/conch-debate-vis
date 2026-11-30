# Debate 101

This Slidev presentation introduces arguments, refutation, and points of clash in competitive debate. [Open Debate 101](https://debate101.datavizu.app/).

Edit `slides.md` to update the ten slides. The download button serves `public/Debate101.pdf`.

Run these commands from `explanation/` with Node.js 24 to open the slides locally.

```sh
npm ci
npm run dev
```

`npm run build` creates the static site in `dist/`. To test the production build in a local Worker, run `npx playwright install chromium` followed by `npm test`. To regenerate the downloadable PDF after changing the slides, run `npm run export`.

## Deployment

Connect both Cloudflare Workers to this repository's `main` branch. Configure the directories and watch paths under **Settings → Build**.

| Worker | Root directory | Build watch paths |
| --- | --- | --- |
| `conch-debate-explanation` | `/explanation` | Include `explanation/*` |
| `conch-debate-vis` | `/` | Exclude `explanation/*` |

Set the slides' build command to `npm run build` and their deploy command to `npx wrangler deploy`. Set the build variable `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` to skip installing a browser when publishing the bundled PDF.

For an authenticated CLI deployment of the slides, run `npm run deploy` from this directory. The Worker's SPA fallback serves direct links such as `/3`. The PDF and the slides share the same origin.
