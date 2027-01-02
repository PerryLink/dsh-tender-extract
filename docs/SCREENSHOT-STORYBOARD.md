# Screenshot Storyboard — `dsh-tender-extract`

1. **Tool Card (`docs/assets/dsh-tender-extract-tool-card-2026-12-13.png`)**
   - Shows the `tender_extract` read-only tool registration, offline capability badges (`network: false`, `writes: []`), and 7-rule YAML pack summary (`TE-001`–`TE-007`).
2. **Quickstart Run (`docs/assets/quickstart.png`)**
   - Chat prompt using `samples/quickstart/input/TE-001-unsafe.json`: `"用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。"`
   - Output summary card highlighting `1 issue(s) — error 0, warn 1, info 0 (skipped: 1)` with exact row index, field locator, and `TE-004` explicit skip note.
3. **Workflow Diagram (`docs/assets/dsh-tender-extract-flow-v5-light.svg`)**
   - End-to-end local read-only flow: JSON extraction table (`file` / `material`) + YAML rule file -> 7-rule evaluator -> structured `issueCount` / `summary` / `skippedCount` report.
