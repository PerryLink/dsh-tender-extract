# dsh-tender-extract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛

## 簡介

`dsh-tender-extract` 是面向招標文件條款摘錄表的 DeepSeek Harness 純離線核對外掛，透過 `tender_extract` 工具按版本化 YAML 規則庫檢查摘錄表的條款出處、原文留存、提煉要求與原文的字面關聯、類別清單、序號唯一性、表頭資訊與範本佔位符，並輸出可定位的結構化差異清單。

![dsh-tender-extract 工具卡片](docs/assets/dsh-tender-extract-tool-card-2026-12-13.png)

> **核對範圍與法律邊界聲明**：本外掛參考《中華人民共和國招標投標法》（2017 修正），全部出廠規則嚴重度封頂 `warn`/`info`。外掛僅能讀取摘錄表本身，無法與整份招標文件正本比對，因此不能證明未漏摘條款或原文逐字一致。`TE-003` 共同詞檢查刻意設計為弱提示，同義改寫可能拉低共同詞數，僅用於提醒人工覆核，不斷言提煉有誤。

## 快速上手

1. 安裝外掛：

```bash
dsh plugin --profile <name> add dsh-tender-extract
```

### 裝完後第一句試試

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(內附範例路徑：`samples/quickstart/input/TE-001-unsafe.json`，零準備即可實測)*

2. 在倉庫根目錄執行內附最小範例腳本：

```bash
node samples/quickstart/run.mjs --check
```

3. 預設範例讀取 `samples/quickstart/input/TE-001-unsafe.json`，預期輸出：

```text
tender_extract: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![快速上手運行效果](docs/assets/quickstart.png)

## 核心能力

- **出處與原文留存核對（`TE-001`、`TE-002`、`TE-006`）**：核對表頭專案與來源檔案聲明，以及每條摘錄是否完整填寫條款出處（`sourceRef`）與原文（`rawText`）。
- **提煉要求字面關聯提示（`TE-003`）**：統計提煉要求與原文的共同詞數（`minShared` 預設 `2`），對字面重疊偏低的條目發出覆核提示。
- **類別清單、序號去重與佔位符攔截（`TE-004`、`TE-005`、`TE-007`）**：支援按本機構列舉值校驗條款類別（出廠為空預設 `skipped`），校驗摘錄序號 `seq` 唯一，並攔截原文欄範本佔位符（`（略）` 刻意不誤報）。

## 工作原理

![dsh-tender-extract 工作流程圖](docs/assets/dsh-tender-extract-flow-v5-light.svg)

1. 接收 `file` 路徑或內嵌 `material` JSON 摘錄表，並載入預設或自訂 YAML 規則檔案。
2. 逐條執行 7 項規則，記錄問題行號、欄位名與規則依據。
3. 彙整 `issueCount`、`summary`（`error`/`warn`/`info`）及 `skippedCount` 回傳呼叫方。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具，無 CLI 子命令或 Web UI：

| 工具名 | 用途 | 核心參數 |
| :--- | :--- | :--- |
| `tender_extract` | 按規則庫核對招標文件條款摘錄表完整性與字面關聯 | `file` 或 `material`（二選一），可選 `rulesFile`、`only` |

## 配置

透過 `plugin.config` 可自訂規則檔案路徑、停用或限定規則子集及逾時時間。常用配置鍵：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（預設 `120000`）。

完整配置項與全部 7 條規則參數見 [配置與規則參考](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **零外聯與唯讀執行**：`network: false`、`writes: []`、`external: []`，全程在本地記憶體完成解析與比對，不上傳標書資料，不修改原始檔案。
- **不比對招標文件正本**：僅針對傳入的摘錄表自檢，無法發現未錄入表格的遺漏條款或正本逐字出入。
- **弱字面關聯邊界**：`TE-003` 僅統計共同詞數，面對高度概括或同義改寫可能產生覆核提示，需由投標或採購人員人工判斷。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`

## 擴展與進階

- **啟用本機構條款類別校驗**：複製 `rules/tender-extract.yaml`，在 `TE-004` 的 `values` 中填入本單位分類列舉，再透過 `rulesFile` 指定該檔案。
- **調整字面關聯靈敏度**：按團隊摘錄習慣調高或調低 `TE-003` 的 `minShared` 參數。

## FAQ

**為什麼 `（略）` 不會觸發 `TE-007` 佔位符告警？**
標書條款摘錄中經常使用 `（略）` 省略與當前審查無關的段落，因此規則刻意未將其納入範本佔位符詞表，避免大量誤報。

**為什麼 `TE-004` 預設被略過？**
不同採購與投標團隊的條款分類口徑不同，外掛出廠不硬編碼固定類別表（`values` 為空），配置本機構詞表後自動生效。

## 生態與互操作

`dsh-tender-extract` 屬於 PerryLink 維護的 DeepSeek Harness 行業核對外掛家族，可與 `dsh-tender-matrix`、`dsh-bid-qual-check`、`dsh-bid-ca-precheck` 串聯用於招投標材料全流程預檢。完整外掛列表見 [外掛家族目錄](docs/family.md)。

## 開發與授權

本地全量驗證（型別檢查、單元測試、引文校驗、README 校驗、自包含校驗與鎖檔校驗）：

```bash
pnpm run check
```

本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
