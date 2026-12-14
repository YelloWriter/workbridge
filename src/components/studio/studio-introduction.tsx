import {
  ArrowDown,
  ArrowRight,
  Check,
  FileText,
  Layers3,
  LayoutTemplate,
  Sparkles,
  UsersRound,
} from "lucide-react";
import "./studio-introduction.css";

const outcomes = [
  {
    icon: FileText,
    title: "무엇부터 만들지 명확하게",
    description:
      "사용 대상과 해결할 문제를 정리하고, 첫 출시에 꼭 필요한 기능부터 우선순위를 잡아요.",
    result: "서비스 기획서 · 기능명세서",
  },
  {
    icon: LayoutTemplate,
    title: "머릿속 구상을 눈앞의 화면으로",
    description:
      "사용자가 서비스를 이용하는 흐름과 주요 화면 구성을 함께 보며 아이디어를 구체화해요.",
    result: "사용자 흐름 · 와이어프레임",
  },
  {
    icon: Layers3,
    title: "예산과 일정까지 한눈에",
    description:
      "기능별 견적 근거와 예상 기간을 확인하고, 내 상황에 맞게 개발 범위를 조정할 수 있어요.",
    result: "예상 견적 · 개발 일정",
  },
];

export function StudioIntroduction() {
  return (
    <>
      <header className="studio-intro-hero">
        <div className="studio-intro-hero-copy">
          <p className="studio-intro-eyebrow">
            <Sparkles size={14} aria-hidden="true" /> 빌드업 · AI 런칭 스튜디오
          </p>
          <h1>
            아이디어 한 줄을,
            <br />
            출시를 위한 <span>첫 설계도로.</span>
          </h1>
          <p className="studio-intro-description">
            AI 런칭 스튜디오는 머릿속 아이디어를 실행 가능한 서비스 기획으로
            바꿔주는 공간이에요. 기획서부터 화면 구성, 예상 견적까지 함께
            준비하고 제작을 맡을 빌더와 연결해 드려요.
          </p>
          <div className="studio-intro-actions">
            <a href="#studio-start" className="studio-intro-primary">
              내 아이디어로 시작하기 <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a href="#studio-outcomes" className="studio-intro-secondary">
              어떤 결과를 얻나요? <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
          <p className="studio-intro-note">
            <Check size={14} aria-hidden="true" /> 기획서 작성 무료{" "}
            <span aria-hidden="true">·</span> 개발 지식 없이도 시작
          </p>
        </div>
        <div
          className="studio-intro-preview"
          aria-label="아이디어가 서비스 기획서로 정리되는 예시"
        >
          <div className="studio-intro-idea">
            <span className="studio-intro-preview-label">나의 아이디어</span>
            <p>
              “동네 클래스 예약 서비스를
              <br />
              만들고 싶어요.”
            </p>
          </div>
          <div className="studio-intro-connector">
            <Sparkles size={14} aria-hidden="true" /> AI가 구체적인 계획으로
          </div>
          <div className="studio-intro-document">
            <div className="studio-intro-document-top">
              <span>
                <FileText size={15} aria-hidden="true" /> 나의 첫 서비스 기획서
              </span>
              <span className="studio-intro-example">예시</span>
            </div>
            <h2>
              동네의 배움을 연결하는
              <br />
              클래스 예약 서비스
            </h2>
            <ul>
              <li>
                <Check size={14} aria-hidden="true" /> 대상 고객과 서비스 방향
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> 예약 · 결제 등 핵심 기능
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> 주요 화면과 사용자 흐름
              </li>
            </ul>
            <div className="studio-intro-document-bottom">
              <span>기능별 예상 견적</span>
              <span>개발 일정</span>
            </div>
          </div>
        </div>
      </header>

      <section
        id="studio-outcomes"
        aria-labelledby="studio-outcomes-title"
        tabIndex={-1}
        className="studio-intro-outcomes"
      >
        <div className="studio-intro-section-heading">
          <p>FROM IDEA TO PLAN</p>
          <h2 id="studio-outcomes-title">
            막연한 아이디어가, 시작할 수 있는 계획으로
          </h2>
          <span>혼자 고민하던 첫 단계를 AI와 함께 정리해 보세요.</span>
        </div>
        <div className="studio-intro-outcome-grid">
          {outcomes.map(({ icon: Icon, title, description, result }, index) => (
            <article className="studio-intro-outcome-card" key={title}>
              <div className="studio-intro-card-top">
                <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
                <span>0{index + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <div className="studio-intro-result">
                <Check size={13} aria-hidden="true" /> {result}
              </div>
            </article>
          ))}
        </div>
        <div className="studio-intro-handoff">
          <span className="studio-intro-handoff-icon">
            <UsersRound size={20} aria-hidden="true" />
          </span>
          <p>
            <strong>기획 다음, 제작까지 이어져요.</strong> 완성한 기획서를
            바탕으로 프로젝트를 등록하고, 디자인·개발 빌더와 함께 출시를 준비할
            수 있어요.
          </p>
          <ArrowDown
            size={19}
            className="studio-intro-handoff-arrow"
            aria-hidden="true"
          />
        </div>
      </section>
    </>
  );
}
