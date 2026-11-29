## 작업 요약

답하는 동안 화면의 모호도가 "채점 전"에 멈춰 있고, 예전 점수 때문에 남은 질문 목록이 들쭉날쭉하던 문제를 고쳤습니다.
- 채점 범위를 지금 단계와 아직 다 채점되지 않은 지난 단계로 줄여서, 채점 한 번에 걸리는 시간을 약 40% 줄였습니다.
- 화면에는 최신 답이 반영되기 전이면 "채점 중"으로 보입니다.
- 남은 질문에는 그 단계의 답을 모두 반영해 채점한 항목만 올라갑니다.

## 변경 전후

같은 아이디어로 질문마다 6초 동안 읽고 첫 선택지를 고르는 식으로, 미리보기까지 23문항을 진행했습니다(1272×875).

| 전 | 후 |
| --- | --- |
| ![핵심 단계 - 전](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/19/evidence/before/interview-core.webp) | ![핵심 단계 - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/19/evidence/after/interview-core.webp) |
| ![사람 단계 - 전](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/19/evidence/before/interview-person.webp) | ![사람 단계 - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/19/evidence/after/interview-person.webp) |

빨간 박스는 모호도 패널과 남은 질문입니다.
- 핵심 단계 화면에서 before는 장면 단계 채점이 끝나기 전의 예전 점수로 장면 항목 3개를 남은 질문에 올렸습니다.
- after는 장면 단계 채점이 끝날 때까지 올리지 않고, 패널에 "채점 중"을 보여 줍니다.

## 수치 비교 (1회 측정)

| 지표 | 전 | 후 | 변화 |
| --- | ---: | ---: | ---: |
| 화면이 "채점 전"만 보여 준 답 | 10 / 23 | 0 / 23 | **-100%** |
| 채점 한 번 걸린 시간 중앙값 (ms) | 12,463 | 7,436 | **-40%** |
| 진행 중 남은 질문에서 항목이 사라진 횟수 | 9 | 0 | **-100%** |
| 총 문항 수 | 23 | 23 | 0 |

- 측정 방식: 질문당 6초, Claude 응답 속도에 따라 흔들리는 1회 측정입니다.
- 원본 기록: `.issue/19/evidence/{before,after}/scenario.json`, `.issue/19/evidence/score-call-ms.txt`
- 남은 질문 정리 시점: after에서는 확인 단계의 마지막 전체 채점 때 한 번만 정리됐습니다(5개가 빠짐).

## 변경 파일

- `lib/engine.ts`
  - `scoredQa`, `settled()`, `scoreStages()` 추가
  - `remaining()`이 채점이 끝난 단계만 미달로 판정
  - `back()`이 `scoredQa`도 정리
- `lib/interview.ts`
  - 채점 항목을 `scoreStages()`로 한정(확인 단계는 전체)
  - 채점한 단계의 답 수를 `scoredQa`에 기록
- `app/page.tsx`: 모호도 패널에 "채점 중" 표시
- `lib/engine.test.ts`: 테스트 3개 추가

## 검증

- `npm test` 14/14, `npx tsc --noEmit`, `npm run build` 통과
- 위 시나리오를 전후 각각 1회 진행

## 남은 이슈

- **단계 조기 통과는 확인하지 못했습니다(미측정).** 두 번 모두 0.8을 넘긴 단계가 없어서 모든 단계가 4문항을 채웠습니다. 첫 선택지만 고르는 답이 막연해서 점수가 낮게 나온 것으로 보입니다. 통과 규칙 자체는 기존 단위 테스트가 검증합니다.
- **채점 속도:** 채점이 약 7초 걸려서 사람이 답하는 속도(약 7초)와 비슷합니다. 그래서 화면은 대부분 "채점 중"으로 보이고, 점수는 답 1~2개 늦게 갱신됩니다. 더 줄이려면 채점에 더 빠른 모델을 쓰는 방법이 있습니다(품질과의 맞교환이라 별도 판단이 필요합니다).
- **다른 단계 답으로 점수가 오르는 경우:** 지난 단계 항목은 단계를 떠날 때의 점수로 남은 질문에 올라갑니다. 뒤 단계 답 덕분에 좋아지는 항목은 확인 단계의 마지막 전체 채점 때 정리됩니다.
