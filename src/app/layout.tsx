import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { ServerHeader } from "@/components/layout/server-header";
import { PageTransition } from "@/components/layout/page-transition";
import { ChristmasSnowOverlay, ChristmasTopRibbon } from "@/components/layout/christmas-snow";
import "./globals.css";

const SITE_URL = "https://workbridge-theta-one.vercel.app";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#272d28",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "WorkBridge — 머릿속에만 있던 그거, 이제 진짜 꺼내 볼까요?",
    template: "%s | WorkBridge",
  },
  description:
    "1인 창업가를 위한 AI 런칭 스튜디오 & 스타트업 빌더 매칭. 아이디어만 말하면 AI가 기획서와 견적을 정리하고, 디자인·개발 듀오 릴레이로 첫 서비스를 완성합니다.",
  keywords: [
    "WorkBridge",
    "워크브릿지",
    "1인 창업",
    "스타트업 외주",
    "AI 기획서",
    "MVP 개발",
    "프리랜서 매칭",
    "에스크로 계약",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "WorkBridge — 머릿속에만 있던 그거, 이제 진짜 꺼내 볼까요?",
    description:
      "기획서 쓰는 법 몰라도 괜찮아요. 말만 해도 기획서가 되고, 디자인과 개발이 바통 터치로 첫 서비스를 완성해요.",
    url: SITE_URL,
    siteName: "WorkBridge",
    locale: "ko_KR",
    type: "website",
    images: [
      {
        url: "/images/home/hero-poster.jpg",
        width: 1280,
        height: 720,
        alt: "WorkBridge 첫 창업 런칭 스튜디오",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WorkBridge — 머릿속에만 있던 그거, 이제 진짜 꺼내 볼까요?",
    description:
      "1인 창업가를 위한 AI 런칭 스튜디오. 기획부터 디자인, 개발, 출시까지 딱 맞는 팀이 이어서 완성해요.",
    images: ["/images/home/hero-poster.jpg"],
  },
};

const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "WorkBridge",
      url: SITE_URL,
      logo: `${SITE_URL}/images/home/hero-poster.jpg`,
      description:
        "1인 창업가와 스타트업 전문 빌더를 연결하는 AI 런칭 스튜디오 및 에스크로 협업 플랫폼",
    },
    {
      "@type": "WebSite",
      name: "WorkBridge",
      url: SITE_URL,
      inLanguage: "ko-KR",
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/projects?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD) }}
        />
        <ChristmasTopRibbon />
        <ChristmasSnowOverlay />
        <Suspense fallback={<div className="min-h-[var(--wb-header)] border-b border-wb-line bg-white" />}>
          <ServerHeader />
        </Suspense>
        <div id="main-content" className="flex-1" tabIndex={-1}>
          <PageTransition>{children}</PageTransition>
        </div>
        <Footer />
      </body>
    </html>
  );
}
