import Link from "next/link";
import "./shell.css";

export function Brand({ light = false, onNavigate }: { light?: boolean; onNavigate?: () => void }) {
  return <Link href="/" className={`wb-shell-brand ${light ? "wb-shell-brandLight" : ""}`} onClick={onNavigate} aria-label="WorkBridge 홈">
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <path d="M4 26V15a7 7 0 0 1 14 0v11M16 26V15a7 7 0 0 1 14 0v11" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M3 28h28" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
    <span>WorkBridge<span className="wb-shell-brandDot">.</span></span>
  </Link>;
}
