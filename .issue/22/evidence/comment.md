## 작업 요약

첫 화면에서 두 가지를 바꿨습니다.
- 이어서 답하기 목록의 각 줄에 만든 날짜·시각과 답한 질문 수를 보여 줍니다. 같은 아이디어로 여러 번 시작한 세션도 구분할 수 있습니다.
- 안내 문구는 고른 문서 종류의 단계를 순서대로 보여 줍니다. 이제 '확인' 단계가 빠지지 않습니다.

## 변경 전후

| 전 | 후 |
| --- | --- |
| ![PC - 전](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/22/evidence/before/home-pc.webp) | ![PC - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/22/evidence/after/home-pc.webp) |
| ![유지보수 선택 - 전](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/22/evidence/before/home-maintenance.webp) | ![유지보수 선택 - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/22/evidence/after/home-maintenance.webp) |

<details><summary>모바일 390×844</summary>

| 전 | 후 |
| --- | --- |
| ![모바일 - 전](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/22/evidence/before/home-mobile.webp) | ![모바일 - 후](https://raw.githubusercontent.com/gyeolhwi/prd-interview/main/.issue/22/evidence/after/home-mobile.webp) |
</details>

빨간 박스는 안내 문구와 첫 번째 목록 줄의 정보입니다.
- 목록 줄 정보:
  - 전: "새 아이디어 / 완료"
  - 후: "11월 29일 오후 08:59 / 답한 질문 23개 / 새 아이디어 / 완료"
- 유지보수 선택 시 안내 문구: "바뀌는 것, 이유, 요청자, 고객, 안 하는 것, 성공 확인, 확인 순서로…"

## 변경 파일

- `lib/interview.ts`: `list()`가 `answered`(답한 질문 수)를 함께 돌려줌
- `app/page.tsx`: 목록 줄에 날짜와 답한 수를 표시하고, 안내 문구를 `stagesOf({ kind })`로 만듦
- `app/globals.css`: 목록 정보가 좁은 화면에서 줄바꿈되도록 함

## 검증

- `npm test` 15/15, `npx tsc --noEmit`, `npm run build` 통과
- PC 1272×875와 모바일 390×844에서 확인했습니다. 모바일에서는 정보가 두 줄로 나뉘어 보입니다.
- 첫 화면은 #21에서 바꾼 서체와 색을 그대로 쓰고 있습니다.
- 하단 고정 시작 버튼은 넣지 않았습니다. 시작 버튼이 작성 상자 안에 있어 이미 첫 화면에 보이기 때문입니다.

## 남은 이슈

- 없음
