// ReadGZH short URL proxy → backend edge function
// Extraction limits are enforced once by wechat-reader after its cache lookup.
// Requests carrying a user API Key (sk_live_*) bypass IP limits.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Cached WeChat copies must stay fetchable and must not be indexed.
// noindex (not robots.txt Disallow) so crawlers can see the tag.
function noindexHeaders(init?: HeadersInit): Headers {
  const headers = new Headers(init);
  headers.set("X-Robots-Tag", "noindex");
  return headers;
}

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Default output is UTF-8 Markdown for everyone (AI and humans).
// Why: the hosting gateway serves function HTML as charset-less text/plain, so
// browsers mis-decode it into mojibake and AIs choke on raw HTML; the proxy
// Worker also follows redirects, so we cannot bounce humans to /s/:slug here.
// Explicit ?format=html still returns HTML for callers that ask for it.

// Per-key output preference set in the dashboard. Explicit ?format= always wins.
async function keyDefaultFormat(req: Request): Promise<"text" | "html"> {
  const auth = req.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer sk_live_")) return "text";
  try {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(auth.slice(7).trim()));
    const keyHash = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
    const { data } = await supabase.from("api_keys").select("default_format").eq("key_hash", keyHash).maybeSingle();
    return data?.default_format === "html" ? "html" : "text";
  } catch (e) {
    console.error("[rd] format preference lookup failed:", e);
    return "text";
  }
}

function queryKeyNotSupportedResponse(): Response {
  return new Response(
    JSON.stringify({
      success: false,
      code: "query_key_not_supported",
      error: "query_key_not_supported",
      message: "为避免 API Key 出现在浏览器历史、服务器日志或分享链接中，ReadGZH 已不再接受 URL 参数 ?key=...。",
      hint: "请把 Key 放到请求头：Authorization: Bearer sk_live_...。注意：Stripe 等第三方密钥不能作为 ReadGZH API Key 使用；请在 ReadGZH 控制台创建 sk_live_ 开头的 Key。",
      dashboard_url: "https://readgzh.site/dashboard",
      docs_url: "https://readgzh.site/docs",
    }),
    {
      status: 400,
      headers: noindexHeaders({
        ...corsHeaders,
        "Content-Type": "application/json",
      }),
    }
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: noindexHeaders(corsHeaders) });
  }

  const url = new URL(req.url);

  if (url.searchParams.has("key")) {
    return queryKeyNotSupportedResponse();
  }

  // Delegate cache discovery and extraction quota checks to wechat-reader.
  // Checking here first charges the same IP twice and rejects cached ?url=/id
  // requests before the reader can find them. The reader retains its separate
  // cache-egress protection and fail-closed extraction limiter.

  if (!url.searchParams.has("format") && !url.searchParams.has("mode")) {
    url.searchParams.set("format", await keyDefaultFormat(req));
  }

  const targetUrl = `${SUPABASE_URL}/functions/v1/wechat-reader${url.search}`;

  const headers = new Headers();
  for (const [key, value] of req.headers.entries()) {
    if (key !== "host") headers.set(key, value);
  }

  // Guard the upstream call so wechat-reader crashes / timeouts don't surface
  // as opaque 502s to end users. Cap below the edge runtime wall-clock (~60s).
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 55000);

  try {
    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: req.method !== "GET" && req.method !== "HEAD" ? await req.text() : undefined,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const responseHeaders = new Headers(response.headers);
    responseHeaders.set("Access-Control-Allow-Origin", "*");
    responseHeaders.set("X-Robots-Tag", "noindex");

    return new Response(response.body, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch (err) {
    clearTimeout(timeoutId);
    const isAbort = err instanceof Error && err.name === "AbortError";
    console.error(`[rd] upstream fetch failed (${isAbort ? "timeout" : "error"}):`, err);
    return new Response(
      JSON.stringify({
        success: false,
        code: isAbort ? "upstream_timeout" : "upstream_unavailable",
        error: isAbort ? "upstream_timeout" : "upstream_unavailable",
        message: isAbort
          ? "Article reader timed out. The source page may be slow or temporarily blocked."
          : "Article reader is temporarily unavailable. Please retry in a moment.",
        hint: "This request did not consume credits. Retry the same URL — most transient failures resolve on the next attempt.",
        retry_after: 5,
      }),
      {
        status: 503,
        headers: noindexHeaders({
          ...corsHeaders,
          "Content-Type": "application/json",
          "Retry-After": "5",
        }),
      }
    );
  }
});
