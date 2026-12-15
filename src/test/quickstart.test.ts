import { describe, expect, it } from "vitest";
import { buildKeyCheckRequest, buildSnippets, buildTestRequest, isWechatArticleUrl, KEY_PLACEHOLDER, SAMPLE_ARTICLE_SLUG } from "@/lib/quickstart";

const KEY = "sk_live_abc123";

describe("dashboard quick start", () => {
  it("sends the key only in the Authorization header, never in the URL", () => {
    const article = "https://mp.weixin.qq.com/s?__biz=A&mid=1&idx=1&sn=x";
    const req = buildTestRequest(article, ` ${KEY} `);
    expect(req.headers.Authorization).toBe(`Bearer ${KEY}`);
    expect(req.url).not.toContain(KEY);
    expect(new URL(req.url).searchParams.get("url")).toBe(article);
  });
  it("verifies the key with a zero-cost request that keeps it out of the URL", () => {
    const req = buildKeyCheckRequest(KEY);
    expect(req.headers.Authorization).toBe(`Bearer ${KEY}`);
    expect(req.url).not.toContain(KEY);
  });
  it("falls back to the cached sample article when no link is given", () => {
    expect(buildTestRequest("  ", KEY).url).toContain(`s=${SAMPLE_ARTICLE_SLUG}`);
  });
  it("fills the real key into every snippet, and a placeholder when there is none", () => {
    for (const s of Object.values(buildSnippets(KEY))) expect(s).toContain(KEY);
    for (const s of Object.values(buildSnippets(null))) expect(s).toContain(KEY_PLACEHOLDER);
    expect(buildSnippets(KEY).curl).not.toMatch(/\?[^"]*sk_live_/);
  });
  it("only accepts WeChat article links", () => {
    expect(isWechatArticleUrl("https://mp.weixin.qq.com/s/abc")).toBe(true);
    expect(isWechatArticleUrl("https://example.com/weixin.qq.com")).toBe(false);
  });
});
