# dsh-tender-extract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales schreibgeschütztes Offline-Plugin

## Überblick

`dsh-tender-extract` ist ein schreibgeschütztes Offline-Plugin für DeepSeek Harness zur Prüfung von Ausschreibungs-Klauselauszugstabellen. Über das Tool `tender_extract` und ein versioniertes YAML-Regelwerk (`TE-001`–`TE-007`) prüft es Quellenangaben, Originaltext-Erhalt, Wortüberschneidung zwischen Kurzfassung und Originaltext, Kategorien, eindeutige Laufnummern, Kopfdaten und Vorlagenplatzhalter – rein hinweisend ohne rechtliche Bewertung.

![dsh-tender-extract Tool-Karte](docs/assets/dsh-tender-extract-tool-card-2026-12-13.png)

> **Prüfumfang & rechtliche Abgrenzung**: Alle mitgelieferten Regeln sind auf `warn`/`info` gedeckelt. Da das Plugin nur die Auszugstabelle selbst liest und nicht mit dem vollständigen Original-Ausschreibungstext abgleicht, kann es weder Vollständigkeit noch Wortlauttreue garantieren. `TE-003` ist lediglich ein Hinweis zur manuellen Prüfung.

## Schnellstart

1. Plugin installieren:

```bash
dsh plugin --profile <name> add dsh-tender-extract
```

### Erster Test nach der Installation

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Mitgeliefertes Beispiel: `samples/quickstart/input/TE-001-unsafe.json`)*

2. Beispielskript im Repository-Stammverzeichnis ausführen:

```bash
node samples/quickstart/run.mjs --check
```

3. Erwartete Ausgabe für `samples/quickstart/input/TE-001-unsafe.json`:

```text
tender_extract: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Schnellstart-Ausgabe](docs/assets/quickstart.png)

## Kernfunktionen

- **Quellen- und Originaltext-Vollständigkeit (`TE-001`, `TE-002`, `TE-006`)**: Prüft Projekt-/Quelldatei-Kopfdaten sowie `sourceRef` und `rawText` je Zeile.
- **Lexikalischer Abgleichshinweis (`TE-003`)**: Zählt gemeinsame Begriffe zwischen zusammengefasster Anforderung und `rawText` (Standard `minShared: 2`) zur manuellen Nachprüfung.
- **Kategorien, Eindeutigkeit & Platzhalterschutz (`TE-004`, `TE-005`, `TE-007`)**: Unterstützt eigene Kategorielisten (standardmäßig leer -> `skipped`), prüft eindeutige `seq`-Werte und erkennt Platzhalter in `rawText` (ohne `（略）`).

## Funktionsweise

![dsh-tender-extract Ablaufdiagramm](docs/assets/dsh-tender-extract-flow-v5-light.svg)

1. Liest eine JSON-Auszugstabelle über `file` oder Inline-`material` sowie das YAML-Regelwerk.
2. Wertet alle 7 Regeln zeilenweise aus und erfasst Zeilennummer, Feld und Regelreferenz.
3. Liefert `issueCount`, `summary` (`error`/`warn`/`info`), `skippedCount` und Einzelfunde.

## Befehle, Tools & Oberfläche

Registriert ein schreibgeschütztes Tool in DeepSeek Harness (keine CLI-Unterbefehle oder Web-UI):

| Tool | Zweck | Wichtige Parameter |
| :--- | :--- | :--- |
| `tender_extract` | Prüft Vollständigkeit und lexikalische Konsistenz von Klauselauszugstabellen | `file` oder `material` (eines erforderlich); optional `rulesFile`, `only` |

## Konfiguration

Über `plugin.config` lassen sich `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs` (Standard `120000`) anpassen. Details siehe [Konfigurations- und Regelreferenz](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & schreibgeschützt**: `network: false`, `writes: []`, `external: []`. Keine Netzwerkaufrufe, keine Dateiänderungen.
- **Nur Tabellenkontext**: Kein Abgleich gegen das Original-Ausschreibungsdokument.
- **Weicher Wortabgleich**: `TE-003` kann prägnante Paraphrasen zur manuellen Prüfung markieren.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (Standard-PTC-Modus ab `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`

## Erweiterungen & fortgeschrittene Nutzung

- **Kategorieprüfung aktivieren**: `rules/tender-extract.yaml` kopieren, `values` in `TE-004` befüllen und über `rulesFile` einbinden.
- **Empfindlichkeit anpassen**: `minShared` in `TE-003` an den Zusammenfassungsstil des Teams anpassen.

## FAQ

**Warum löst `（略）` keine `TE-007`-Warnung aus?**
`（略）` dient bei Klauselauszügen regelmäßig zum Auslassen irrelevanter Textteile und ist bewusst ausgeschlossen, um Fehlalarme zu vermeiden.

**Warum wird `TE-004` standardmäßig übersprungen (`skipped`)?**
Kategorien unterscheiden sich je Organisation; sobald `values` gepflegt ist, wird die Regel automatisch aktiv.

## Ökosystem & Interoperabilität

`dsh-tender-extract` gehört zur PerryLink-Plugin-Familie für DeepSeek Harness und ergänzt `dsh-tender-matrix`, `dsh-bid-qual-check` sowie `dsh-bid-ca-precheck`. Vollständige Übersicht im [Plugin-Katalog](docs/family.md).

## Entwicklung & Lizenz

Lokale Vollprüfung ausführen:

```bash
pnpm run check
```

Veröffentlicht unter der [Apache-2.0](LICENSE)-Lizenz.
