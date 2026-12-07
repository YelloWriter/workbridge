// Public examples inform project types only. All requirements, prices and dates below are fictional QA data.
export const demoProjects = [
  {title:'[시연] 라이프스타일 쇼핑몰 검색·장바구니 개선',category:'웹 개발',skills:['React','TypeScript','SQL'],budget:4800000,location:'서울',days:28,
    scope:'상품 검색, 카테고리 필터, 장바구니와 모바일 구매 화면을 개선합니다. 상품 30개를 넣어 검색과 옵션 선택을 시연하고, 운영자가 상품을 수정하는 기본 화면을 제공합니다.',deliverable:'반응형 웹 화면, 상품/장바구니 API, 실행 안내서',source:'https://project.wishket.com/project/152438/'},
  {title:'[시연] 공간 예약·일정 관리 웹 서비스',category:'웹 개발',skills:['React','TypeScript','Node.js','SQL'],budget:7500000,location:'경기',days:35,
    scope:'공유 공간의 시간대별 예약과 예약 변경 화면을 만듭니다. 같은 시간 중복 예약을 막고, 관리자 달력과 이용자 예약 내역을 연결합니다.',deliverable:'고객용 예약 화면, 관리자 달력, 예약 API와 테스트 데이터',source:'https://project.wishket.com/project/158850/'},
  {title:'[시연] 팀 경영지표 대시보드와 CSV 리포트',category:'데이터·AI',skills:['Python','SQL','React'],budget:6200000,location:'원격',days:30,
    scope:'예시 매출 데이터를 월별로 집계하고 상품군·기간 필터를 제공합니다. 주요 지표 카드, 막대 차트와 CSV 다운로드를 연결합니다. 실제 고객 개인정보는 사용하지 않습니다.',deliverable:'데이터 집계 코드, 대시보드, 예시 CSV와 실행 문서',source:'https://project.wishket.com/project/154555/'},
  {title:'[시연] 예약 관리자 화면 UI·UX 디자인',category:'디자인',skills:['Figma','HTML/CSS'],budget:2100000,location:'부산',days:21,
    scope:'예약 목록과 달력, 상세 보기, 빈 화면·오류 상태를 포함한 관리자 화면 8개를 디자인합니다. 모바일과 데스크톱의 정보 구조를 정리하고 재사용할 버튼·입력창을 구성합니다.',deliverable:'Figma 화면, 공통 컴포넌트, 클릭 가능한 프로토타입',source:'https://project.wishket.com/project/156189/'},
  {title:'[시연] 소상공인 예약 알림 모바일 앱',category:'앱 개발',skills:['React','TypeScript','SQL'],budget:8900000,location:'대전',days:42,
    scope:'매장 예약, 내 일정 조회, 예약 변경 알림을 지원하는 모바일 시연 앱을 만듭니다. 알림 권한 거절과 예약 취소 상태도 화면에서 구분합니다.',deliverable:'모바일 앱 소스, 예약·알림 연동 예제, 시연 안내',source:'https://project.wishket.com/project/158850/'},
  {title:'[시연] 서비스 모니터링 대시보드 디자인 개선',category:'디자인',skills:['Figma'],budget:1600000,location:'인천',days:18,
    scope:'서비스 상태 카드와 오류 추이 차트, 필터를 포함한 대시보드를 정리합니다. 정상·주의·오류 상태를 색과 텍스트로 함께 전달하고 디자인 토큰을 제공합니다.',deliverable:'대시보드 시안 4개, 상태별 컴포넌트와 디자인 토큰',source:'https://project.wishket.com/project/155425/'},
];

export function demoRows(clientId, now = new Date()) {
  return demoProjects.map((project) => ({
    client_id:clientId,title:project.title,
    description:`공개 사례의 업무 유형을 참고해 재구성한 WorkBridge 시연 프로젝트입니다. 실제 모집·발주가 아니며 금액과 일정은 테스트용으로 정했습니다.\n\n업무 범위\n${project.scope}\n\n결과물\n${project.deliverable}\n\n예상 작업 기간: ${project.days}일\n협업: 주 1회 온라인 진행 공유\n\n공개 참고 자료: ${project.source}`,
    category:project.category,skills:project.skills,budget:project.budget,
    project_type:'outsourcing',client_location:project.location,
    recruit_start_at:new Date(now.getTime()-60000).toISOString(),
    recruit_end_at:new Date(now.getTime()+30*86400000).toISOString(),status:'recruiting',
  }));
}
