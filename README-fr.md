# dsh-tender-extract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Présentation

`dsh-tender-extract` est un plugin DeepSeek Harness hors ligne et en lecture seule destiné à auditer les tableaux d'extraction de clauses d'appels d'offres. Via l'outil `tender_extract` et un jeu de règles YAML versionné (`TE-001`–`TE-007`), il vérifie les références de source, la conservation du texte brut, le recouvrement lexical entre exigences résumées et texte brut, les catégories, l'unicité des numéros de séquence, les en-têtes et les espaces réservés de modèle.

![Carte outil dsh-tender-extract](docs/assets/dsh-tender-extract-tool-card-2026-12-13.png)

> **Périmètre et limite juridique** : Toutes les règles livrées sont plafonnées à `warn`/`info`. Le plugin n'inspecte que le tableau d'extraction et ne le compare pas au dossier d'appel d'offres original ; il ne garantit donc ni l'exhaustivité ni la fidélité mot à mot. `TE-003` reste un signal faible destiné à la revue humaine.

## Démarrage rapide

1. Installez le plugin :

```bash
dsh plugin --profile <name> add dsh-tender-extract
```

### Premier essai après installation

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Exemple inclus : `samples/quickstart/input/TE-001-unsafe.json`)*

2. Exécutez le script d'exemple depuis la racine du dépôt :

```bash
node samples/quickstart/run.mjs --check
```

3. Sortie attendue sur `samples/quickstart/input/TE-001-unsafe.json` :

```text
tender_extract: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Résultat du démarrage rapide](docs/assets/quickstart.png)

## Fonctionnalités clés

- **Complétude des sources et textes bruts (`TE-001`, `TE-002`, `TE-006`)** : Contrôle les en-têtes projet/fichier source ainsi que `sourceRef` et `rawText` sur chaque ligne.
- **Indicateur de recouvrement lexical (`TE-003`)** : Compte les termes partagés entre l'exigence résumée et `rawText` (`minShared: 2` par défaut) pour signaler les lignes à vérifier.
- **Catégories, unicité et espaces réservés (`TE-004`, `TE-005`, `TE-007`)** : Prend en charge une taxonomie propre (vide par défaut, donc `skipped`), vérifie l'unicité de `seq` et signale les espaces réservés dans `rawText` en excluant `（略）`.

## Fonctionnement

![Flux de travail dsh-tender-extract](docs/assets/dsh-tender-extract-flow-v5-light.svg)

1. Lit le tableau JSON via `file` ou `material` en ligne et charge les règles YAML.
2. Évalue les 7 règles ligne par ligne en consignant ligne, champ et règle.
3. Retourne `issueCount`, `summary` (`error`/`warn`/`info`), `skippedCount` et la liste des écarts.

## Commandes, outils et interface

Enregistre un outil en lecture seule dans DeepSeek Harness, sans sous-commande CLI ni interface web :

| Outil | Rôle | Paramètres clés |
| :--- | :--- | :--- |
| `tender_extract` | Audite la complétude et la cohérence lexicale d'un tableau d'extraction de clauses | `file` ou `material` (un requis) ; optionnels `rulesFile`, `only` |

## Configuration

Personnalisez `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` et `timeoutMs` (`120000` par défaut) via `plugin.config`. Voir [Référence de configuration et règles](docs/configuration.md).

## Sécurité, permissions et limites connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []`. Aucun appel réseau ni modification de fichier.
- **Portée limitée au tableau** : Ne compare pas avec le document d'appel d'offres original.
- **Recouvrement lexical souple** : `TE-003` peut signaler des reformulations concises à valider manuellement.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`

## Extensions et usage avancé

- **Activer le contrôle des catégories** : Copiez `rules/tender-extract.yaml`, renseignez `values` sur `TE-004` et passez le fichier via `rulesFile`.
- **Ajuster la sensibilité** : Modifiez `minShared` sur `TE-003` selon les habitudes de synthèse de l'équipe.

## FAQ

**Pourquoi `（略）` ne déclenche-t-il pas `TE-007` ?**
Il sert couramment à omettre des passages hors sujet dans les extraits de clauses et est exclu volontairement pour limiter les faux positifs.

**Pourquoi `TE-004` est-il `skipped` par défaut ?**
Chaque organisation utilise sa propre classification ; la règle s'active dès que `values` est renseigné.

## Écosystème et interopérabilité

`dsh-tender-extract` fait partie de la famille de plugins DeepSeek Harness de PerryLink et se combine avec `dsh-tender-matrix`, `dsh-bid-qual-check` et `dsh-bid-ca-precheck`. Catalogue complet dans [Catalogue des plugins](docs/family.md).

## Développement et licence

Lancez la suite de vérification locale :

```bash
pnpm run check
```

Distribué sous licence [Apache-2.0](LICENSE).
