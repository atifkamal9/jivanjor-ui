import { NextRequest, NextResponse } from "next/server";

const API_SECURITY_HEADERS = {
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

/**
 * POST /api/csp-report
 * Receives browser Content-Security-Policy violation reports sent via
 * Reporting-Endpoints / report-to.
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    if (rawBody) {
      let parsed: unknown = rawBody.slice(0, 4096);
      try {
        parsed = JSON.parse(rawBody);
      } catch {
        // Keep bounded text payload if non-JSON
      }
      console.warn("[CSP Violation Report]", JSON.stringify(parsed));
    }
  } catch (err) {
    console.warn("[CSP Violation Report] Failed to read report body:", err);
  }

  return new NextResponse(null, {
    status: 204,
    headers: API_SECURITY_HEADERS,
  });
}
