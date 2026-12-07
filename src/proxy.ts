import { NextRequest, NextResponse } from "next/server";

const STATIC_IMG_ORIGINS = [
  "https://www.jivanjor.com",
  "https://jivanjor.com",
  "https://uat.jivanjor.com",
  "https://jivanjor.vercel.app",
  "https://zdbomxhhjijzorcmcfee.storage.supabase.co",
  "https://img.youtube.com",
  "https://i.ytimg.com",
  "https://www.googletagmanager.com",
  "https://www.google-analytics.com",
];

const STATIC_CONNECT_ORIGINS = [
  "https://www.google-analytics.com",
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://www.googletagmanager.com",
  "https://api.postalpincode.in",
  "https://zdbomxhhjijzorcmcfee.storage.supabase.co",
];

const STATIC_MEDIA_ORIGINS = [
  "https://www.jivanjor.com",
  "https://jivanjor.com",
  "https://uat.jivanjor.com",
  "https://jivanjor.vercel.app",
  "https://zdbomxhhjijzorcmcfee.storage.supabase.co",
];

function extractOrigin(urlValue?: string): string | null {
  if (!urlValue) return null;
  try {
    return new URL(urlValue).origin;
  } catch {
    return null;
  }
}

function parseExtraOrigins(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function getRequestOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const host = forwardedHost || request.headers.get("host");
  const proto =
    request.headers.get("x-forwarded-proto") ||
    request.nextUrl.protocol.replace(":", "") ||
    "https";

  if (host) {
    return `${proto}://${host}`;
  }
  return request.nextUrl.origin;
}

export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const isDev = process.env.NODE_ENV !== "production";

  const apiOrigin = extractOrigin(
    process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://jivanjor-server.onrender.com/api"
  );
  const mediaOrigin = extractOrigin(
    process.env.MEDIA_PUBLIC_BASE_URL ||
      process.env.NEXT_PUBLIC_MEDIA_BASE_URL
  );

  const connectOrigins = new Set<string>([
    "'self'",
    ...STATIC_CONNECT_ORIGINS,
    ...(apiOrigin ? [apiOrigin] : []),
    ...(mediaOrigin ? [mediaOrigin] : []),
    ...parseExtraOrigins(process.env.CSP_EXTRA_CONNECT_ORIGINS),
  ]);

  const scriptExtra = parseExtraOrigins(process.env.CSP_EXTRA_SCRIPT_ORIGINS);
  const imgOrigins = new Set<string>([
    "'self'",
    "blob:",
    "data:",
    ...STATIC_IMG_ORIGINS,
    ...(apiOrigin ? [apiOrigin] : []),
    ...(mediaOrigin ? [mediaOrigin] : []),
    ...parseExtraOrigins(process.env.CSP_EXTRA_IMG_ORIGINS),
  ]);
  const mediaOrigins = new Set<string>([
    "'self'",
    "blob:",
    ...STATIC_MEDIA_ORIGINS,
    ...(apiOrigin ? [apiOrigin] : []),
    ...(mediaOrigin ? [mediaOrigin] : []),
    ...parseExtraOrigins(process.env.CSP_EXTRA_MEDIA_ORIGINS),
  ]);

  const formActionOrigins = new Set<string>([
    "'self'",
    ...parseExtraOrigins(process.env.CSP_FORM_ACTION_ORIGINS),
  ]);

  const configuredReportEndpoint = process.env.CSP_REPORT_ENDPOINT?.trim();
  const reportEndpointUrl =
    configuredReportEndpoint || `${getRequestOrigin(request)}/api/csp-report`;

  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://www.googletagmanager.com${
      scriptExtra.length > 0 ? ` ${scriptExtra.join(" ")}` : ""
    }${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'nonce-${nonce}' https://fonts.googleapis.com`,
    `style-src-elem 'self' 'nonce-${nonce}' https://fonts.googleapis.com`,
    "style-src-attr 'unsafe-inline'",
    `img-src ${Array.from(imgOrigins).join(" ")}`,
    "font-src 'self' https://fonts.gstatic.com",
    `connect-src ${Array.from(connectOrigins).join(" ")}`,
    "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://www.googletagmanager.com",
    `media-src ${Array.from(mediaOrigins).join(" ")}`,
    "object-src 'none'",
    "base-uri 'self'",
    `form-action ${Array.from(formActionOrigins).join(" ")}`,
    "frame-ancestors 'self'",
    "report-to csp-endpoint",
  ];

  if (!isDev && request.nextUrl.protocol === "https:") {
    directives.push("upgrade-insecure-requests");
  }

  const cspHeaderValue = directives.join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeaderValue);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set("Content-Security-Policy", cspHeaderValue);
  response.headers.set(
    "Reporting-Endpoints",
    `csp-endpoint="${reportEndpointUrl}"`
  );
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  return response;
}

export const config = {
  matcher: [
    {
      source:
        "/((?!api|_next/static|_next/image|favicon\\.ico|favicon\\.svg|favicon-96x96\\.png|apple-touch-icon\\.png|web-app-manifest-192x192\\.png|web-app-manifest-512x512\\.png|site\\.webmanifest|sitemap\\.xml|robots\\.txt|images/|media/).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
