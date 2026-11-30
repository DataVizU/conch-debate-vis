# Conch

A point raised in the opening speech can draw a rebuttal several turns later. Conch links those exchanges in a spiral timeline so readers can follow a disagreement across a debate, compare the strategies each side uses, and jump to the speakers’ words.

This repository implements Conch in Svelte 5 and TypeScript. It includes three annotated debates on choosing a college major after the Gaokao, housing as a right, and the risks of artificial intelligence. Each debate loads in the browser from bundled data.

[Project website](https://debate.datavizu.app/) · [Debate 101 slides](https://conch-debate-explanation.datavizu.workers.dev/) · [Demo video](https://www.youtube.com/watch?v=kTC33Ta6W2A) · [Paper](https://doi.org/10.1109/TVCG.2025.3634629) · [Preprint](https://arxiv.org/abs/2507.14482)

![Conch interface showing a spiral of debate turns, a chart of refutation strategies, and the corresponding transcript.](public/figures/teaser_1-1200.webp)

## Run locally

Use Node.js 24 or later, or Node.js 22.12 or later in the 22.x series. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The home page introduces the research. Select **Try Conch Demo** to open the visualization, or visit `/debate` directly.

## Usage

To trace a disagreement in the default Gaokao debate, leave the language switch on **EN**.

1. In the clash-point legend, expand **Value Prioritization** and select **Chief Factor**. The legend shows each side’s position, and the spiral highlights the speech blocks linked to that theme.
2. In the transcript, click a speech card to locate its block on the spiral. Switch to **RAW** to read the original Chinese, or hover over a strategy annotation to see its definition.
3. Click the empty chart background to clear the selection. In the strategy view, click a combination of strategies to highlight the blocks where they occur together.

Use the debate menu to explore the other two debates. Each debate has its own URL that you can share.

## Development

| Command | Purpose |
| --- | --- |
| `npm run check` | Check Svelte components and TypeScript files. |
| `npm run build` | Run type checks, bundle the app into `dist/`, and prerender the research home page. |
| `npm run preview` | Build and serve the production site locally with Cloudflare Workers Static Assets. |
| `npm run deploy:check` | Build and run a Wrangler deployment dry run. |
| `npm run deploy` | Publish the site to the configured Worker using your Cloudflare account. |

To run the interaction tests, install Chromium once and start the Playwright suite.

```sh
npx playwright install chromium
npm test
```

The suite starts a local production preview and exercises chart selections, transcript navigation, tooltips, and scrolling with mouse, keyboard, and touch input. Set `PLAYWRIGHT_BASE_URL` to test an already running local instance.

## Citation

If you use Conch in your research, please cite the paper.

```bibtex
@article{chen2026conch,
  author  = {Chen, Qianhe and Wang, Yong and Yu, Yixin and Zhu, Xiyuan and Yu, Xuerou and Wang, Ran},
  title   = {{Conch}: Competitive Debate Analysis via Visualizing Clash Points and Hierarchical Strategies},
  journal = {IEEE Transactions on Visualization and Computer Graphics},
  year    = {2026},
  volume  = {32},
  number  = {1},
  pages   = {944--954},
  doi     = {10.1109/TVCG.2025.3634629}
}
```
