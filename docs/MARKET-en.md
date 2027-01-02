# Tender Clause Extract Check (`dsh-tender-extract`)

An offline, read-only DeepSeek Harness plugin for bid teams, tendering agencies, and commercial reviewers. Using the `tender_extract` tool and a versioned YAML rule pack (`TE-001` through `TE-007`), it audits tender-document clause extraction tables row by row for source citations, raw-text retention, lexical overlap, category vocabularies, unique sequence numbers, headers, and template placeholders—surfacing differences only, never a legal verdict.

## Key Capabilities

- **Header, citation & raw-text completeness (`TE-001`, `TE-002`, `TE-006`)**: Verifies project and source-file headers plus `sourceRef` and `rawText` on every row.
- **Soft lexical overlap prompt (`TE-003`)**: Counts shared terms between the distilled requirement and `rawText` (default `minShared: 2`) to flag low-overlap rows for human review.
- **Category checks, sequence uniqueness & placeholder guard (`TE-004`, `TE-005`, `TE-007`)**: Supports organization-defined clause taxonomies (empty by default, reporting explicit `skipped`), enforces unique `seq` values, and flags leftover template placeholders while intentionally ignoring `（略）`.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-tender-extract
```

Try this first in chat:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

Bundled sample: `samples/quickstart/input/TE-001-unsafe.json` (expected: `1 issue(s)` — `error 0, warn 1, info 0`, `skipped: 1`).

## Security & Scope

- **Offline & read-only**: `network: false`, `writes: []`, `external: []`. No uploads, no source-file edits.
- **Extraction-table scope only**: Does not compare against the original tender document; all bundled rules cap at `warn`/`info`.
- **Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1`.
