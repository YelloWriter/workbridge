type SiteUrlOptions = {
  configuredUrl?: string;
  deploymentUrl?: string;
  productionUrl?: string;
  vercelEnv?: string;
  requestOrigin: string;
};

export function authSiteOrigin(options: SiteUrlOptions): string {
  const hosted = Boolean(options.vercelEnv || options.deploymentUrl);
  const candidates = [
    options.configuredUrl,
    options.vercelEnv === "production" ? options.productionUrl : undefined,
    options.deploymentUrl,
    options.requestOrigin,
  ];

  for (const value of candidates) {
    if (!value?.trim()) continue;
    try {
      const url = new URL(value.includes("://") ? value.trim() : `https://${value.trim()}`);
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) continue;
      const local = url.hostname === "localhost" || url.hostname.endsWith(".localhost") ||
        url.hostname.startsWith("127.") || url.hostname === "[::1]";
      // A local .env value copied to Vercel must not send confirmation mail to localhost.
      if (hosted && (local || url.protocol !== "https:")) continue;
      return url.origin;
    } catch {
      // Try the deployment URL when the configured value is invalid.
    }
  }
  throw new Error("인증 후 돌아갈 사이트 주소가 설정되지 않았습니다.");
}
