# Contributing

Use a recent Node.js LTS release and install with `npm ci --ignore-scripts`. Keep each change focused. Include the expected behavior, a small synthetic reproduction and the results of `npm test` and `npm run build` in your pull request.

For UI changes, check narrow and wide layouts, date navigation, empty samples, failed imports and export. For a new metric, document units, timing, missing-data behavior and the comparison universe. Use [the data contract](docs/data.md) and add a regression test.

The repository uses a file allowlist. Review any changes to both ignore files. Do not include private records, exported reports, service configuration or real data in code, fixtures, screenshots or logs. Inspect the staged diff and commit metadata before sharing. See [SECURITY.md](SECURITY.md).
