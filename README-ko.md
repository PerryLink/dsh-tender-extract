# dsh-tender-extract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인

## 개요

`dsh-tender-extract`는 입찰서 조항 발췌표를 점검하는 오프라인 읽기 전용 DeepSeek Harness 플러그인입니다. `tender_extract` 도구와 버전 관리되는 YAML 규칙(`TE-001`–`TE-007`)을 통해 조항 출처, 원문 보존, 요약 요구사항과 원문 간 어휘 연관성, 분류 목록, 일련번호 유일성, 헤더 정보, 템플릿 자리표시자를 행 단위로 검사하고 구조화된 차이 목록을 반환합니다.

![dsh-tender-extract 도구 카드](docs/assets/dsh-tender-extract-tool-card-2026-12-13.png)

> **점검 범위 및 법적 경계**: 본 플러그인은 중화인민공화국 입찰법(2017 개정)을 참고하며 모든 기본 규칙의 심각도는 `warn`/`info`로 제한됩니다. 발췌표 자체만 검사하므로 입찰서 원본과 대조해 누락 여부나 원문 일치를 보장할 수 없습니다. `TE-003` 공통어 점검은 의도적으로 약한 알림으로 설계되어 수동 검토를 돕는 용도입니다.

## 빠른 시작

1. 플러그인 설치:

```bash
dsh plugin --profile <name> add dsh-tender-extract
```

### 설치 후 첫 테스트 문장

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(내장 샘플: `samples/quickstart/input/TE-001-unsafe.json`)*

2. 저장소 루트에서 내장 샘플 스크립트 실행:

```bash
node samples/quickstart/run.mjs --check
```

3. `samples/quickstart/input/TE-001-unsafe.json` 기준 예상 출력:

```text
tender_extract: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![빠른 시작 실행 결과](docs/assets/quickstart.png)

## 핵심 기능

- **출처 및 원문 완전성 점검 (`TE-001`, `TE-002`, `TE-006`)**: 헤더의 프로젝트·출처 파일 선언과 각 행의 `sourceRef`, `rawText` 기재 여부를 확인합니다.
- **요약 요구사항 어휘 연관 알림 (`TE-003`)**: 요약 요구사항과 `rawText`의 공통어 수(기본 `minShared: 2`)를 계산해 겹침이 낮은 행을 검토 대상으로 표시합니다.
- **분류 검증·일련번호 중복·자리표시자 차단 (`TE-004`, `TE-005`, `TE-007`)**: 기관별 분류 목록(기본 비어 있음, 명시적 `skipped`), `seq` 유일성, `rawText` 내 템플릿 자리표시자(`（略）` 제외)를 점검합니다.

## 동작 원리

![dsh-tender-extract 워크플로](docs/assets/dsh-tender-extract-flow-v5-light.svg)

1. `file` 경로 또는 인라인 `material` JSON 발췌표와 YAML 규칙 파일을 로드합니다.
2. 7개 규칙을 행 단위로 실행해 행 번호, 필드명, 규칙 근거를 기록합니다.
3. `issueCount`, `summary`(`error`/`warn`/`info`), `skippedCount` 및 세부 항목을 반환합니다.

## 명령어, 도구 및 UI

DeepSeek Harness에 읽기 전용 도구 1개를 등록하며 별도 CLI 하위 명령이나 웹 UI는 없습니다:

| 도구명 | 용도 | 주요 매개변수 |
| :--- | :--- | :--- |
| `tender_extract` | 입찰 조항 발췌표의 완전성과 어휘 연관성 점검 | `file` 또는 `material`(택1 필수), 선택 `rulesFile`, `only` |

## 설정

`plugin.config`에서 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본 `120000`)를 설정할 수 있습니다. 자세한 내용은 [설정 및 규칙 안내](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한사항

- **오프라인·읽기 전용**: `network: false`, `writes: []`, `external: []`. 네트워크 전송이나 원본 파일 수정이 없습니다.
- **발췌표 단독 점검**: 입찰서 원본과 대조하지 않으므로 누락 조항이나 오탈자를 보증하지 못합니다.
- **어휘 겹침 한계**: `TE-003`은 공통어 수만 집계하므로 의역된 항목은 사람이 최종 판단해야 합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`

## 확장 및 고급 사용

- **기관 분류 검증 활성화**: `rules/tender-extract.yaml`을 복사해 `TE-004`의 `values`에 자체 분류 목록을 입력하고 `rulesFile`로 지정하세요.
- **연관 민감도 조정**: 팀 요약 기준에 맞게 `TE-003`의 `minShared` 값을 조정할 수 있습니다.

## FAQ

**왜 `（略）`은 `TE-007` 자리표시자 경고를 발생시키지 않나요?**
입찰 조항 발췌 시 불필요한 문단 생략에 `（略）`이 자주 쓰이므로 오탐을 줄이기 위해 의도적으로 제외했습니다.

**왜 `TE-004`는 기본으로 `skipped` 처리되나요?**
조항 분류 체계가 기관마다 다르므로 기본 `values`를 비워 두고, 사용자 목록 설정 시 자동 활성화되도록 설계했습니다.

## 생태계 및 상호운용성

`dsh-tender-extract`는 PerryLink의 DeepSeek Harness 플러그인 패밀리 소속으로, `dsh-tender-matrix`, `dsh-bid-qual-check`, `dsh-bid-ca-precheck`와 함께 입찰 문서 사전 점검에 활용할 수 있습니다. 전체 목록은 [플러그인 카탈로그](docs/family.md)를 참조하세요.

## 개발 및 라이선스

로컬 전체 검증(타입 검사, 테스트, 인용 검증, README 동기화, 자급자족 검증, 락파일 검증):

```bash
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
