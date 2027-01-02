# dsh-tender-extract

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,170** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-tender-extract); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-tender-extract` is an offline, read-only DeepSeek Harness plugin for checking tender-document clause extraction tables. Through the `tender_extract` tool, it validates clause source citations, verbatim source text retention, lexical overlap between distilled requirements and raw text, category vocabularies, sequence uniqueness, headers, and template placeholders against a versioned YAML rule set.

![dsh-tender-extract tool card](docs/assets/dsh-tender-extract-tool-card-2026-12-13.png)

> **Audit Scope & Legal Boundary Notice**: This plugin references the Bidding Law of the People's Republic of China (2017 Amendment), with all bundled rules capped at `warn` or `info`. Because the plugin only inspects the extraction table itself and cannot compare against the full source tender document, it cannot prove that no clauses were omitted or that raw excerpts are verbatim. `TE-003` shared-term checking is intentionally soft; paraphrasing can reduce shared-term counts and merely flags rows for human review without asserting an extraction error.

## Quick Start

1. Install the plugin:

```bash
dsh plugin --profile <name> add dsh-tender-extract
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/TE-001-unsafe.json`)*


2. Run the bundled minimal sample script from the repository root:

```bash
node samples/quickstart/run.mjs --check
```

3. Using `samples/quickstart/input/TE-001-unsafe.json`, the expected output is:

```text
tender_extract: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

**First-run chat prompt:** *"Run `tender_extract` on `samples/quickstart/input/TE-001-unsafe.json` to audit clause citations, raw excerpts, and lexical overlap."*

![Quickstart output](docs/assets/quickstart.png)

## Core Capabilities

- **Source & raw-text completeness (`TE-001`, `TE-002`, `TE-006`)**: Checks that the table header declares the project and source file, and that each row records both `sourceRef` and `rawText`.
- **Lexical overlap prompt (`TE-003`)**: Counts shared terms between the distilled requirement and `rawText` (default `minShared: 2`) to surface low-overlap rows for human verification.
- **Category checks, sequence uniqueness & placeholder guard (`TE-004`, `TE-005`, `TE-007`)**: Supports organization-defined category vocabularies (empty by default, yielding `skipped`), checks unique `seq` values, and flags template placeholders in `rawText` while intentionally excluding `（略）`.

## How It Works

![dsh-tender-extract workflow](docs/assets/dsh-tender-extract-flow-v5-light.svg)

1. Accepts a JSON extraction table via `file` path or inline `material`, along with the default or custom YAML rule file.
2. Evaluates all 7 rules row by row, recording row locations, field names, and rule references.
3. Returns structured counts (`issueCount`, `summary`, `skippedCount`) and itemized findings.

## Commands, Tools & UI

This plugin registers one read-only tool in DeepSeek Harness and provides no CLI subcommands or web UI:

| Tool | Purpose | Key Parameters |
| :--- | :--- | :--- |
| `tender_extract` | Audits tender clause extraction tables for completeness and lexical consistency | `file` or `material` (one required); optional `rulesFile`, `only` |

## Configuration

Customize rule paths, rule filters, skip notes, and timeouts via `plugin.config` using `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs` (default `120000`).

See [Configuration & Rules Reference](docs/configuration.md) for the full option matrix and all 7 rule definitions.

## Security Boundaries, Permissions & Known Limitations

- **Offline & read-only**: `network: false`, `writes: []`, `external: []`. All checks run locally in memory without network calls or file writes.
- **Table-only visibility**: Cannot compare against the original tender document to detect omitted clauses or subtle misquotes.
- **Soft lexical overlap**: `TE-003` uses term overlap only; concise paraphrasing may trigger review notices that require human judgment.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package manager**: `pnpm@11.28.5`

## Extensions & Advanced Usage

- **Enable category validation**: Copy `rules/tender-extract.yaml`, populate `TE-004`'s `values` with your organization's clause categories, and pass the file via `rulesFile`.
- **Tune overlap sensitivity**: Adjust `minShared` on `TE-003` to match your team's summarization style.

## FAQ

**Why does `（略）` not trigger the `TE-007` placeholder check?**
Bid teams routinely use `（略）` to omit irrelevant portions of long tender clauses, so it is intentionally excluded from the placeholder vocabulary to prevent noisy false positives.

**Why is `TE-004` skipped out of the box?**
Clause taxonomies differ across procurement teams. Leaving `values` empty by default avoids enforcing an arbitrary taxonomy until you supply your own list.

## Ecosystem & Interoperability

`dsh-tender-extract` belongs to the PerryLink DeepSeek Harness plugin family and pairs with `dsh-tender-matrix`, `dsh-bid-qual-check`, and `dsh-bid-ca-precheck` for end-to-end bidding document pre-checks. See the full 99-plugin catalog in [Plugin Family Catalog](docs/family.md).

## Development & License

Run the full local verification suite (typecheck, tests, citation checks, README checks, self-contained check, and lockfile check):

```bash
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
