# dsh-tender-extract

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,170**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-tender-extract)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-tender-extract` 是面向招标文件条款摘录表的 DeepSeek Harness 纯离线核对插件，通过 `tender_extract` 工具按版本化 YAML 规则库检查摘录表的条款出处、原文留存、提炼要求与原文的字面关联、类别清单、序号唯一性、表头信息与模板占位符，并输出可定位的结构化差异清单。

![dsh-tender-extract 工具卡片](docs/assets/dsh-tender-extract-tool-card-2026-12-13.png)

> **核对范围与法律边界声明**：本插件参考《中华人民共和国招标投标法》（2017 修正），全部出厂规则严重度封顶 `warn`/`info`。插件仅能读取摘录表本身，无法与整份招标文件正本比对，因此不能证明未漏摘条款或原文逐字一致。`TE-003` 共同词检查刻意设计为弱提示，同义改写可能拉低共同词数，仅用于提醒人工复核，不断言提炼有误。

## 快速上手

1. 安装插件：

```bash
dsh plugin --profile <name> add dsh-tender-extract
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/TE-001-unsafe.json`，零准备直接可测)*


2. 在仓库根目录运行自带的最小样例脚本：

```bash
node samples/quickstart/run.mjs --check
```

3. 默认样例读取 `samples/quickstart/input/TE-001-unsafe.json`，预期输出：

```text
tender_extract: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

**首跑对话示例**：*「用 `tender_extract` 核验 `samples/quickstart/input/TE-001-unsafe.json`，检查招标条款摘录的出处、原文留存与提炼词面关联。」*

![快速上手运行效果](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **出处与原文留存核对（`TE-001`、`TE-002`、`TE-006`）**：核对表头项目与来源文件声明，以及每条摘录是否完整填写条款出处（`sourceRef`）与原文（`rawText`）。
- **提炼要求字面关联提示（`TE-003`）**：统计提炼要求与原文的共同词数（`minShared` 默认 `2`），对字面重叠偏低的条目发出复核提示。
- **类别清单、序号去重与占位符拦截（`TE-004`、`TE-005`、`TE-007`）**：支持按本机构枚举值校验条款类别（出厂为空默认 `skipped`），校验摘录序号 `seq` 唯一，并拦截原文栏模板占位符（`（略）` 刻意不误报）。

## 工作原理

![dsh-tender-extract 工作流程图](docs/assets/dsh-tender-extract-flow-v5-light.svg)

1. 接收 `file` 路径或内联 `material` JSON 摘录表，并加载默认或自定义 YAML 规则文件。
2. 逐条执行 7 项规则，记录问题行号、字段名与规则依据。
3. 汇总 `issueCount`、`summary`（`error`/`warn`/`info`）及 `skippedCount` 返回调用方。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，无 CLI 子命令或 Web UI：

| 工具名 | 用途 | 核心参数 |
| :--- | :--- | :--- |
| `tender_extract` | 按规则库核对招标文件条款摘录表完整性与字面关联 | `file` 或 `material`（二选一），可选 `rulesFile`、`only` |

## 配置

通过 `plugin.config` 可自定义规则文件路径、停用或限定规则子集及超时时间。常用配置键：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（默认 `120000`）。

完整配置项与全部 7 条规则参数见 [配置与规则参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **零外联与只读执行**：`network: false`、`writes: []`、`external: []`，全程在本地内存完成解析与比对，不上传标书资料，不修改源文件。
- **不比对招标文件正本**：仅针对传入的摘录表自检，无法发现未录入表格的遗漏条款或正本逐字出入。
- **弱字面关联边界**：`TE-003` 仅统计共同词数，面对高度概括或同义改写可能产生复核提示，需由投标或采购人员人工判断。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`

## 扩展与进阶

- **启用本机构条款类别校验**：复制 `rules/tender-extract.yaml`，在 `TE-004` 的 `values` 中填入本单位分类枚举（如 `["资格条件", "实质性条款", "评分项", "商务条款"]`），再通过 `rulesFile` 指定该文件。
- **调整字面关联灵敏度**：按团队摘录习惯调高或调低 `TE-003` 的 `minShared` 参数。

## FAQ

**为什么 `（略）` 不会触发 `TE-007` 占位符告警？**
标书条款摘录中经常使用 `（略）` 省略与当前审查无关的段落，因此规则刻意未将其纳入模板占位符词表，避免大量误报。

**为什么 `TE-004` 默认被跳过？**
不同采购与投标团队的条款分类口径不同，插件出厂不硬编码固定类别表（`values` 为空），配置本机构词表后自动生效。

## 生态与互操作

`dsh-tender-extract` 属于 PerryLink 维护的 DeepSeek Harness 行业核对插件家族，可与 `dsh-tender-matrix`、`dsh-bid-qual-check`、`dsh-bid-ca-precheck` 串联用于招投标材料全流程预检。完整 99 个插件列表见 [插件家族目录](docs/family.md)。

## 开发与许可证

本地全量验证（类型检查、单元测试、引文校验、README 校验、自包含校验与锁文件校验）：

```bash
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
