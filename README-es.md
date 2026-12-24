# dsh-tender-extract

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Português](README-pt.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,170** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-tender-extract); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-tender-extract` es un plugin local sin conexión y de solo lectura para DeepSeek Harness orientado a comprobar tablas de extracción de cláusulas de licitación. A través de la herramienta `tender_extract`, valida citas de origen, conservación literal del texto fuente, superposición léxica entre requisitos resumidos y texto original, vocabularios de categorías, unicidad de secuencia, cabeceras y marcadores de plantilla frente a un conjunto de reglas YAML versionado.

![dsh-tender-extract tool card](docs/assets/dsh-tender-extract-tool-card-2026-12-13.png)

> **Aviso de alcance de auditoría y límite legal**: Este plugin hace referencia a la Ley de Licitaciones de la República Popular China (Enmienda de 2017), con todas las reglas limitadas a `warn` o `info`. Dado que solo inspecciona la tabla de extracción y no el pliego completo, no puede demostrar que no se hayan omitido cláusulas ni que los extractos sean literales. La comprobación de términos compartidos `TE-003` es intencionalmente suave.

## Inicio rápido

1. Instala el plugin:

```bash
dsh plugin --profile <name> add dsh-tender-extract
```

2. Ejecuta la muestra mínima integrada desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs --check
```

3. Con `samples/quickstart/input/TE-001-unsafe.json`, la salida esperada es:

```text
tender_extract: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Quickstart output](docs/assets/quickstart.png)

## Capacidades principales

- **Integridad de fuente y texto original (`TE-001`, `TE-002`, `TE-006`)**: Comprueba que la cabecera declare el proyecto y archivo fuente, y que cada fila registre `sourceRef` y `rawText`.
- **Aviso de superposición léxica (`TE-003`)**: Cuenta términos compartidos entre el requisito resumido y `rawText` (predeterminado `minShared: 2`) para señalar filas con baja coincidencia.
- **Categorías, unicidad de secuencia y marcadores (`TE-004`, `TE-005`, `TE-007`)**: Admite vocabularios organizativos (vacío por defecto → `skipped`), comprueba valores `seq` únicos y detecta marcadores de plantilla excluyendo `（略）`.

## Cómo funciona

![dsh-tender-extract workflow](docs/assets/dsh-tender-extract-flow-v5-light.svg)

1. Acepta una tabla de extracción JSON mediante ruta `file` o `material` en línea junto con el archivo YAML de reglas.
2. Evalúa las 7 reglas fila por fila, registrando ubicaciones, campos y referencias.
3. Devuelve recuentos estructurados (`issueCount`, `summary`, `skippedCount`) y hallazgos detallados.

## Comandos, herramientas e interfaz

Este plugin registra una herramienta de solo lectura en DeepSeek Harness y no proporciona subcomandos CLI ni interfaz web:

| Herramienta | Propósito | Parámetros clave |
| :--- | :--- | :--- |
| `tender_extract` | Audita tablas de extracción de cláusulas de licitación para integridad y coherencia léxica | `file` o `material` (uno obligatorio); opcionales `rulesFile`, `only` |

## Configuración

Personaliza rutas de reglas, filtros, notas de omisión y tiempos límite mediante `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs` (predeterminado `120000`).

Consulta [Configuration & Rules Reference](docs/configuration.md) para ver la matriz completa de opciones y las 7 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`. Todo se ejecuta localmente en memoria sin red ni escritura de archivos.
- **Visibilidad limitada a la tabla**: No puede compararse con el documento original del pliego para detectar cláusulas omitidas.
- **Superposición léxica suave**: `TE-003` solo compara términos; paráfrasis concisas pueden generar avisos para revisión humana.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`

## Extensiones y uso avanzado

- **Habilitar validación de categorías**: Copia `rules/tender-extract.yaml`, rellena `values` de `TE-004` con las categorías de tu organización y pasa el archivo en `rulesFile`.
- **Ajustar sensibilidad**: Modifica `minShared` en `TE-003` según el estilo de resumen de tu equipo.

## Preguntas frecuentes

**¿Por qué `（略）` no activa la comprobación `TE-007`?**  
Los equipos de licitación suelen usar `（略）` para omitir partes irrelevantes de cláusulas largas, por lo que se excluye intencionalmente para evitar falsos positivos.

**¿Por qué `TE-004` se omite por defecto?**  
Las taxonomías varían entre equipos; dejar `values` vacío evita imponer una lista arbitraria hasta que configures la tuya.

## Ecosistema e interoperabilidad

`dsh-tender-extract` pertenece a la familia PerryLink y se combina con `dsh-tender-matrix`, `dsh-bid-qual-check` y `dsh-bid-ca-precheck`. Consulta el catálogo de 99 plugins en [Plugin Family Catalog](docs/family.md).

## Desarrollo y licencia

Ejecuta la suite local de verificación completa:

```bash
pnpm run check
```

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
