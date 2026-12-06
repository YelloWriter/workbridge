# WorkBridge 디자인 에셋

팀원에게 **이 페이지 주소를 공유**하면 됩니다. GitHub 저장소 접근 권한이 있으면 Vercel 로그인 없이 화면과 에셋을 볼 수 있습니다.

[PC 전체 화면](screens/home-desktop-full.jpg) · [모바일 전체 화면](screens/home-mobile-full.jpg) · [전체 에셋 ZIP 다운로드](workbridge-design-kit.zip?raw=true) · [상세 디자인 기록](../home-malt.md)

2026-12-04 기준 `main`의 [`f7b4b21`](https://github.com/YelloWriter/workbridge/commit/f7b4b21e56f0e41e275c4d40557644d381395df1)을 실제 실행해 캡처했습니다. 홈·공통 헤더·푸터와 최신 main의 AI 검색 초기 화면을 포함합니다. 화면 속 모집 정보와 날짜는 캡처 당시 값입니다.

## PC 첫 화면

![홈 PC 첫 화면](screens/home-desktop.jpg)

영상 배너 안에 상단 메뉴·로그인을 넣고 제목·설명·검색 패널을 왼쪽 정렬했습니다. 영상은 캡처를 위해 일시정지했습니다. 실제 앱에서는 무음 반복 재생과 일시정지 버튼을 제공합니다.

## 모바일과 메뉴

| 모바일 첫 화면 | 메뉴 펼침 |
| --- | --- |
| <img src="screens/home-mobile.jpg" alt="모바일 홈" width="280"> | <img src="screens/menu-mobile.jpg" alt="모바일 메뉴" width="280"> |

## 전체 화면·상태별 이미지

이미지를 누르면 원본 크기로 확인할 수 있습니다.

| 파일 | 내용 | 이미지 크기 |
| --- | --- | --- |
| [home-desktop-full.jpg](screens/home-desktop-full.jpg) | PC 전체, 전문 분야·프로젝트·이용 절차·푸터 포함 | 1425 × 4142 |
| [home-desktop.jpg](screens/home-desktop.jpg) | PC 첫 화면 | 1425 × 891 |
| [home-ai-desktop.jpg](screens/home-ai-desktop.jpg) | 최신 main의 AI 도우미 초기 상태 | 1425 × 891 |
| [footer-desktop.jpg](screens/footer-desktop.jpg) | 하단 가입 안내와 공통 푸터 | 1425 × 891 |
| [home-mobile-full.jpg](screens/home-mobile-full.jpg) | 모바일 전체 | 375 × 6499 |
| [home-mobile.jpg](screens/home-mobile.jpg) | 모바일 첫 화면 | 375 × 812 |
| [menu-mobile.jpg](screens/menu-mobile.jpg) | 모바일 메뉴 펼침 | 375 × 812 |

캡처 요청 뷰포트는 PC 1440×900, 모바일 390×844입니다. 브라우저의 스크롤바 및 캡처 영역 차이로 파일 크기는 위 표와 같습니다. 전체 화면은 하단까지 이미지가 로드된 뒤 캡처하고 확인했습니다. 로그인 전 공개 화면만 포함합니다.

## 로고 SVG

![WorkBridge 기본 로고](brand/workbridge-primary.svg)

| 에셋 | 사용처 |
| --- | --- |
| [기본 로고](brand/workbridge-primary.svg) | 밝은 배경, 코랄 심볼 + 진한 글자 |
| [흰색 로고](brand/workbridge-inverse.svg) | 영상/짙은 배경, 전체 흰색 |
| [푸터 로고](brand/workbridge-footer.svg) | 짙은 푸터, 코랄 심볼 + 크림색 글자 |
| [코랄 심볼](brand/bridge-coral.svg) | 심볼 단독, 밝은 배경 |
| [흰색 심볼](brand/bridge-white.svg) | 심볼 단독, 어두운 배경 |
| [진한 심볼](brand/bridge-ink.svg) | 단색 인쇄/밝은 배경 |

배경이 투명한 SVG입니다. 흰색 로고는 흰 바탕에서 보이지 않습니다. 심볼은 실제 `Brand` 컴포넌트의 경로를 사용하고, 워드마크는 현재 Geist 750 글자를 경로로 변환해 폰트 설치 없이 열 수 있게 했습니다. 원본 폰트 파일은 배포하지 않으며 [Geist 라이선스](brand/GEIST-LICENSE.txt)를 동봉했습니다. 이 SVG는 공유·재사용용 내보내기이며 앱의 실제 로고는 여전히 코드 컴포넌트로 렌더링합니다.

## 색상·글꼴·간격

![현재 구현의 주요 색상](foundations/color-palette.svg)

[디자인 값 JSON](foundations/design-tokens.json)은 현재 코드에서 추출한 참고용 자료입니다. 앱에 자동 적용되는 공통 토큰 라이브러리는 아닙니다. 홈과 공통 영역의 미세한 색상 차이도 실제 값대로 기록했습니다.

| 요소 | 기준 |
| --- | --- |
| 영문·숫자·로고 | Geist. 로고 두께 750, 기본 크기 26px, 글자 간격 -1.3px |
| 한글 | Apple SD Gothic Neo → Malgun Gothic → sans-serif. 운영체제에 따라 모양이 달라질 수 있음 |
| 히어로 제목 | PC `clamp(42px, 4.2vw, 66px)`, 두께 650, 행간 1.2 |
| 모바일 제목 | 600px 이하 38px, 350px 이하 32px |
| 섹션 제목 | PC 33px, 두께 600, 행간 1.38 |
| 히어로 모서리 | PC 25px / 모바일 19px |
| 히어로 안쪽 좌우 여백 | PC 64px / 모바일 24px, 매우 작은 화면 18px |
| 메뉴 접힘 | 850px 이하 |
| 콘텐츠 카드 | PC 3열, 모바일 1열 |

화면의 모든 텍스트가 같은 서체 크기·색상을 쓰는 것은 아닙니다. 세부 값은 JSON과 [홈 CSS](https://github.com/YelloWriter/workbridge/blob/f7b4b21e56f0e41e275c4d40557644d381395df1/src/components/home/home.css), [공통 CSS](https://github.com/YelloWriter/workbridge/blob/f7b4b21e56f0e41e275c4d40557644d381395df1/src/components/layout/shell.css)를 기준으로 합니다.

## 사진·영상 원본과 사용 조건

이미지와 영상은 소개용 스톡 자산이며 실제 WorkBridge 고객이나 제품 보증을 의미하지 않습니다. 기존 저장소의 아래 파일과 출처 기록을 사용합니다. ZIP에는 오프라인 재사용을 위해 같은 원본을 `media/`에 포함했습니다.

| 자산 | 저장소 원본 |
| --- | --- |
| 히어로 영상 | [12초 무음 MP4](https://github.com/YelloWriter/workbridge/blob/f7b4b21e56f0e41e275c4d40557644d381395df1/public/videos/home/team-collaboration.mp4) |
| 영상 정지 사진 | [hero-poster.jpg](https://github.com/YelloWriter/workbridge/blob/f7b4b21e56f0e41e275c4d40557644d381395df1/public/images/home/hero-poster.jpg) |
| 협업 소개 사진 | [collaboration.jpg](https://github.com/YelloWriter/workbridge/blob/f7b4b21e56f0e41e275c4d40557644d381395df1/public/images/home/collaboration.jpg) |
| 개발·디자인·데이터 사진 | [이미지 폴더](https://github.com/YelloWriter/workbridge/tree/f7b4b21e56f0e41e275c4d40557644d381395df1/public/images/home) |

- 영상/포스터: [Ketut Subiyanto · Pexels](https://www.pexels.com/video/three-people-working-in-an-office-4624336/), [Pexels License](https://www.pexels.com/license/).
- 소개 사진: [Unsplash License](https://unsplash.com/license/). 파일별 다운로드 출처는 [기존 디자인 기록](../home-malt.md#이미지-출처)에 있습니다.
- 아이콘: 앱에서 기존 `lucide-react`를 사용합니다. 이 묶음에 별도 아이콘 라이브러리를 복제하지 않았습니다.

## 구현 범위와 확인

지역 선택은 국내 17개 시·도와 원격 근무를 보여주는 UI 단계입니다. 현재 목록 검색 함수는 `location` 값을 처리하지 않으므로 **지역별 결과 필터링은 후속 작업**입니다. AI 도우미는 최신 main의 초기 UI를 캡처했으며 대화 결과나 모델 품질을 새로 검증한 자료는 아닙니다.

이번 작업은 디자인 공유 자료만 추가했습니다. 화면 코드·DB·권한·배포 보호 설정은 바꾸지 않았습니다. 최신 main의 프로덕션 빌드 성공, 전체 캡처 이미지 확인, SVG/JSON 형식 검사, ZIP 무결성과 포함 파일 검사를 수행했습니다. 파일별 크기·해시와 캡처 정보는 [manifest.json](manifest.json)에 기록합니다.
