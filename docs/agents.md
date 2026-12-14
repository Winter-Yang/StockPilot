# Agent-assisted maintenance

These examples work as prompts for a coding assistant with a local checkout. The dashboard runs independently and includes no model service.

## Reproduce a report

> Use the generated sample to recreate a missing next-session symbol. Identify how the comparison and the premium table handle this case. Report the smallest fixture that demonstrates the difference, with no file changes.

## Implement a metric

> Add a cohort that selects rows flagged as a new high and a first limit-up on the same date. Keep the full-period baseline unchanged. Include cases with one date, no matches, partial coverage and a future row outside the selected date. Follow AGENTS.md and run the tests and production build.

## Independent review

> Review the patch without changing files. Trace the time boundary, confirm that matched and missing symbols are counted separately, and check the built app for unexpected requests. Report evidence and any gaps. Use fictional records throughout.

The maintainer reviews the diff and CI results before publishing. Never paste real records into a prompt or issue.
