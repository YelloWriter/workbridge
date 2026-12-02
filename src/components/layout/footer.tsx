import Link from "next/link";

const LINKS = [
  { href: "/projects", label: "프로젝트 찾기" },
  { href: "/partners", label: "파트너" },
  { href: "/help", label: "이용방법" },
  { href: "/pricing", label: "요금표" },
  { href: "/support", label: "고객센터" },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-wb-line bg-white">
      <div className="wb-page flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-wb-muted">WorkBridge. 의뢰와 작업을 한곳에서 이어 줍니다.</p>
        <nav aria-label="바닥 메뉴" className="flex flex-wrap gap-x-4 gap-y-2">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-wb-ink hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
