## 작업 요약

인터뷰를 한 화면에 질문 하나만 두는 흐름으로 바꿨습니다. 질문이 화면 제목이 되고, 선택지는 폭을 꽉 채운 목록입니다. 잘 모르겠어요와 이전은 하단 고정 줄에 있습니다. 미리보기는 하단 고정 "이 내용으로 확정" 버튼으로 스크롤 없이 확정합니다. 남은 질문은 문서 안에만 한 번 나옵니다. 서체는 Pretendard 하나로, 색은 이슈의 토큰으로 바꿨습니다.

구현 커밋: 67f2597, 리뷰 반영 bd1e3c3 (브랜치 `feat/21-one-question-flow`)

리뷰 반영(bd1e3c3):
- "잘 모르겠어요"는 하단 고정 버튼 하나만 남겼습니다. `prepare()`가 모든 질문의 선택지 끝에 이 답을 붙이지만, 화면 목록에서는 뺍니다. 이전 질문으로 돌아갔을 때 예전 답이 이것이었으면 하단 버튼에 "전에 고른 답"이 보입니다.
- 인터뷰 중 남은 질문은 모호도를 펼치면 항목별 근거 아래에 목록으로 보입니다. 접힌 한 줄에는 "남은 질문 N개"만 붙습니다.
- 스크롤을 끝까지 내렸을 때 마지막 선택지와 문서 끝이 하단 고정 줄 위로 올라오는지 쟀습니다. 모바일 인터뷰는 644px 대 767px, 미리보기는 624px 대 706px입니다. 아래 여백에 safe-area도 더했습니다.

## 변경 전후

빨간 박스가 변경 구간입니다. 화면 크기는 PC 1272×875, 모바일 390×844이고, 스크롤하지 않은 첫 화면입니다.

<details open><summary>인터뷰 진행 중</summary>

| 전 | 후 |
| --- | --- |
| ![PC 인터뷰 - 전](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/21/evidence/before/pc-interview.webp) | ![PC 인터뷰 - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/21/evidence/after/pc-interview.webp) |
| ![모바일 인터뷰 - 전](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/21/evidence/before/mobile-interview.webp) | ![모바일 인터뷰 - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/21/evidence/after/mobile-interview.webp) |

전: 질문 카드가 PC 약 702px, 모바일 825px에서 시작해 첫 화면에 질문이 없었습니다. 후: 질문은 PC 244px, 모바일 262px에서 시작합니다. 모바일에서도 "직접 적을게요"까지 모든 선택지가 첫 화면에 보입니다.
</details>

<details open><summary>미리보기</summary>

| 전 | 후 |
| --- | --- |
| ![PC 미리보기 - 전](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/21/evidence/before/pc-preview.webp) | ![PC 미리보기 - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/21/evidence/after/pc-preview.webp) |
| ![모바일 미리보기 - 전](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/21/evidence/before/mobile-preview.webp) | ![모바일 미리보기 - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/21/evidence/after/mobile-preview.webp) |

전: 확정 버튼이 모바일 7,224px 지점에 있었고, 남은 질문 목록이 문서 아래에 한 번 더 있었습니다(박스가 화면 밖이라 보이지 않습니다). 후: 확정 버튼은 하단 고정이고, 위에는 "8문항이 남은 질문으로 갔어요" 한 줄만 둡니다. 누르면 문서의 남은 질문 섹션으로 이동합니다.
</details>

<details><summary>완료</summary>

| 전 | 후 |
| --- | --- |
| ![PC 완료 - 전](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/21/evidence/before/pc-done.webp) | ![PC 완료 - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/21/evidence/after/pc-done.webp) |
| ![모바일 완료 - 전](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/21/evidence/before/mobile-done.webp) | ![모바일 완료 - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/21/evidence/after/mobile-done.webp) |
</details>

## 완료 기준 점검

- [x] PC 1272×875와 모바일 390×844 첫 화면에 질문 문장과 첫 선택지가 보인다. 캡처할 때 위치를 쟀습니다.
- [x] 긴 아이디어(121자)도 3줄까지만 보이고, "전체 보기"를 누르면 펼쳐집니다.
- [x] 미리보기에서 스크롤 없이 하단 고정 버튼으로 확정할 수 있습니다. 직접 눌러 완료 화면으로 넘어가는 것까지 확인했습니다.
- [x] 미리보기와 완료 화면에서 남은 질문은 문서 섹션에 한 번만 보입니다. 위에는 개수 한 줄만 있습니다. 인터뷰 중에는 모호도를 펼쳤을 때만 보입니다.
- [x] 모호도는 접힌 한 줄(단계, 평균, 통과 기준, 남은 질문 수)로 보이고, 펼치면 항목별 점수와 막대, 근거, 남은 질문 목록이 보입니다.
- [x] AI slop 점검 결과는 아래 표에 있습니다.
- [x] 기존 동작을 브라우저에서 직접 확인했습니다.
  - 선택지로 답하기, 직접 적기(Enter 전송), 잘 모르겠어요(넘기기), 이전 질문(직접 적은 답이 입력칸으로 돌아옴)
  - 잘 모르겠어요로 답한 뒤 이전으로 돌아가면 하단 버튼에 "전에 고른 답"이 보입니다.
  - 적던 글이 있으면 이전을 누를 때 확인 창이 뜨고, 취소하면 그대로 남습니다.
  - 고칠 부분 말하기 후 수정 반영, 확정, Markdown 복사
  - 한글 조합 중 전송을 막는 `isComposing` 조건은 코드를 그대로 옮겼고, 자동화로 IME 조합은 재현하지 않았습니다.
- [x] 390px에서 가로 스크롤이 없습니다(scrollWidth 390, 인터뷰·미리보기·완료·첫 화면). Tab으로 이동하면 선택지와 버튼에 잉크색 포커스 테두리가 보입니다. `npm test`(11개 통과), `npx tsc --noEmit`, `npm run build`가 모두 통과했습니다.
- [x] 전후 캡처를 남겼습니다(PC·모바일, 인터뷰·미리보기·완료 6쌍).

## AI slop 점검

| 항목 | 결과 |
| --- | --- |
| 그라데이션 | 없음. 단계 밑줄에 쓰던 `linear-gradient`도 지웠습니다. |
| 같은 그림자 카드 반복 | 없음. `--lift` 그림자를 지우고 바탕(#F3F5F8)과 시트(#FFF)의 면 차이로 구획합니다. 남은 그림자는 입력칸 포커스 링뿐입니다. |
| 대문자 라벨 | 없음 |
| `→` 붙은 버튼 | 없음 |
| 가운데 점(·)으로 이은 UI 메타 | 화면 코드에는 없습니다. 문서 본문의 "모호도: 문제 0.8 · 사람 0.5 …" 줄은 `lib/engine.ts` toMarkdown이 만든 문서 내용이라 이번 범위(lib 동작 변경 없음)에서 제외했습니다. |
| 강조색 | 형광펜(#FFE45C)만 씁니다. 지금 단계, 고른 답, 전에 고른 답에 칠합니다. 토스 파랑은 쓰지 않았습니다. |
| 움직임 | 답을 고를 때 형광펜이 한 번 지나갑니다. `prefers-reduced-motion`이면 움직임 없이 바로 칠해집니다. |

## 변경 파일

- `app/page.tsx`: Interview를 진행선, 3줄 아이디어, 접힌 모호도, 질문 제목, 선택지 목록, 직접 적을게요, 하단 고정 줄로 다시 짰습니다. 미리보기와 완료 화면을 다시 짜고, 페이지 하단의 남은 질문 목록을 지웠습니다. Home은 바꾸지 않았습니다.
- `app/globals.css`: 색 토큰, 타이포, 컴포넌트 스타일을 바꾸고 그림자를 지웠습니다.
- `app/layout.tsx`: `next/font/local`로 Pretendard Variable을 직접 올립니다(`pretendard` 패키지, OFL).
- `package.json`, `package-lock.json`: `pretendard` 의존성을 추가했습니다.

## 남은 이슈

- Pretendard 가변 글꼴 파일이 약 2MB입니다. 처음 한 번 받고 나면 캐시됩니다. 로컬 도구라 허용했습니다.
- 모호도 채점 중 상태(#19)는 접힌 한 줄의 평균 옆에 붙도록 자리를 두었습니다. 합칠 때 `app/page.tsx`에서 충돌이 납니다.
