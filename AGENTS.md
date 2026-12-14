# Maintenance guide

Use synthetic sessions for reproductions, tests and screenshots. Do not add remote data feeds, trading operations, environment files, private exports or credentials. Keep the dashboard local to the browser.

Read docs/data.md before changing computation. Select cohorts from one session, match symbols on the following session and stop at the selected date. Keep missing observations separate from zero returns.

Run npm test and npm run build. For UI changes, test the built page at 390px and desktop width. Check the request log, import failures, date changes, and plain-text export. Report skipped checks. Leave publication and release decisions to the maintainer.
