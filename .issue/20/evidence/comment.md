## 작업 요약

채점 프롬프트에 "진짜 모순"의 기준(같은 것을 정하는 질문에 함께 성립할 수 없는 답)과 "확인 단계 답은 최종 결정"이라는 규칙을 넣었습니다.
모순을 `{text, stages}` 로 받아, 확인 단계가 낀 모순은 코드에서 버립니다(`contradictionsOf()`, 테스트 있음). Pre-PRD 결정 작성에도 확인 답 우선을 지시했습니다.

## 재현 시나리오 전후 (트레이너가 가장 힘듦 + 회원 먼저, 각 2회)

| | 전 1회 | 전 2회 | 후 1회 | 후 2회 |
| --- | --- | --- | --- | --- |
| 확인 단계 질문 | 트레이너 vs 회원 모순 질문 3개 | 트레이너 vs 회원 모순 질문 3개 | 출퇴근길 예약 시점(점수 낮은 항목) 1개 | 출퇴근길 예약 시점(점수 낮은 항목) 1개 |
| 저장된 contradictions | **4건** | **4건** | **0건** | **0건** |
| 남은 질문 중 모순 | 4개 | 4개 | 0개 | 0개 |
| 확인 단계 점수(5.0) | **0** | **0** | **1** | **1** |

전 1회 contradictions 예: "[사람] 단계에서는 회원을 먼저 … [확인] 단계에서는 트레이너를 먼저 챙기겠다고 답이 바뀌었습니다", "트레이너를 먼저 챙기겠다고 했지만 … 회원이 쓰는 화면 중심입니다" — 확인 답을 앞 답과 다시 비교한 가짜 모순입니다.

| 전 (1회) | 후 (1회) |
| --- | --- |
| ![확인된 결정 - 전](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/20/evidence/before/confirm-run1.webp) | ![확인된 결정 - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/20/evidence/after/confirm-run1.webp) |

<details><summary>2회차 캡처</summary>

| 전 (2회) | 후 (2회) |
| --- | --- |
| ![확인된 결정 - 전 2회](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/20/evidence/before/confirm-run2.webp) | ![확인된 결정 - 후 2회](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/20/evidence/after/confirm-run2.webp) |

</details>

빨간 박스가 확인된 결정 표와 남은 질문입니다. 전에는 남은 질문에 "모순:" 4개가 붙고, 후에는 사라졌습니다.

## 진짜 모순 시나리오 (후만 2회)

장면 "누르면 바로 확정" ↔ 핵심 "트레이너가 하나하나 승인해야 확정"으로 같은 것(예약 확정 방식)에 다른 답을 넣었습니다.

- 2회 모두 확인 단계 첫 질문이 이 모순을 물었습니다("예약이 언제 확정되면 좋을까요?").
- "누르면 바로 확정"으로 답한 뒤 contradictions 0건, 5.0 = 1, 남은 질문에 모순 없음.
- 확인된 결정 첫 줄이 "회원이 누르면 바로 확정(트레이너 승인 없음)"이고, 이유에 "앞 답 대신 확인 단계 답을 따름"이라고 적혔습니다.

![진짜 모순 - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/20/evidence/after/real-contradiction-run1.webp)

## 변경 파일

- `lib/interview.ts` — `score()` 모순 지시·스키마, `applyScores`, `writeDoc` decisions 지시
- `lib/engine.ts` — `Found`, `contradictionsOf()`
- `lib/engine.test.ts` — `contradictionsOf`·남은 질문·5.0 점수 테스트

## 검증

- `npm test`(12개 통과) / `npx tsc --noEmit` / `npm run build` 통과
- 시나리오는 API로 자동 진행(답 고정), 미리보기는 1440 폭 캡처. 원본 JSON·로그는 `.issue/20/evidence/{before,after}/`

## 남은 이슈

- LLM 판정이라 2회 측정입니다. 확인 답과 무관한 앞 단계끼리의 모순을 확인 답으로 정리한 뒤 모델이 말만 바꿔 다시 적으면 코드에서는 걸러지지 않습니다(프롬프트 규칙에 의존). 이번 4회에서는 나오지 않았습니다.
- 진짜 모순 시나리오의 "전" 측정은 하지 않았습니다.
- 후에도 남은 질문에 "문제: 그 방법이 왜 불편한가" 같은 항목이 남는 것은 채점 지연 문제로 #19 범위입니다.
- #19 와 합칠 때 `lib/interview.ts`·`lib/engine.test.ts` 의 import 줄과 테스트 끝부분이 겹칩니다(양쪽을 합치면 되는 단순 충돌).
