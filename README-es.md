# dsh-tender-extract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC por defecto de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local sin conexión y de solo lectura

## Descripción general

`dsh-tender-extract` es un plugin de DeepSeek Harness sin conexión y de solo lectura para auditar tablas de extracción de cláusulas de pliegos de licitación. Mediante la herramienta `tender_extract` y un paquete de reglas YAML versionado (`TE-001`–`TE-007`), verifica citas de origen, conservación del texto original, coincidencia léxica entre requisitos resumidos y texto original, categorías, unicidad de secuencias, encabezados y marcadores de plantilla, devolviendo solo diferencias estructuradas sin emitir dictámenes.

![Tarjeta de herramienta dsh-tender-extract](docs/assets/dsh-tender-extract-tool-card-2026-12-13.png)

> **Alcance y límite legal**: Todas las reglas integradas tienen severidad máxima `warn`/`info`. Como el plugin solo analiza la tabla de extracción y no el pliego original completo, no puede demostrar ausencia de omisiones ni fidelidad literal. `TE-003` es un aviso suave para revisión humana y no afirma un error de extracción.

## Inicio rápido

1. Instala el plugin:

```bash
dsh plugin --profile <name> add dsh-tender-extract
```

### Primera prueba tras instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Muestra incluida: `samples/quickstart/input/TE-001-unsafe.json`)*

2. Ejecuta el script de muestra desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs --check
```

3. Salida esperada sobre `samples/quickstart/input/TE-001-unsafe.json`:

```text
tender_extract: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Resultado de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Integridad de citas y texto original (`TE-001`, `TE-002`, `TE-006`)**: Verifica proyecto y archivo fuente en el encabezado, así como `sourceRef` y `rawText` en cada fila.
- **Aviso de coincidencia léxica (`TE-003`)**: Cuenta términos compartidos entre el requisito resumido y `rawText` (por defecto `minShared: 2`) para señalar filas con baja coincidencia.
- **Categorías, unicidad y marcadores (`TE-004`, `TE-005`, `TE-007`)**: Admite vocabularios propios de categorías (vacío por defecto, reportando `skipped`), verifica unicidad de `seq` y detecta marcadores de plantilla en `rawText` excluyendo `（略）`.

## Cómo funciona

![Flujo de trabajo dsh-tender-extract](docs/assets/dsh-tender-extract-flow-v5-light.svg)

1. Recibe una tabla JSON mediante ruta `file` o `material` en línea y carga las reglas YAML.
2. Evalúa las 7 reglas fila por fila registrando línea, campo y referencia de regla.
3. Devuelve `issueCount`, `summary` (`error`/`warn`/`info`), `skippedCount` y hallazgos detallados.

## Comandos, herramientas e interfaz

Registra una herramienta de solo lectura en DeepSeek Harness, sin subcomandos CLI ni interfaz web:

| Herramienta | Propósito | Parámetros clave |
| :--- | :--- | :--- |
| `tender_extract` | Audita integridad y consistencia léxica en tablas de extracción de cláusulas | `file` o `material` (uno obligatorio); opcionales `rulesFile`, `only` |

## Configuración

Personaliza `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs` (por defecto `120000`) mediante `plugin.config`. Consulta [Referencia de configuración y reglas](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`. Todo se ejecuta en memoria local sin subir ni modificar archivos.
- **Solo visibilidad de tabla**: No compara contra el documento original de licitación.
- **Coincidencia léxica orientativa**: `TE-003` puede marcar paráfrasis válidas para revisión manual.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (modo PTC por defecto de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`

## Extensiones y uso avanzado

- **Activar validación de categorías**: Copia `rules/tender-extract.yaml`, completa `values` en `TE-004` y pásalo en `rulesFile`.
- **Ajustar sensibilidad léxica**: Modifica `minShared` en `TE-003` según el estilo del equipo.

## FAQ

**¿Por qué `（略）` no dispara `TE-007`?**
Se utiliza habitualmente para omitir fragmentos irrelevantes en extractos de pliegos y se excluye deliberadamente para evitar falsos positivos.

**¿Por qué `TE-004` aparece como `skipped` por defecto?**
Cada equipo define su propia taxonomía; `values` viene vacío por defecto y se activa al configurarlo.

## Ecosistema e interoperabilidad

`dsh-tender-extract` forma parte de la familia de plugins DeepSeek Harness de PerryLink y se combina con `dsh-tender-matrix`, `dsh-bid-qual-check` y `dsh-bid-ca-precheck`. Consulta el catálogo en [Catálogo de plugins](docs/family.md).

## Desarrollo y licencia

Ejecuta la verificación local completa:

```bash
pnpm run check
```

Publicado bajo licencia [Apache-2.0](LICENSE).
