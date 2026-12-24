# dsh-tender-extract

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,170** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-tender-extract); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-tender-extract` é um plugin offline e somente leitura para DeepSeek Harness voltado à verificação de tabelas de extração de cláusulas de editais. Por meio da ferramenta `tender_extract`, valida citações de origem, retenção literal do texto fonte, sobreposição lexical entre requisitos resumidos e texto original, vocabulários de categoria, unicidade de sequência, cabeçalhos e marcadores de modelo contra um conjunto YAML versionado.

![dsh-tender-extract tool card](docs/assets/dsh-tender-extract-tool-card-2026-12-13.png)

> **Aviso de escopo e limite legal**: Este plugin referencia a Lei de Licitações da República Popular da China (Emenda de 2017), com todas as regras limitadas a `warn` ou `info`. Como inspeciona apenas a tabela de extração e não o edital completo, não pode provar que nenhuma cláusula foi omitida ou que os trechos são literais. A checagem de termos compartilhados `TE-003` é intencionalmente branda.

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-tender-extract
```

2. Execute a amostra mínima a partir da raiz do repositório:

```bash
node samples/quickstart/run.mjs --check
```

3. Com `samples/quickstart/input/TE-001-unsafe.json`, a saída esperada é:

```text
tender_extract: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Quickstart output](docs/assets/quickstart.png)

## Recursos principais

- **Completude de origem e texto bruto (`TE-001`, `TE-002`, `TE-006`)**: Verifica se o cabeçalho declara projeto e arquivo fonte, e se cada linha registra `sourceRef` e `rawText`.
- **Alerta de sobreposição lexical (`TE-003`)**: Conta termos compartilhados entre o requisito resumido e `rawText` (padrão `minShared: 2`) para sinalizar linhas com baixa coincidência.
- **Categorias, unicidade e marcadores (`TE-004`, `TE-005`, `TE-007`)**: Suporta vocabulários organizacionais (vazio por padrão → `skipped`), confere valores `seq` únicos e detecta marcadores excluindo `（略）`.

## Como funciona

![dsh-tender-extract workflow](docs/assets/dsh-tender-extract-flow-v5-light.svg)

1. Aceita tabela JSON via `file` ou `material` embutido, junto ao arquivo YAML de regras.
2. Avalia as 7 regras linha por linha, registrando localizações, campos e referências.
3. Retorna contagens estruturadas (`issueCount`, `summary`, `skippedCount`) e achados detalhados.

## Comandos, ferramentas e interface

Este plugin registra uma ferramenta somente leitura no DeepSeek Harness e não fornece subcomandos CLI ou interface web:

| Ferramenta | Finalidade | Parâmetros principais |
| :--- | :--- | :--- |
| `tender_extract` | Audita tabelas de extração de cláusulas de editais quanto à completude e consistência lexical | `file` ou `material` (um obrigatório); opcionais `rulesFile`, `only` |

## Configuração

Personalize caminhos de regras, filtros, notas de omissão e tempos limite via `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs` (padrão `120000`).

Consulte [Configuration & Rules Reference](docs/configuration.md) para a matriz completa de opções e as 7 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`. Tudo roda localmente em memória sem rede ou gravações.
- **Visibilidade restrita à tabela**: Não compara contra o edital original para detectar cláusulas omitidas.
- **Sobreposição lexical branda**: `TE-003` usa apenas sobreposição de termos; paráfrases concisas podem gerar alertas para revisão humana.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`

## Extensões e uso avançado

- **Ativar validação de categorias**: Copie `rules/tender-extract.yaml`, preencha `values` de `TE-004` com as categorias da sua organização e aponte via `rulesFile`.
- **Ajustar sensibilidade**: Modifique `minShared` em `TE-003` conforme o estilo de resumo da equipe.

## Perguntas frequentes

**Por que `（略）` não aciona a verificação `TE-007`?**  
Equipes de licitação costumam usar `（略）` para omitir trechos irrelevantes de cláusulas longas, então o termo é excluído intencionalmente para evitar falsos positivos.

**Por que `TE-004` é ignorado por padrão?**  
As taxonomias variam entre equipes; deixar `values` vazio evita impor uma lista arbitrária até que você informe a sua.

## Ecossistema e interoperabilidade

`dsh-tender-extract` pertence à família PerryLink e combina com `dsh-tender-matrix`, `dsh-bid-qual-check` e `dsh-bid-ca-precheck`. Veja o catálogo de 99 plugins em [Plugin Family Catalog](docs/family.md).

## Desenvolvimento e licença

Execute a suíte local completa de verificação:

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
