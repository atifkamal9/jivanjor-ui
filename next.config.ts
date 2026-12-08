import type { NextConfig } from "next";

function resolveBackendRewriteTarget(): string {
  const apiUrl = process.env.API_URL?.trim();
  const publicApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  const defaultUrl = "https://jivanjor-server.onrender.com/api";

  const isAbsoluteHttpUrl = (value: string): boolean => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  };

  if (apiUrl) {
    if (!isAbsoluteHttpUrl(apiUrl)) {
      throw new Error(
        `Invalid API_URL "${apiUrl}": rewrite destination must be an absolute http(s) URL, not a relative path.`
      );
    }
    return apiUrl.replace(/\/+$/, "");
  }

  if (publicApiUrl) {
    if (!isAbsoluteHttpUrl(publicApiUrl)) {
      throw new Error(
        `Cannot rewrite /api/:path* to relative NEXT_PUBLIC_API_URL "${publicApiUrl}". Set an absolute server-side API_URL (e.g. http://127.0.0.1:5200/api) when building and running Next.js.`
      );
    }
    return publicApiUrl.replace(/\/+$/, "");
  }

  return defaultUrl;
}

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
        protocol: "https",
        hostname: "zdbomxhhjijzorcmcfee.storage.supabase.co",
      },
      {
        protocol: "https",
        hostname: "www.youtube.com"
      },
      {
        protocol: "https",
        hostname: "img.youtube.com"
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com"
      }
    ],
  },
  async rewrites() {
    const backendUrl = resolveBackendRewriteTarget();
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
