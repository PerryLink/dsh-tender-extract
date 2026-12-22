# dsh-tender-extract 配置与规则参考

本文件收录 `dsh-tender-extract` 的完整配置项、工具输入参数与出厂规则清单（`rules/tender-extract.yaml`）。

## 插件配置（`plugin.config`）

| 键名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `rulesFile` | `string` | `rules/tender-extract.yaml` | 自定义规则文件（YAML）的相对或绝对路径，用于配置本机构条款类别清单或调整共同词阈值。 |
| `disabledRules` | `string[]` | `[]` | 按规则 ID 停用指定出厂规则（例如 `["TE-007"]`）。 |
| `onlyRules` | `string[]` | `[]` | 仅运行列表内的规则 ID；为空数组时运行全部未停用规则。 |
| `skipNotes` | `Record<string, string>` | `{}` | 为已跳过或停用的规则附加人工说明，原样透传到结构化报告中。 |
| `timeoutMs` | `number` | `120000` | 单次工具调用的超时上限（毫秒）。 |

## 工具参数（`tender_extract`）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `file` | `string` | 与 `material` 二选一 | 待核对的招标文件条款摘录表 JSON 文件路径。 |
| `material` | `object \| string` | 与 `file` 二选一 | 直接内联传入的摘录表 JSON 对象或 JSON 字符串。 |
| `rulesFile` | `string` | 否 | 单次调用临时指定的规则文件路径，优先级高于 `plugin.config.rulesFile`。 |
| `only` | `string[]` | 否 | 单次调用仅执行的规则 ID 子集。 |

## 出厂规则清单（`rules/tender-extract.yaml`）

参考《中华人民共和国招标投标法》（2017 修正）；全部 7 条出厂规则严重度封顶 `warn` 或 `info`。

| 规则 ID | 级别 | 规则类型 | 核对要点与关键参数 |
| :--- | :--- | :--- | :--- |
| `TE-001` | `warn` | `derived-from-principle` | 核对每条摘录是否填写条款出处（`sourceRef`）。 |
| `TE-002` | `warn` | `derived-from-principle` | 核对每条摘录是否保留招标文件原文（`rawText`）。 |
| `TE-003` | `warn` | `direct` | 核对提炼要求与原文的共同词数是否达到阈值（`minShared`，默认 `2`）；低于阈值时提示人工复核字面关联。 |
| `TE-004` | `info` | `local` | 核对条款类别是否取自本机构配置的枚举清单（`values`）；出厂清单为空，默认进入 `skipped`。 |
| `TE-005` | `warn` | `derived-from-principle` | 核对摘录序号（`seq`）在表内是否唯一。 |
| `TE-006` | `warn` | `derived-from-principle` | 核对表头是否写明项目名称与来源文件。 |
| `TE-007` | `warn` | `derived-from-principle` | 核对原文栏是否残留模板占位符；`（略）` 刻意不列入占位符词表，避免误伤常规节选写法。 |
