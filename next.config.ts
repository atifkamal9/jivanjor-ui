import type { NextConfig } from "next";

function parseOriginPattern(
  urlValue?: string
): { protocol: "http" | "https"; hostname: string; port?: string } | null {
  if (!urlValue) return null;
  try {
    const parsed = new URL(urlValue);
    const protocol = parsed.protocol.replace(":", "");
    if (protocol !== "http" && protocol !== "https") return null;
    return {
      protocol,
      hostname: parsed.hostname,
      ...(parsed.port ? { port: parsed.port } : {}),
    };
  } catch {
    return null;
  }
}

const extraRemotePatterns = [
  parseOriginPattern(process.env.MEDIA_PUBLIC_BASE_URL),
  parseOriginPattern(process.env.NEXT_PUBLIC_MEDIA_BASE_URL),
  parseOriginPattern(process.env.API_URL || process.env.NEXT_PUBLIC_API_URL),
].filter((item): item is NonNullable<typeof item> => item !== null);

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.jivanjor.com",
      },
      {
        protocol: "https",
        hostname: "jivanjor.com",
      },
      {
        protocol: "https",
        hostname: "uat.jivanjor.com",
      },
      {
        protocol: "https",
        hostname: "jivanjor.vercel.app",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
      },
      {
        protocol: "https",
        hostname: "zdbomxhhjijzorcmcfee.storage.supabase.co",
      },
      {
        protocol: "https",
        hostname: "www.youtube.com",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
      ...extraRemotePatterns,
    ],
  },
  async rewrites() {
    const backendUrl =
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://jivanjor-server.onrender.com/api";
    const normalizedBackendUrl = backendUrl.replace(/\/+$/, "");
    const backendOrigin = normalizedBackendUrl.replace(/\/api$/, "");

    return [
      {
        source: "/api/:path*",
        destination: `${normalizedBackendUrl}/:path*`,
      },
      {
        source: "/media/:path*",
        destination: `${backendOrigin}/media/:path*`,
      },
    ];
  },
};

export default nextConfig;
