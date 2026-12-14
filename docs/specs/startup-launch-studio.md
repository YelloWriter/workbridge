# 기능명세서: AI 프로젝트 구체화 · 런칭 팩 · 체류형 진행 보드 (2인 분담)

작성일: 2026-12-11 (KST) · 상위 기획서: [startup-launch-studio-proposal.md](./startup-launch-studio-proposal.md)
구현 세부는 [startup-launch-studio-detail.md](./startup-launch-studio-detail.md)에 있습니다.

이 문서는 **팀원 2명이 서로 파일·DB 충돌 없이 병렬 개발**할 수 있도록 **Track A(발주 전 구체화·런칭 팩)**와 **Track B(계약 후 보고·확인 보드·체크리스트·만료 삭제)**의 동작 약속을 정의합니다.

---

## 1. 2인 업무 분담 요약

| 구분 | Track A (팀원 1) | Track B (팀원 2) |
| --- | --- | --- |
| **핵심 책임** | 아이디어 구체화 · AI 스타트업 패키지 · 런칭 팩 발주 | 인앱 `보고 → 확인` 보드 · 런칭 체크리스트 · 7일/30일 다운로드 & 자동 삭제 |
| **작업 브랜치** | `feat/launch-studio-intake` | `feat/launch-studio-workspace` |
| **DB 마이그레이션** | `0700_project_blueprints.sql` (`0700`~`0709`) | `0710_contract_workspace.sql` (`0710`~`0719`) |
| **신규 화면** | `/studio`, `/studio/[blueprintId]` | `/contracts/[id]/workspace` |
| **기존 화면 보완** | `/`, `/projects/new`, `/projects/[id]`, 헤더 메뉴 1개 | `/contracts/[id]`, `/payments/history` |
| **두 트랙 연결 지점** | 프로젝트 등록 시 `projects.blueprint_id` 저장 | 계약 워크스페이스에서 `projects.blueprint_id`의 기능 목록을 읽기 전용으로 참조해 체크리스트 자동 시드 |

- **충돌 방지 원칙**: Track A는 계약·결제 폴더(`src/app/contracts/**`, `src/app/payments/**`)를 수정하지 않습니다. Track B는 홈·스튜디오·프로젝트 등록 폴더(`src/app/studio/**`, `src/app/projects/new/**`)를 수정하지 않습니다.

---

## 2. Track A 기능명세 — AI 프로젝트 구체화 & 런칭 팩 발주

### 2.1 화면 목록 및 권한
| 주소 | 접근 권한 | 하는 일 |
| --- | --- | --- |
| `/studio` | 누구나 체험 가능 (저장은 로그인 사용자) | 한 줄 아이디어(예: *"예약 앱을 만들고 싶어요"*)와 선택적 런칭 팩 유형을 입력하면 AI가 **랜딩 초안 + 핵심 기능·우선순위 + 예상 견적·산정 근거 + 예상 개발 기간**을 생성 |
| `/studio/[blueprintId]` | 작성자 본인 (로그인 필수, 타인 접근 시 404) | 저장된 기획안의 랜딩페이지 미리보기, 기능별 우선순위(`Must`/`Should`/`Later`) 편집, `[이 기획안으로 프로젝트 등록하기]` 버튼으로 `/projects/new?blueprint=[id]` 이동 |
| `/projects/new?blueprint=[id]` | 로그인한 의뢰인 | 기획안의 제목·설명·기능 범위·예산·권장 기간·런칭 팩이 자동 입력된 상태로 3단계 등록 완료 |
| `/projects/[id]` | 누구나 조회 가능 | 등록된 프로젝트의 **런칭 팩 배지**와 **핵심 기능·우선순위·개발 범위 요약** 표시 |

### 2.2 입력과 출력
| 동작 | 입력 | 성공 결과 | 실패·제약 규칙 |
| --- | --- | --- | --- |
| **AI 기획안 생성** | 아이디어 한 줄(5~500자), 희망 런칭 팩(`landing_1w` \| `web_mvp_3w` \| `app_launch_4w` \| `custom`) | 랜딩 초안(헤드라인·서브카피·섹션 3~5개), 핵심 기능 3~12개(우선순위·개발 범위·예상 단가·산정 근거), 총 예상 금액, 예상 개발 기간(일) 반환 및 DB 저장 | `OPENAI_API_KEY` 미설정 또는 응답 스키마 불일치 시 저장하지 않고 재시도 안내. 금액은 10,000원~999,999,999원 정수만 허용 |
| **기능 우선순위 편집** | 기획안 id, 수정된 기능 목록(`Must`/`Should`/`Later` 변경·항목 제외) | 총 예상 금액·예상 기간 자동 재계산 후 저장 | 최소 1개 이상의 `Must` 기능 필수 |
| **프로젝트 등록 연결** | 기획안 id (`?blueprint=[id]`) | `/projects/new` 폼에 제목·설명(기능 목록 포함)·예산·마감일·런칭 팩 자동 채움, 등록 완료 시 `projects.blueprint_id` 및 `projects.launch_pack` 저장 | 본인 소유가 아닌 `blueprint_id`는 무시하고 빈 폼으로 열림 |

### 2.3 런칭 팩 및 2-빌더 릴레이 구성 (방안 A)
| DB 코드 (`projects.launch_pack`) | 화면 표시명 | 기본 권장 기간 | 프로젝트 생성 방식 (`projects.pack_stage`) |
| --- | --- | --- | --- |
| `custom` | 맞춤 프로젝트 | 자유 입력 | 단일 프로젝트 (`single`) |
| `landing_1w` | 1주 랜딩 팩 | 7일 | 단일(`single`) 또는 `[디자인 + 개발]` 2-빌더 선택 가능 |
| `web_mvp_3w` | 3주 웹 MVP 팩 | 21일 | 기본 **2-빌더 릴레이**: 같은 `blueprint_id`로 `[1단계: 디자인(design)]` + `[2단계: 개발(development)]` 2개 프로젝트 동시 생성 (1인 풀스택 `single` 전환도 허용) |
| `app_launch_4w` | 4주 앱 런칭 팩 | 28일 | 기본 **2-빌더 릴레이**: `[1단계: 디자인(design)]` + `[2단계: 개발(development)]` 2개 프로젝트 동시 생성 |

- **릴레이 발주 이점**: 디자인·개발 각각 독립된 `projects`·`contracts`·`payments`·`reviews`를 가지므로 기존 WorkBridge의 에스크로·환불·정산·리뷰 구조를 전혀 깨뜨리지 않으면서도 창업가는 **디자이너 빌더**와 **개발자 빌더**를 각각 선정·정산할 수 있다.

---

## 3. Track B 기능명세 — 체류형 `보고 → 확인` 보드 · 체크리스트 · 만료 정책

### 3.1 화면 목록 및 권한
| 주소 | 접근 권한 | 하는 일 |
| --- | --- | --- |
| `/contracts/[id]/workspace` | 해당 계약의 의뢰인·프리랜서만 (타인 접근 시 차단) | ① **진행 보고 타임라인**: 프리랜서 보고 등록 → 의뢰인 `[확인 및 방향 확정]` 또는 `[수정 요청 코멘트]` ② **AI 런칭 체크리스트**: 납품 전 필수 확인 항목 체크 ③ **최종 작업물 보관함**: 파일 업로드 및 30일 내 다운로드 ④ **작업 로그 다운로드(7일) 및 만료 D-day 배너** |
| `/contracts/[id]` | 해당 계약의 의뢰인·프리랜서만 | `in_progress`, `delivered`, `completed` 상태에서 **`[진행 보드(보고·확인) 열기]`** 버튼 노출. `delivered` 승인 버튼 위에 미확인 런칭 체크리스트 요약 표시. `completed` 이후 7일/30일 다운로드 안내 배너 표시 |
| `/payments/history` | 로그인한 본인 | 완료된 거래 행에 작업 로그(7일) / 최종 작업물(30일) 다운로드 링크 및 만료 여부 표시 |

### 3.2 핵심 비동기 루프 (`빌더 보고 → 창업가 확인 → 확정 작업`) 및 디자인→개발 핸드오프
1. **보고 등록 (`pending_confirm`)**:
   - 조건: `contracts.status = 'signed'` AND `projects.status in ('in_progress', 'delivered')` AND 작성자가 해당 계약의 **빌더**.
   - 입력: 단계 제목(2~100자), 진행 내용 요약(10~3,000자), 결정 요청 사항(선택), 첨부 이미지 최대 3장(장당 5MB 이하, png/jpg/webp).
   - 결과: 타임라인에 `창업가 확인 대기` 카드로 추가되고 창업가에게 `report_submitted` 알림 발송.
2. **창업가 확인 (`confirmed` 또는 `revision_requested`)**:
   - 조건: 해당 계약의 **창업가**, 대상 보고가 `pending_confirm` 상태.
   - 행동 ① **`[확인하고 방향 확정]`**: 상태가 `confirmed`로 잠기고 확정 시각(`confirmed_at`)이 기록되며 빌더에게 `report_confirmed` 알림 발송. 확정된 보고는 수정·삭제 불가(분쟁 방지 근거).
   - 행동 ② **`[보완 요청 남기기]`**: 간단한 코멘트(1~1,000자)를 남기면 상태가 `revision_requested`로 기록되고 빌더가 다음 보고 카드를 올려 루프를 이어감.
3. **2-빌더 릴레이 핸드오프 (`디자인 완료 → 창업가 확인 → 개발 착수`)**:
   - 1단계(`pack_stage = 'design'`) 계약에서 디자이너 빌더가 최종 디자인 산출물(Figma 링크 또는 파일)을 올리고 작업 완료 보고를 하면, 창업가가 **`[디자인 확정하고 개발자에게 전달]`** 버튼을 누른다.
   - 실행 결과: ① 디자인 계약의 완료 승인·정산 확정 ② 같은 `blueprint_id`로 연결된 2단계(`pack_stage = 'development'`) 체크포인트 보드 상단에 **확정된 디자인 산출물 카드 자동 노출** ③ 연결된 개발자 빌더에게 `design_handed_off` 알림 발송 → 개발자 빌더가 확정 디자인을 확인하고 개발 착수.

### 3.3 AI 런칭 체크리스트 & 납품 검수
- 계약이 작업 중(`in_progress`)으로 진입해 워크스페이스를 처음 열면, `projects.blueprint_id`의 `Must` 기능 + 기본 런칭 검수 4항목(*"모바일·PC 화면 확인", "핵심 기능(로그인/주요 동작) 테스트", "원본 소스코드 또는 디자인 원본 전달", "도메인·배포 계정 소유권 확인"*)이 체크리스트로 자동 생성된다.
- 프리랜서와 의뢰인이 각 항목을 체크하며 진행 상태를 공유하고, 의뢰인은 납품 승인(`/contracts/[id]`) 전에 미체크 항목이 있으면 안내 문구를 확인한 뒤 완료 승인한다.

### 3.4 스토리지 보관 기한 및 자동 삭제 정책 (7일 / 30일)
> **고정 UI 안내 문구**: *"프리랜서와 의뢰인의 작업이 끝난 후에는 **7일 이내에 작업 로그**를, **30일 이내에 최종 작업물**을 다운로드받을 수 있습니다. 보관 기간이 지나면 서버 정책에 따라 파일이 자동 삭제됩니다."*

| 데이터 구분 | 기산 시점 (`completed_at`) | 다운로드 가능 기간 | 사전 알림 | 만료 후 자동 처리 |
| --- | --- | --- | --- | --- |
| **작업·확인 로그 및 보고 첨부 이미지** | `projects.status = 'completed'`(또는 `cancelled`) 확정 시각 | **7일 이내** | 만료 2일 전(D-2) 양측 `retention_expiring` 알림 | 보고 첨부 이미지(`work-reports` 버킷) 영구 삭제 및 로그 다운로드 비활성화. 타임라인에는 `보관 기간(7일) 만료로 삭제됨` 표시(계약 핵심 메타데이터만 유지) |
| **최종 작업물 파일** | 동일 | **30일 이내** | 만료 3일 전(D-3) 양측 `retention_expiring` 알림 | 작업물 파일(`work-deliverables` 버킷) 영구 삭제 및 `expired_at` 기록. 화면에는 `보관 기간(30일) 만료로 삭제됨` 표시 |

### 3.5 신규 알림 타입 (Track B가 `0710` SQL에 추가)
| `notifications.type` | 수신자 | 제목 | 이동 링크 |
| --- | --- | --- | --- |
| `report_submitted` | 의뢰인 | 새 진행 보고가 도착했습니다 | `/contracts/[id]/workspace` |
| `report_confirmed` | 프리랜서 | 의뢰인이 진행 방향을 확정했습니다 | `/contracts/[id]/workspace` |
| `deliverable_uploaded` | 창업가 | 최종 작업물이 업로드되었어요 | `/contracts/[id]/workspace` |
| `design_handed_off` | 개발자 빌더 | 디자인이 확정되었어요! 개발을 시작해 주세요 | `/contracts/[devContractId]/workspace` |
| `retention_expiring` | 양측 | 백업 기한이 곧 끝나가요 | `/contracts/[id]/workspace` |
