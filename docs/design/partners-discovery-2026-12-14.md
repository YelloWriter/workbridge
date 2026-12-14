# 파트너 탐색 페이지 — 2026-12-14

## 화면과 데이터

- 사진 중심 3열 카드, 상단 검색과 분야 선택, 왼쪽 시간당 비용·분야·경력 필터. 작은 화면에서는 1열 카드와 접이식 필터를 사용합니다.
- 기존 Supabase profiles의 avatar_url, hourly_rate를 함께 읽습니다. 금액은 원/시간이며 일당이나 프로젝트 견적으로 환산하지 않습니다. 리뷰와 포트폴리오도 기존 조회를 유지합니다.
- 비용 제한이 없으면 미등록·협의 금액도 표시하고, 범위를 지정하면 양수 금액만 비교합니다. 최소·최대 경계는 포함합니다.
- 생성 이미지가 없는 실제 회원에게 다른 사람의 얼굴을 임의 배정하지 않습니다. 업로드한 사진이 있으면 그 사진이 우선이며, 없으면 중립적인 사진 미등록 표시를 사용합니다.

## 이미지 출처와 사용 범위

기본 내장 image_gen 도구로 만든 가상의 스튜디오 사진 20장입니다. 참조 인물의 얼굴을 복제하거나 외부 사이트의 회원 사진을 수집하지 않았습니다. demo-portraits.ts의 기존 예시 계정 ID에만 연결하며 카드에는 예시 프로필이라고 표시합니다. 경력, 비용, 후기 정보는 생성하지 않습니다.

저장 위치: public/images/partners/studio-01.webp ~ studio-20.webp. 원본에서 가로 720px WebP로 최적화했고 전체 약 828KB입니다.

공통 생성 프롬프트:

```
Use case: photorealistic-natural. Asset type: professional freelancer marketplace demo profile portrait, 3:4 vertical. A fictional Korean creative professional, SUBJECT. Official editorial studio portrait seated on a stool, relaxed hands resting on knees, photographed from waist upward, face clearly visible and large in upper center, subtle friendly expression looking at camera. Simple white or charcoal business casual blouse/shirt, no tie. Seamless medium-light warm gray studio backdrop, soft large frontal windowbox light, natural realistic skin, restrained neutral color grading, 85mm portrait photography, polished contemporary corporate editorial, consistent camera height and lighting. Nothing outdoors, no selfie, no props, no text, no logos. Single individual only. This is an illustrative demo identity, not a real registered person's likeness. Output one single clean photograph.
```

SUBJECT 변형:

- studio-01: woman in her early 30s, tied-back dark hair, white blouse
- studio-02: man in his early 30s, neatly parted short black hair, charcoal crewneck and gray blazer
- studio-03: man in his late 30s, short swept black hair, light gray shirt
- studio-04: woman in her early 30s, shoulder-length straight dark hair, charcoal blouse
- studio-05: woman in her early 30s, chin-length dark bob, ivory shirt
- studio-06: man in his mid 30s, short dark hair and thin black glasses, white shirt
- studio-07: man in his early 30s, short textured dark hair, charcoal knit top
- studio-08: woman in her early 30s, long dark hair behind shoulders, ivory blazer
- studio-09: man in his late 30s, neatly combed dark hair, charcoal blazer and white shirt
- studio-10: man in his late 30s, short black hair, charcoal collared shirt
- studio-11: woman in her late 20s, shoulder-length dark hair with wispy fringe, white blouse
- studio-12: man in his early 30s, short dark hair and round glasses, ivory shirt
- studio-13: woman in her mid 30s, long straight black hair, charcoal blazer and white top
- studio-14: woman in her early 30s, swept-back dark hair, ivory shirt
- studio-15: woman in her early 30s, shoulder-length wavy dark hair, dark gray blouse
- studio-16: man in his early 30s, short parted black hair, white Oxford shirt
- studio-17: man in his mid 30s, short dark hair, gray knit polo
- studio-18: woman in her early 30s, dark bob tucked behind ears, white blouse
- studio-19: woman in her mid 30s, tied-back dark hair with center part, charcoal blazer
- studio-20: man in his late 30s, short dark hair with subtle gray at temples, ivory open-collar shirt

## 검증

- node --test src/components/partners/tests/partner-filters.mjs: 11개 통과.
- 수정된 TypeScript 파일 ESLint 통과, Next 타입 생성·TypeScript 검사·프로덕션 빌드 통과.
- 실제 DB 프로필 21개 조회. 디자인 + 시간당 최대 60,000원: 권나연·배민서·최수진·한예리 4명. 경력 8–15년 추가 시 0명 안내, 전체 초기화 후 21명 복구.
- 상세 모달에서 김서준의 기존 포트폴리오 2건 확인.
- 390×844 모바일에서 접이식 필터가 열리며 가로 넘침 없음(documentWidth=390).
