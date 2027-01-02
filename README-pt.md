# dsh-tender-extract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline e somente leitura

## Visão geral

`dsh-tender-extract` é um plugin offline e somente leitura para DeepSeek Harness voltado à verificação de tabelas de extração de cláusulas de editais. Por meio da ferramenta `tender_extract` e de regras YAML versionadas (`TE-001`–`TE-007`), valida citações de origem, preservação do texto original, sobreposição lexical entre requisitos resumidos e texto original, categorias, unicidade de sequência, cabeçalhos e placeholders de modelo.

![Cartão de ferramenta dsh-tender-extract](docs/assets/dsh-tender-extract-tool-card-2026-12-13.png)

> **Escopo e limite legal**: Todas as regras integradas têm severidade máxima `warn`/`info`. Como o plugin lê apenas a tabela de extração, não compara com o edital original nem comprova ausência de omissões. `TE-003` é apenas um alerta suave para revisão humana.

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-tender-extract
```

### Primeiro teste após instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Amostra incluída: `samples/quickstart/input/TE-001-unsafe.json`)*

2. Execute o script de amostra na raiz do repositório:

```bash
node samples/quickstart/run.mjs --check
```

3. Saída esperada para `samples/quickstart/input/TE-001-unsafe.json`:

```text
tender_extract: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Resultado do início rápido](docs/assets/quickstart.png)

## Principais recursos

- **Integridade de origem e texto original (`TE-001`, `TE-002`, `TE-006`)**: Verifica cabeçalhos de projeto/arquivo e o preenchimento de `sourceRef` e `rawText` em cada linha.
- **Alerta de sobreposição lexical (`TE-003`)**: Conta termos em comum entre o requisito resumido e `rawText` (padrão `minShared: 2`) para sinalizar linhas que merecem revisão.
- **Categorias, unicidade e placeholders (`TE-004`, `TE-005`, `TE-007`)**: Suporta vocabulários próprios de categoria (vazio por padrão, reportando `skipped`), verifica `seq` único e detecta placeholders em `rawText` ignorando `（略）`.

## Como funciona

![Fluxo de trabalho dsh-tender-extract](docs/assets/dsh-tender-extract-flow-v5-light.svg)

1. Recebe a tabela JSON por caminho `file` ou `material` inline e carrega o arquivo YAML de regras.
2. Avalia as 7 regras linha a linha, registrando linha, campo e referência da regra.
3. Retorna `issueCount`, `summary` (`error`/`warn`/`info`), `skippedCount` e achados estruturados.

## Comandos, ferramentas e interface

Registra uma ferramenta somente leitura no DeepSeek Harness, sem subcomandos CLI nem interface web:

| Ferramenta | Finalidade | Parâmetros principais |
| :--- | :--- | :--- |
| `tender_extract` | Audita integridade e consistência lexical de tabelas de extração de cláusulas | `file` ou `material` (um obrigatório); opcionais `rulesFile`, `only` |

## Configuração

Personalize `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs` (padrão `120000`) via `plugin.config`. Veja [Referência de configuração e regras](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`. Nenhuma chamada de rede ou alteração de arquivo.
- **Visibilidade restrita à tabela**: Não compara contra o edital completo original.
- **Sobreposição lexical suave**: `TE-003` pode sinalizar paráfrases válidas para conferência manual.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (modo PTC padrão de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`

## Extensões e uso avançado

- **Ativar validação de categorias**: Copie `rules/tender-extract.yaml`, preencha `values` em `TE-004` e informe via `rulesFile`.
- **Ajustar sensibilidade**: Altere `minShared` em `TE-003` conforme o estilo de resumo da equipe.

## FAQ

**Por que `（略）` não dispara `TE-007`?**
É amplamente usado para omitir trechos irrelevantes em extratos de editais e foi excluído intencionalmente para evitar falsos positivos.

**Por que `TE-004` vem como `skipped` por padrão?**
Cada equipe usa categorias próprias; `values` vem vazio e é ativado assim que configurado.

## Ecossistema e interoperabilidade

`dsh-tender-extract` integra a família de plugins DeepSeek Harness da PerryLink e atua em conjunto com `dsh-tender-matrix`, `dsh-bid-qual-check` e `dsh-bid-ca-precheck`. Veja o catálogo em [Catálogo de plugins](docs/family.md).

## Desenvolvimento e licença

Execute a verificação local completa:

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).
