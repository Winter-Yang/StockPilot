# StockPilot

[中文说明](README.zh-CN.md) · [Data format](docs/data.md) · [Contributing](CONTRIBUTING.md) · [MIT](LICENSE)

Replay a Chinese A-share market session in your browser. Inspect sector leadership, trace limit-up streaks and check what happened to a group of stocks in the next session. The dashboard is in Simplified Chinese.

![StockPilot dashboard with fictional market data](docs/dashboard.png)

## Try a replay

Use Node.js 22.12 or later on the 22.x line, or a current Node.js LTS release.

```sh
npm ci --ignore-scripts
npm run dev
```

Open the local URL printed by Vite. Alternatively, run `docker compose up --build` and open [localhost:4173](http://localhost:4173/). Run `docker compose down` to stop it.

1. Start with 30 fictional sessions and 24 synthetic symbols. Move back a day using **‹**. Charts and studies stop at the chosen date.
2. Click a sector or a symbol in either yellow table. The table below the charts shows its underlying observations.
3. In **历史样本对比**, switch between first limit-ups, multi-day streaks, 100-day highs and failed limit-ups. Compare next-session changes to the same-period universe and inspect match coverage.
4. Add a note under **复盘笔记** and export a plain-text review. Export notes before switching datasets or refreshing the page.
5. Download the sample JSON from the footer. Use **导入 JSON** to load your own [session file](docs/data.md).

## How it works

```text
Synthetic generator or local JSON
          ↓
Validated sessions through the selected date
          ├── Breadth, sector roles and streak tables
          ├── Flow, new highs, turnover and return distribution
          └── Next-session cohort comparison and review export
```

The app bundles Vue and Apache ECharts locally. There is no account, data service, analytics integration or broker connection. Imported files and notes stay in page memory unless you download a report. Installation and image builds require access to package registries.

Each cohort uses only observations from its selection date. Next-session returns are averaged across matched symbols, then across periods with a match. The example studies omit costs and execution constraints. Missing symbols can introduce selection bias. Use the results for research and education only.

## Development

```sh
npm test
npm run build
npm run preview
```

The production build is a static site in `dist/`. See [agent-assisted maintenance](docs/agents.md) for repeatable review tasks and [security](SECURITY.md) for reporting guidance. The MIT license covers the project code. You are responsible for the rights to any data you import.

## Project history

StockPilot first became public on December 14, 2026. Its [historical archive](https://github.com/Winter-Yang/StockPilot/commits/78227a59a3d6d299187da12aac5105287328e1a5/) contains 36 filtered commits from an earlier private project, spanning March 2025 to December 2026. The dates describe earlier development. Public maintenance starts with [v0.1.0](https://github.com/Winter-Yang/StockPilot/releases/tag/v0.1.0).

Explore the [sector ranking model](https://github.com/Winter-Yang/StockPilot/commit/75c7dddb7567dbdaa259bb149c565dfcedd81cef), its [missing-data regression test](https://github.com/Winter-Yang/StockPilot/commit/cbeb3965bde59f74e417844da959aba81e9d2088), [breadth calculations](https://github.com/Winter-Yang/StockPilot/commit/ae3b275192077886b32070f14559be438c13cabf) and the [limit-up tables](https://github.com/Winter-Yang/StockPilot/commit/78227a59a3d6d299187da12aac5105287328e1a5). The [archived tree](https://github.com/Winter-Yang/StockPilot/tree/78227a59a3d6d299187da12aac5105287328e1a5) includes selected chart functions and styles. Use the main branch to run the application.

Historical imports retain source timestamps. Their summaries describe the retained changes, with aliases for private identities. Aliases can represent different identities of the same person. Private reviews, issues and pull requests were excluded.
