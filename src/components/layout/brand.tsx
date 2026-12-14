import Link from "next/link";
import "./shell.css";

export function Brand({ light = false, onNavigate }: { light?: boolean; onNavigate?: () => void }) {
  return <Link href="/" className={`wb-shell-brand ${light ? "wb-shell-brandLight" : ""}`} onClick={onNavigate} aria-label="빌드업 홈">
    <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M4 35H13V26H22V18H30V16" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle className="wb-shell-brandMarkDot" cx="30" cy="7.2" r="4.4" />
    </svg>
    <span>빌드업<span className="wb-shell-brandDot">.</span></span>
  </Link>;
}
