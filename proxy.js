import { NextResponse } from "next/server";

const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsHeaders = {
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Requested-With",
  "Access-Control-Allow-Credentials": "true",
  Vary: "Origin",
};

export function proxy(request) {
  const origin = request.headers.get("origin");
  const isAllowedOrigin = origin && allowedOrigins.includes(origin);
  const isUpload = /^\/api\/experimentos\/[^/]+\/(aiMetrics|performance)\/?$/.test(
    request.nextUrl.pathname,
  );

  // Clientes externos enviam o token Bearer explicitamente, sem cookies.
  if (isUpload && origin && !isAllowedOrigin) {
    const preflight = request.method === "OPTIONS";
    const method = preflight
      ? request.headers.get("access-control-request-method")
      : request.method;
    if (method === "PATCH") {
      const response = preflight
        ? new NextResponse(null, { status: 204 })
        : NextResponse.next();
      response.headers.set("Access-Control-Allow-Origin", "*");
      response.headers.set("Access-Control-Allow-Methods", "PATCH");
      response.headers.set("Access-Control-Allow-Headers", corsHeaders["Access-Control-Allow-Headers"]);
      response.headers.set("Vary", "Origin, Access-Control-Request-Method");
      return response;
    }
  }

  if (request.method === "OPTIONS") {
    if (!isAllowedOrigin) {
      return new NextResponse(null, { status: 403 });
    }

    return new NextResponse(null, {
      status: 204,
      headers: {
        ...corsHeaders,
        "Access-Control-Allow-Origin": origin,
      },
    });
  }

  const response = NextResponse.next();
  if (isAllowedOrigin) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    Object.entries(corsHeaders).forEach(([key, value]) =>
      response.headers.set(key, value),
    );
  }

  return response;
}

export const config = { matcher: "/api/:path*" };
