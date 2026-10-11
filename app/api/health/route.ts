import { NextResponse } from "next/server";
import { COMMERCE_API_BASE } from "@/lib/commerce-api";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (process.env.NEXT_PUBLIC_PORTFOLIO_DEMO === "true") return NextResponse.json({status:"ok",liveness:"ok",service:"altura-storefront",storefrontMode:"portfolio",commerceReady:null}, {headers:{"Cache-Control":"no-store"}});
  const liveness = { liveness: "ok", service: "altura-storefront", storefrontMode: "local" };
  if (new URL(request.url).searchParams.get("probe") === "liveness") {
    return NextResponse.json({ ...liveness, status: "ok" });
  }
  async function probe(path: string) {
    try {
      const response = await fetch(`${COMMERCE_API_BASE}${path}`, { headers: process.env.COMMERCE_PROXY_SECRET ? { "x-altura-proxy-secret": process.env.COMMERCE_PROXY_SECRET, "x-altura-visitor": "0".repeat(64), "x-altura-client": "0".repeat(64) } : {}, cache: "no-store", signal: AbortSignal.timeout(2500) });
      return response.ok ? await response.json() : null;
    } catch { return null; }
  }
  const [backend, catalog] = await Promise.all([probe("/health"), probe("/catalog/products?limit=1")]);
  const backendReady = backend?.status === "ok" && backend?.database === "connected";
  const catalogReady = Array.isArray(catalog?.items) && Number.isInteger(catalog?.total);
  const commerceReady = backendReady && catalogReady;
  return NextResponse.json({
    ...liveness,
    status: commerceReady ? "ok" : "degraded",
    commerceReady,
    backend: backendReady ? "ready" : "unavailable",
    catalog: catalogReady ? "ready" : "unavailable",
    products: catalogReady ? catalog.total : null,
  }, { status: commerceReady ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
