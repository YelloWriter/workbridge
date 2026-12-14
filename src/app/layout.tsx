import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { PageTransition } from "@/components/layout/page-transition";
import { ChristmasSnowOverlay, ChristmasTopRibbon } from "@/components/layout/christmas-snow";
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
  title: "WorkBridge — 머릿속에만 있던 그거, 이제 진짜 꺼내 볼까요?",
  description: "첫 사업을 여는 가장 기분 좋은 방법. 기획서 쓰는 법 몰라도 괜찮아요. 계획부터 디자인, 개발, 출시까지 딱 맞는 팀이 이어서 완성해요.",
  openGraph: {
    title: "WorkBridge — 머릿속에만 있던 그거, 이제 진짜 꺼내 볼까요?",
    description: "기획서 쓰는 법 몰라도 괜찮아요. 말만 해도 기획서가 되고, 디자인과 개발이 바통 터치로 첫 서비스를 완성해요.",
    siteName: "WorkBridge",
    locale: "ko_KR",
    type: "website",
    images: [{ url: "/images/home/hero-poster.jpg", width: 1280, height: 720, alt: "WorkBridge 첫 창업 런칭 스튜디오" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ChristmasTopRibbon />
        <ChristmasSnowOverlay />
        <Suspense fallback={<div className="min-h-[var(--wb-header)] border-b border-wb-line bg-white" />}>
          <Header />
        </Suspense>
        <div id="main-content" className="flex-1" tabIndex={-1}>
          <PageTransition>{children}</PageTransition>
        </div>
        <Footer />
      </body>
    </html>
  );
}
