import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Next.js injects inline bootstrap scripts, so script-src needs 'unsafe-inline'
// until a nonce-based setup is added. Everything else is locked to this origin.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "microphone=(self), camera=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

// Vercel sets VERCEL_ENV to "preview" for every build that is not production, including the staging branch.
// Those builds must never be indexed, so search engines only ever list the production site.
const isPreview = process.env.VERCEL_ENV === "preview";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Old pattern pages that are now part of another pattern: their links move to the pattern that holds them.
  async redirects() {
    const merged: Record<string, string> = {
      "activity-indicator": "streaming-response",
      "why-this-answer": "citations",
      "feedback-thumbs": "chat-thread",
      "task-checklist": "plan-preview",
      "interrupt-steer": "prompt-composer",
      "voice-input": "prompt-composer",
    };
    return [
      ...Object.entries(merged).map(([from, to]) => ({ source: `/components/${from}`, destination: `/components/${to}`, permanent: true })),
      // The Playground page was removed before 1.0.0.
      { source: "/playground", destination: "/components/approval-step", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: isPreview ? [...securityHeaders, { key: "X-Robots-Tag", value: "noindex, nofollow" }] : securityHeaders },
      // The registry is fetched cross-origin by the shadcn CLI and by tools.
      {
        source: "/r/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
};

export default nextConfig;
