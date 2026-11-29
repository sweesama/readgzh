import { describe, expect, it, vi } from "vitest";
import { findWechatCache, normalizeWechatInput, wechatIdentity } from "../../supabase/functions/_shared/wechat-url";
import { quotaGuidance } from "../../supabase/functions/_shared/agent-guidance";
import { readerToolCall } from "../../supabase/functions/mcp-server/reader-tool-call";

const base = "https://mp.weixin.qq.com/s?__biz=MzABC123%3D%3D&mid=123456&idx=1&sn=0123456789abcdef0123456789abcdef";

describe("WeChat cache identity", () => {
  it("matches changing tracking parameters without discarding fetch verification parameters", () => {
    expect(wechatIdentity(`${base}&scene=1&chksm=one`)?.key).toBe(wechatIdentity(`${base}&scene=99&chksm=two`)?.key);
    expect(normalizeWechatInput(`${base}&chksm=required`)).toBe(`${base}&chksm=required`);
  });
  it("matches a reordered core identity", () => {
    const reordered = "https://mp.weixin.qq.com/s?sn=0123456789abcdef0123456789abcdef&idx=1&mid=123456&__biz=MzABC123%3D%3D";
    expect(wechatIdentity(reordered)?.key).toBe(wechatIdentity(base)?.key);
  });
  it.each([base.replace("idx=1", "idx=2"), base.replace("mid=123456", "mid=123457"), base.replace("MzABC123", "MzABC124"), base.replace("sn=0", "sn=1")])("does not merge different articles: %s", input => {
    expect(wechatIdentity(input)?.key).not.toBe(wechatIdentity(base)?.key);
  });
  it.each([`${base}&mid=another`, base.replace("&idx=1", ""), base.replace("mp.weixin.qq.com", "mp.weixin.qq.com.evil.test"), base.replace("https:", "file:"), base.replace("https://", "https://secret@")])("refuses ambiguous or unsafe identities: %s", input => {
    expect(wechatIdentity(input)).toBeNull();
  });
  it("matches short-link tracking variations without assuming a long-link mapping", () => {
    expect(wechatIdentity("https://mp.weixin.qq.com/s/abc_DEF?scene=4")?.slug).toBe("s/abc_DEF");
    expect(wechatIdentity(base)?.slug).toBeUndefined();
  });
  it("returns a legacy long-link cache hit only after comparing the full identity", async () => {
    const lookup = {
      bySlug: vi.fn(async () => null), byUrl: vi.fn(async () => null),
      bySignature: vi.fn(async () => [{ id: "wrong", source_url: base.replace("idx=1", "idx=2") }, { id: "correct", source_url: `${base}&scene=2` }]),
    };
    expect(await findWechatCache(`${base}&scene=3`, lookup)).toEqual({ id: "correct", source_url: `${base}&scene=2` });
    expect(lookup.bySignature).toHaveBeenCalledWith("0123456789abcdef0123456789abcdef");
  });
  it("does not turn a cache miss into free extraction", async () => {
    expect(await findWechatCache(base, { bySlug: async () => null, byUrl: async () => null, bySignature: async () => [] })).toBeNull();
  });
});

describe("agent quota recovery contract", () => {
  it("retains 3-credit new extraction and 0-credit cached reads", () => {
    expect(quotaGuidance().fresh_article_credit_cost).toBe(3);
    expect(quotaGuidance().cached_article_credit_cost).toBe(0);
  });
  it("requires claiming the 30 daily free credits", () => {
    expect(quotaGuidance().free_daily_credits).toBe(30);
    expect(quotaGuidance().daily_claim_required).toBe(true);
  });
  it("requires user consent rather than anonymous automatic key issuance", () => {
    expect(quotaGuidance().user_authorization_required).toBe(true);
    expect(quotaGuidance().automatic_registration_supported).toBe(false);
  });
  it("separates discovery, cached reads and fresh extraction recovery scopes", () => {
    expect(quotaGuidance("mcp_discovery").quota_scope).toBe("mcp_discovery");
    expect(quotaGuidance("cached_read").quota_scope).toBe("cached_read");
    expect(quotaGuidance().quota_scope).toBe("extraction");
  });
});

describe("MCP reader delegation boundaries", () => {
  const read = { jsonrpc: "2.0", id: 7, method: "tools/call", params: { name: "readgzh.read", arguments: { url: base } } };
  it("delegates a valid single read to the reader's own cache/extraction quota", () => {
    expect(readerToolCall(read)).toEqual({ id: 7, url: base });
  });
  it.each([null, [read], { ...read, id: null }, { ...read, jsonrpc: "1.0" }, { ...read, method: "unknown" }, { ...read, params: { name: "readgzh.search", arguments: { url: base } } }, { ...read, params: { name: "readgzh.read", arguments: { url: 1 } } }])("does not bypass the outer quota for malformed, batched or other tool calls: %j", rpc => {
    expect(readerToolCall(rpc)).toBeNull();
  });
});