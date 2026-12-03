import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "./brand";
import "./shell.css";

const GROUPS = [
  { title: "프로젝트를 맡기고 싶어요", links: [
    { href: "/projects/new", label: "프로젝트 등록" }, { href: "/partners", label: "파트너 찾기" },
    { href: "/projects/similar", label: "비슷한 사례 찾기" },
  ] },
  { title: "함께 일하고 싶어요", links: [
    { href: "/projects", label: "프로젝트 찾기" }, { href: "/me/applications", label: "내 지원 현황" },
    { href: "/me/requests", label: "받은 지원 요청" },
  ] },
  { title: "WorkBridge", links: [
    { href: "/help", label: "이용방법" }, { href: "/pricing", label: "요금표" },
    { href: "/reviews", label: "이용후기" }, { href: "/support", label: "고객센터" },
  ] },
];

export function Footer() {
  return <footer className="wb-shell-footer">
    <div className="wb-shell-footerInner">
      <div className="wb-shell-footerTop">
        <div className="wb-shell-footerIntro">
          <Brand light />
          <p>좋은 일은, 좋은 연결에서.<br />당신의 다음 프로젝트를 함께 만듭니다.</p>
          <Link href="/support" className="wb-shell-footerContact">궁금한 점이 있나요? <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <nav className="wb-shell-footerGroups" aria-label="바닥 메뉴">
          {GROUPS.map(group => <div key={group.title}><h2>{group.title}</h2>
            {group.links.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}
          </div>)}
        </nav>
      </div>
      <div className="wb-shell-footerBottom">
        <p>© WorkBridge. Built for better connections.</p>
        <div><span>외주 매칭 플랫폼 프로젝트</span><Link href="/forgot-password">비밀번호 찾기</Link></div>
      </div>
    </div>
  </footer>;
}
