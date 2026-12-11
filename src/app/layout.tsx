import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WorkBridge — 1인 창업가를 위한 AI 런칭 스튜디오",
  description: "아이디어 한 줄, 3주 뒤엔 내 서비스. AI가 PRD·기능명세·견적을 1분 만에 짜주고 스타트업 빌더가 출시까지 끝내요.",
  openGraph: {
    title: "WorkBridge — 1인 창업가를 위한 AI 런칭 스튜디오",
    description: "아이디어 한 줄, 3주 뒤엔 내 서비스. AI 기획서부터 2-빌더 릴레이·체크포인트 보드·에스크로 정산까지.",
    siteName: "WorkBridge",
    locale: "ko_KR",
    type: "website",
    images: [{ url: "/images/home/hero-poster.jpg", width: 1280, height: 720, alt: "WorkBridge AI 런칭 스튜디오" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<div className="min-h-[var(--wb-header)] border-b border-wb-line bg-white" />}>
          <Header />
        </Suspense>
        <div id="main-content" className="flex-1" tabIndex={-1}>{children}</div>
        <Footer />
      </body>
    </html>
  );
}
