// @vitest-environment node
// Keep the edge handlers' AbortSignal and fetch Request in the same runtime.
import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { findWechatCache, normalizeWechatInput } from "../../supabase/functions/_shared/wechat-url";
import { quotaGuidance, EXTRACTION_ATTRIBUTION_MD } from "../../supabase/functions/_shared/agent-guidance";
import { anonymousQuota } from "../../supabase/functions/mcp-server/anonymous-quota";
import { readerToolCall } from "../../supabase/functions/mcp-server/reader-tool-call";

type Handler = (req: Request) => Promise<Response>;
const source = "https://mp.weixin.qq.com/s?__biz=MzABC123%3D%3D&mid=123456&idx=1&sn=0123456789abcdef0123456789abcdef";

// Execute the actual edge entrypoints with an in-memory database and transport.
// This checks ordering and counter effects, not source-text/markup snapshots.
function harness() {
  const counts = new Map<string, number>();
  let limiterUnavailable = false;
  let rpcCalls = 0;
  const article = {
    id: "00000000-0000-4000-8000-000000000001", slug: "s/cached",
    source_url: `${source}&scene=1&chksm=original`, title: "Test article", author: "Test account",
    content: "A real cached article body used to check delivery through both API layers.",
    raw_html: null, publish_time: null,
  };
  const client = {
    from: () => {
      const filters: Array<[string, string]> = [];
      let signature = "";
      const matches = () => filters.every(([key, value]) => article[key as keyof typeof article] === value);
      const q = {
        select: () => q,
        eq: (key: string, value: string) => { filters.push([key, value]); return q; },
        like: (_key: string, value: string) => { signature = value.replace(/%/g, ""); return q; },
        limit: () => q,
        maybeSingle: async () => ({ data: matches() ? article : null, error: null }),
        single: async () => ({ data: matches() ? article : null, error: null }),
        then: (resolve: (value: unknown) => unknown) => Promise.resolve({ data: article.source_url.includes(signature) ? [article] : [], error: null }).then(resolve),
      };
      return q;
    },
    rpc: async (name: string, args: { p_ip: string; p_daily_limit: number }) => {
      if (name !== "check_rate_limit") return { data: null, error: null };
      rpcCalls++;
      if (limiterUnavailable) return { data: null, error: { message: "test outage" } };
      const current = (counts.get(args.p_ip) ?? 0) + 1;
      counts.set(args.p_ip, current);
      return { data: { allowed: current <= args.p_daily_limit, current, remaining: Math.max(0, args.p_daily_limit - current) }, error: null };
    },
  };
  type Context = { req: { raw: Request; method: string; url: string }; json: (body: unknown, status?: number, headers?: Record<string, string>) => Response };
  class MockHono {
    callback?: (context: Context) => Promise<Response>;
    all(_path: string, callback: (context: Context) => Promise<Response>) { this.callback = callback; }
    fetch = async (raw: Request) => {
      if (!this.callback) throw new Error("MCP route not registered");
      return this.callback({ req: { raw, method: raw.method, url: raw.url }, json: (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } }) });
    };
  }
  const load = (path: string, fetcher: typeof fetch): Handler => {
    let handler: Handler | undefined;
    const code = ts.transpileModule(readFileSync(path, "utf8"), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText.replace(/^import .*?;\s*$/gm, "").replace(/^export \{\};\s*$/gm, "").replace(/^export (?=function )/gm, "");
    new Function("createClient", "Deno", "fetch", "Stripe", "DOMParser", "findWechatCache", "normalizeWechatInput", "quotaGuidance", "EXTRACTION_ATTRIBUTION_MD", "Hono", "McpServer", "StreamableHttpTransport", "anonymousQuota", "readerToolCall", code)(
      () => client,
      { env: { get: (name: string) => name === "SUPABASE_URL" ? "https://backend.test" : "internal-test-credential" }, serve: (fn: Handler) => { handler = fn; } },
      fetcher, class {}, class {}, findWechatCache, normalizeWechatInput, quotaGuidance, EXTRACTION_ATTRIBUTION_MD,
      MockHono, class { tool() {} }, class { bind() { return async () => new Response("{}"); } }, anonymousQuota, readerToolCall,
    );
    if (!handler) throw new Error("Edge handler not registered");
    return handler;
  };
  const reader = load("supabase/functions/wechat-reader/index.ts", async () => { throw new Error("Unexpected extraction fetch"); });
  const rd = load("supabase/functions/rd/index.ts", async (input, init) => reader(new Request(String(input), init)));
  const mcp = load("supabase/functions/mcp-server/index.ts", async (input, init) => reader(new Request(String(input), init)));
  const request = (query: string, method = "GET", body?: object) => new Request(`https://example.test/rd?${query}`, {
    method, headers: { "x-real-client-ip": "192.0.2.20", "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { counts, rd, mcp, reader, request, article, setOutage: () => { limiterUnavailable = true; }, rpcCalls: () => rpcCalls };
}

describe("real rd → reader cache and quota flow", () => {
  it("serves a normalized URL cache hit after the extraction IP allowance is exhausted", async () => {
    const h = harness(); h.counts.set("192.0.2.20", 10);
    const response = await h.rd(h.request(`url=${encodeURIComponent(`${source}&scene=999&chksm=keep`)}&format=text`));
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Credit-Cost")).toBe("0");
    expect(response.headers.get("X-Cache")).toBe("HIT");
    expect(h.counts.get("192.0.2.20")).toBe(10);
    expect(h.counts.get("read:192.0.2.20")).toBe(1);
  });
  it("also serves cached id requests without spending extraction allowance", async () => {
    const h = harness(); h.counts.set("192.0.2.20", 10);
    const response = await h.rd(h.request(`id=${h.article.id}&format=text`));
    expect(response.status).toBe(200);
    expect(h.counts.get("192.0.2.20")).toBe(10);
  });
  it("keeps the existing anonymous cache egress cap of 50 on POST cache hits", async () => {
    const h = harness(); h.counts.set("read:192.0.2.20", 50);
    const response = await h.reader(h.request("", "POST", { url: `${source}&scene=2` }));
    expect(response.status).toBe(429);
    const body = await response.json();
    expect(body.quota_scope).toBe("cached_read");
    expect(body.limit).toBe(50);
    expect(h.counts.has("192.0.2.20")).toBe(false);
  });
  it("checks new-article anonymous allowance once, not twice", async () => {
    const h = harness(); h.counts.set("192.0.2.20", 10);
    const response = await h.rd(h.request(`url=${encodeURIComponent("https://mp.weixin.qq.com/s/new_uncached")}`));
    expect(response.status).toBe(429);
    expect(h.rpcCalls()).toBe(1);
    expect((await response.json()).quota_scope).toBe("extraction");
  });
  it("does not turn a limiter outage into free new extraction", async () => {
    const h = harness(); h.setOutage();
    const response = await h.rd(h.request(`url=${encodeURIComponent("https://mp.weixin.qq.com/s/new_uncached")}`));
    expect(response.status).toBe(503);
    expect((await response.json()).code).toBe("rate_limiter_unavailable");
  });
  it("continues rejecting keys in URLs before any quota use", async () => {
    const h = harness();
    const response = await h.rd(h.request("key=sk_live_not_a_real_key"));
    expect(response.status).toBe(400);
    expect((await response.json()).code).toBe("query_key_not_supported");
    expect(h.rpcCalls()).toBe(0);
  });
  it("rejects unidentified anonymous origins without pretending their allowance was used", async () => {
    const h = harness();
    const req = new Request("https://example.test/rd?url=https%3A%2F%2Fmp.weixin.qq.com%2Fs%2Fnew_uncached");
    const response = await h.rd(req);
    expect(response.status).toBe(429);
    const body = await response.json();
    expect(body.reason).toBe("client_ip_unavailable");
    expect(body.current).toBe(0);
    expect(h.rpcCalls()).toBe(0);
  });
});

describe("real MCP → reader quota flow", () => {
  const call = (url: string) => ({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "readgzh.read", arguments: { url } } });
  it("delivers a cached article after exhaustion without spending extraction quota", async () => {
    const h = harness(); h.counts.set("192.0.2.20", 10);
    const response = await h.mcp(h.request("", "POST", call(`${source}&scene=5`)));
    const rpc = await response.json();
    expect(rpc.result.isError).not.toBe(true);
    expect(h.counts.get("192.0.2.20")).toBe(10);
    expect(h.counts.get("read:192.0.2.20")).toBe(1);
  });
  it("checks the shared new-extraction counter only once", async () => {
    const h = harness(); h.counts.set("192.0.2.20", 10);
    const response = await h.mcp(h.request("", "POST", call("https://mp.weixin.qq.com/s/new_uncached")));
    expect((await response.json()).result.isError).toBe(true);
    expect(h.rpcCalls()).toBe(1);
    expect(h.counts.get("192.0.2.20")).toBe(11);
  });
  it("does not bypass the cached-read network protection", async () => {
    const h = harness(); h.counts.set("read:192.0.2.20", 50);
    const response = await h.mcp(h.request("", "POST", call(`${source}&scene=5`)));
    expect((await response.json()).result.isError).toBe(true);
    expect(h.counts.has("192.0.2.20")).toBe(false);
  });
  it("preserves an unknown caller origin instead of substituting a server IP", async () => {
    const h = harness();
    const req = new Request("https://example.test/mcp", { method: "POST", body: JSON.stringify(call("https://mp.weixin.qq.com/s/new_uncached")) });
    expect((await (await h.mcp(req)).json()).result.isError).toBe(true);
    expect(h.rpcCalls()).toBe(0);
  });
});
