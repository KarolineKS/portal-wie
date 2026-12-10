import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // SAMEORIGIN: o PDF dos materiais abre dentro da página da aula; outros sites continuam sem poder embutir o portal.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // O PDF do certificado lê as fontes e o logo do disco: garante que vão junto no deploy.
  outputFileTracingIncludes: {
    "/api/certificados/\\[id\\]": ["./assets/fonts/**", "./assets/brand/**"],
  },
  // Só no `next dev`: tira o selo do Next de cima dos botões de salvar, que ficam à esquerda.
  devIndicators: { position: "bottom-right" },
  experimental: {
    // Uploads de materiais passam por Server Actions e pelo proxy.
    serverActions: { bodySizeLimit: "25mb" },
    proxyClientMaxBodySize: "25mb",
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
