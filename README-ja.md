# dsh-tender-extract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・読み取り専用プラグイン

## 概要

`dsh-tender-extract` は、入札書条項抽出テーブルを検証するオフライン読み取り専用の DeepSeek Harness プラグインです。`tender_extract` ツールとバージョン管理された YAML ルールセット（`TE-001`〜`TE-007`）により、条項出典、原文保持、要約要件と原文の語彙一致度、カテゴリ一覧、連番の一意性、ヘッダー情報、テンプレートプレースホルダーを行単位で点検し、構造化された差分リストを出力します。

![dsh-tender-extract ツールカード](docs/assets/dsh-tender-extract-tool-card-2026-12-13.png)

> **検証範囲と法的境界**：本プラグインは『中華人民共和国入札法』（2017年改正）を参照しており、すべての標準ルールの重大度は `warn`/`info` が上限です。抽出テーブルのみを検査するため、入札書原本との照合や抜粋漏れの有無は保証できません。`TE-003` の共通語チェックは補助的な確認通知であり、言い換えによる低スコアを誤抽出と断定しません。

## クイックスタート

1. プラグインをインストールします：

```bash
dsh plugin --profile <name> add dsh-tender-extract
```

### インストール直後の初回プロンプト

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(同梱サンプル：`samples/quickstart/input/TE-001-unsafe.json`)*

2. リポジトリルートで同梱の最小サンプルスクリプトを実行します：

```bash
node samples/quickstart/run.mjs --check
```

3. `samples/quickstart/input/TE-001-unsafe.json` に対する期待出力：

```text
tender_extract: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![クイックスタート実行例](docs/assets/quickstart.png)

## 主な機能

- **出典・原文の完全性検証（`TE-001`、`TE-002`、`TE-006`）**：プロジェクト名・出典ファイルのヘッダー記載、および各行の `sourceRef` と `rawText` の記入を確認します。
- **語彙一致度の確認通知（`TE-003`）**：要約要件と `rawText` の共通語数（デフォルト `minShared: 2`）を計測し、一致度が低い行を人手確認対象として通知します。
- **カテゴリ検証・連番重複・プレースホルダー検知（`TE-004`、`TE-005`、`TE-007`）**：組織独自のカテゴリ辞書（初期値は空のため明示的に `skipped`）、`seq` の一意性、`rawText` 内の未置換プレースホルダー（`（略）` は除外）を検査します。

## 動作の仕組み

![dsh-tender-extract ワークフロー](docs/assets/dsh-tender-extract-flow-v5-light.svg)

1. `file` パスまたはインライン `material` の JSON 抽出テーブルと YAML ルールファイルを読み込みます。
2. 7 つのルールを行単位で評価し、行番号・フィールド名・ルール根拠を記録します。
3. `issueCount`、`summary`（`error`/`warn`/`info`）、`skippedCount` と明細を返却します。

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツールを 1 つ登録します（CLI サブコマンドや Web UI はありません）：

| ツール名 | 用途 | 主なパラメータ |
| :--- | :--- | :--- |
| `tender_extract` | 入札条項抽出テーブルの完全性と語彙整合性を検査 | `file` または `material`（いずれか必須）、任意で `rulesFile`、`only` |

## 設定

`plugin.config` で `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（デフォルト `120000`）を設定できます。詳細は [設定・ルールリファレンス](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []`。ネットワーク通信や元ファイルの変更は行いません。
- **テーブル単体検査**：入札書原本との突合は行わないため、未記載条項や原文転記ミスは検出できません。
- **語彙一致度の限界**：`TE-003` は共通語数のみを見るため、簡潔な言い換えでも確認通知が出る場合があります。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`

## 拡張と応用

- **カテゴリ検証の有効化**：`rules/tender-extract.yaml` を複製し、`TE-004` の `values` に自社分類を設定して `rulesFile` で指定します。
- **一致感度の調整**：チームの要約方針に合わせて `TE-003` の `minShared` を調整します。

## FAQ

**なぜ `（略）` は `TE-007` で警告されないのですか？**
入札条項の抜粋では無関係箇所の省略に `（略）` が頻繁に使われるため、誤検知を防ぐ目的で意図的に除外しています。

**なぜ `TE-004` は初期状態で `skipped` になるのですか？**
条項分類体系は組織ごとに異なるため、初期状態では `values` を空にし、設定後に自動有効化される設計です。

## エコシステムと連携

`dsh-tender-extract` は PerryLink が保守する DeepSeek Harness プラグイン群の一員であり、`dsh-tender-matrix`、`dsh-bid-qual-check`、`dsh-bid-ca-precheck` と連携して入札書類の事前点検を行えます。全一覧は [プラグインカタログ](docs/family.md) を参照してください。

## 開発とライセンス

ローカル検証スイート（型チェック、テスト、引用検証、README 同期検証、自己完結検証、ロックファイル検証）：

```bash
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスの下で公開されています。
