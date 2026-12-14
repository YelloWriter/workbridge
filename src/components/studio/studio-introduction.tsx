import {
  ArrowDown,
  ArrowRight,
  Check,
  CheckCheck,
  FileText,
  LayoutTemplate,
  Sparkles,
  UsersRound,
} from "lucide-react";
import "./studio-introduction.css";

function StudioWords({ children }: { children: string }) {
  return children.split(/(\s+)/).map((part, index) =>
    /\S/.test(part) ? (
      <span className="studio-word" key={index}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function StudioIntroduction() {
  return (
    <>
      <header className="studio-intro-hero">
        <div className="studio-hero-atmosphere" aria-hidden="true" />
        <span className="studio-hero-bloom" aria-hidden="true" />
        <div className="studio-intro-container">
          <p className="studio-intro-eyebrow" data-studio-hero="0">
            Buildup AI Launch Studio
          </p>
          <h1 data-studio-hero="90">
            <StudioWords>아이디어를 넘어,</StudioWords>
            <br />
            <span>
              <StudioWords>진짜 서비스로.</StudioWords>
            </span>
          </h1>
          <p className="studio-intro-tagline" data-studio-hero="360">
            막연했던 첫 시작을, AI와 빌더가 함께.
          </p>
          <div className="studio-intro-actions" data-studio-hero="520">
            <a href="#studio-start" className="studio-intro-primary">
              내 아이디어로 시작하기 <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a href="#studio-about" className="studio-intro-secondary">
              스튜디오 알아보기 <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <section
        id="studio-about"
        aria-labelledby="studio-about-title"
        tabIndex={-1}
        className="studio-intro-about studio-intro-container"
      >
        <p className="studio-section-label" data-studio-reveal>
          About studio
        </p>
        <div>
          <h2 id="studio-about-title" data-studio-reveal>
            <StudioWords>하고 싶은 이야기가 있다면,</StudioWords>
            <br />
            <StudioWords>시작할 준비는 되어 있어요.</StudioWords>
          </h2>
          <p data-studio-reveal data-studio-delay="120">
            AI 런칭 스튜디오는 머릿속 아이디어를 실행 가능한 서비스 기획으로
            바꿔주는 공간이에요. 기획서 쓰는 법이나 개발 지식을 몰라도 괜찮아요.
            만들고 싶은 것을 들려주면, 핵심 기능부터 화면 구성, 예상 견적까지
            함께 정리해 드려요.
          </p>
          <p data-studio-reveal data-studio-delay="200">
            계획이 준비되면 디자인·개발 빌더와 연결해, 첫 출시를 향해 나아갈 수
            있어요.
          </p>
        </div>
      </section>

      <section
        id="studio-outcomes"
        aria-labelledby="studio-outcomes-title"
        tabIndex={-1}
        className="studio-intro-outcomes studio-intro-container"
      >
        <p className="studio-section-label" data-studio-reveal>
          What you get
        </p>
        <h2
          id="studio-outcomes-title"
          className="studio-intro-section-title"
          data-studio-reveal
        >
          <StudioWords>생각이 구체적일수록,</StudioWords>
          <br />
          <StudioWords>시작은 더 쉬워지니까.</StudioWords>
        </h2>
        <div className="studio-intro-scenes">
          <article className="studio-intro-scene">
            <div
              className="studio-intro-visual studio-intro-plan"
              data-studio-reveal
              data-studio-delay="0"
              aria-label="서비스 기획서와 기능 우선순위 예시"
            >
              <div className="studio-intro-paper">
                <div className="studio-intro-paper-head">
                  <FileText size={18} aria-hidden="true" />
                  <span>나의 첫 서비스 기획서</span>
                  <small>예시</small>
                </div>
                <strong>
                  동네의 배움을 잇는
                  <br />
                  클래스 예약 서비스
                </strong>
                <p>누구를 위한 서비스인가요?</p>
                <div className="studio-intro-paper-line" />
                <div className="studio-intro-paper-line short" />
                <div className="studio-intro-priority">
                  <span>필수</span> 클래스 탐색 · 예약{" "}
                  <Check size={14} aria-hidden="true" />
                </div>
                <div className="studio-intro-priority">
                  <span>필수</span> 결제 · 예약 확인{" "}
                  <Check size={14} aria-hidden="true" />
                </div>
                <div className="studio-intro-priority later">
                  <span>다음</span> 수강 후기 · 추천
                </div>
              </div>
              <div className="studio-intro-floating-note">
                <Sparkles size={15} aria-hidden="true" /> 첫 출시에 필요한
                기능부터
              </div>
            </div>
            <div
              className="studio-intro-scene-copy"
              data-studio-reveal
              data-studio-delay="100"
            >
              <span>01 / Plan</span>
              <h3>
                막연한 생각을
                <br />
                명확한 기획으로.
              </h3>
              <p>
                사용 대상과 해결할 문제를 정리하고, 첫 출시에 필요한 기능의
                우선순위를 잡아요.
              </p>
              <div>서비스 기획서 · 기능명세서</div>
            </div>
          </article>
          <article className="studio-intro-scene">
            <div
              className="studio-intro-visual studio-intro-screen"
              data-studio-reveal
              data-studio-delay="140"
              aria-label="클래스 탐색과 예약 화면 구성 예시"
            >
              <div className="studio-intro-browser">
                <div className="studio-intro-browser-bar">
                  <i />
                  <i />
                  <i />
                  <span>화면 구성 예시</span>
                </div>
                <div className="studio-intro-browser-body">
                  <small>우리 동네 클래스</small>
                  <strong>
                    새로운 취향을
                    <br />
                    발견하는 시간
                  </strong>
                  <div className="studio-intro-screen-search">
                    어떤 배움을 찾고 있나요?
                  </div>
                  <div className="studio-intro-screen-tiles">
                    <div>
                      <span />
                      <b>도자기 클래스</b>
                    </div>
                    <div>
                      <span />
                      <b>베이킹 클래스</b>
                    </div>
                  </div>
                </div>
              </div>
              <div className="studio-intro-phone">
                <div className="studio-intro-phone-notch" />
                <LayoutTemplate size={22} aria-hidden="true" />
                <strong>
                  나만의
                  <br />
                  새로운 취향
                </strong>
                <div className="studio-intro-phone-image" />
                <span>
                  클래스 둘러보기 <ArrowRight size={11} aria-hidden="true" />
                </span>
              </div>
            </div>
            <div
              className="studio-intro-scene-copy"
              data-studio-reveal
              data-studio-delay="100"
            >
              <span>02 / Visualize</span>
              <h3>
                머릿속 구상을
                <br />
                눈앞의 화면으로.
              </h3>
              <p>
                사용자의 이동 흐름과 주요 화면을 함께 보며, 어떤 서비스가 될지
                구체적으로 그려요.
              </p>
              <div>사용자 흐름 · 와이어프레임</div>
            </div>
          </article>
          <article className="studio-intro-scene">
            <div
              className="studio-intro-visual studio-intro-estimate"
              data-studio-reveal
              data-studio-delay="280"
              aria-label="기능별 견적과 개발 일정 안내 예시"
            >
              <div className="studio-intro-quote">
                <div className="studio-intro-quote-icon">
                  <CheckCheck size={25} aria-hidden="true" />
                </div>
                <small>ESTIMATE PREVIEW · 예시</small>
                <strong>
                  내 계획에 맞는
                  <br />
                  예산과 일정
                </strong>
                <div className="studio-intro-quote-row">
                  <span>핵심 기능 정리</span>
                  <b>Must</b>
                </div>
                <div className="studio-intro-quote-row">
                  <span>기능별 견적</span>
                  <b>산정 근거</b>
                </div>
                <div className="studio-intro-quote-row">
                  <span>개발 일정</span>
                  <b>예상 기간</b>
                </div>
                <div className="studio-intro-schedule">
                  <span />
                  <span />
                  <span />
                </div>
                <p>
                  기획 <ArrowRight size={12} aria-hidden="true" /> 디자인{" "}
                  <ArrowRight size={12} aria-hidden="true" /> 개발
                </p>
              </div>
            </div>
            <div
              className="studio-intro-scene-copy"
              data-studio-reveal
              data-studio-delay="100"
            >
              <span>03 / Estimate</span>
              <h3>
                얼마나, 언제까지.
                <br />
                결정에 필요한 기준까지.
              </h3>
              <p>
                기능별 예상 견적과 기간을 확인하고, 예산과 일정에 맞춰 개발
                범위를 조정해요.
              </p>
              <div>예상 견적 · 개발 일정</div>
            </div>
          </article>
        </div>
      </section>

      <section
        className="studio-intro-process studio-intro-container"
        aria-labelledby="studio-process-title"
      >
        <div>
          <p className="studio-section-label" data-studio-reveal>
            From plan to launch
          </p>
          <h2 id="studio-process-title" data-studio-reveal>
            <StudioWords>기획은 AI와,</StudioWords>
            <br />
            <StudioWords>완성은 빌더와.</StudioWords>
          </h2>
        </div>
        <div
          className="studio-intro-process-content"
          data-studio-reveal
          data-studio-delay="180"
        >
          <p>
            완성한 기획서를 바탕으로 프로젝트를 등록하고, 디자인·개발 빌더와 첫
            출시를 준비하세요.
          </p>
          <ol>
            <li>
              <span>
                <Sparkles size={18} aria-hidden="true" />
              </span>
              <div>
                <strong>아이디어 정리</strong>
                <small>AI 기획서 작성 무료</small>
              </div>
            </li>
            <li>
              <span>
                <UsersRound size={18} aria-hidden="true" />
              </span>
              <div>
                <strong>제작 파트너 연결</strong>
                <small>디자인·개발 빌더와 협업</small>
              </div>
            </li>
            <li>
              <span>
                <CheckCheck size={18} aria-hidden="true" />
              </span>
              <div>
                <strong>서비스 출시 준비</strong>
                <small>계획을 실제 결과물로</small>
              </div>
            </li>
          </ol>
        </div>
      </section>
    </>
  );
}
