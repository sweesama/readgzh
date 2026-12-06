import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const workflow = JSON.parse(readFileSync("public/workflows/readgzh-n8n-feishu.json", "utf8"));
const code = (name: string) => {
  const node = workflow.nodes.find((n: { name: string }) => n.name === name);
  if (!node) throw new Error(`Missing node ${name}`);
  return node.parameters.jsCode as string;
};
const execute = (name: string, json: Record<string, unknown>, input: Record<string, unknown> = {}) => runInNewContext(`(function(){${code(name)}\n})()`, {
  $json: json,
  $input: { first: () => ({ json }) },
  $: () => ({ item: { json: input } }),
  URL,
});
const config = { appToken: "baseToken", tableId: "tbl123" };
const sourceUrl = "https://mp.weixin.qq.com/s?__biz=abc&mid=123&idx=1&sn=xyz";

describe("submitted-link n8n Feishu workflow", () => {
  it("preserves article verification parameters and removes exact input duplicates", () => {
    const items = execute("Prepare links", { ...config, urls: `${sourceUrl}\n${sourceUrl}` });
    expect(items).toHaveLength(1);
    expect(items[0].json.sourceUrl).toBe(sourceUrl);
    expect(items[0].pairedItem.item).toBe(0);
  });
  it("bounds a batch to 20 submitted links", () => {
    expect(execute("Prepare links", { ...config, urls: Array.from({ length: 20 }, (_, i) => `https://mp.weixin.qq.com/s/${i}`).join("\n") })).toHaveLength(20);
    expect(() => execute("Prepare links", { ...config, urls: Array.from({ length: 21 }, (_, i) => `https://mp.weixin.qq.com/s/${i}`).join("\n") })).toThrow();
  });
  it("rejects non-WeChat URLs and credential-bearing URLs", () => {
    for (const urls of ["https://example.com/s/a", "https://mp.weixin.qq.com.evil.test/s/a", "http://mp.weixin.qq.com/s/a", "https://key@mp.weixin.qq.com/s/a", "https://mp.weixin.qq.com/profile"]) {
      expect(() => execute("Prepare links", { ...config, urls })).toThrow();
    }
  });
  it("maps successful Markdown without changing source or text", () => {
    const body = "# 文章标题\n\n正文";
    const result = execute("Validate article", { statusCode: 200, body }, { sourceUrl, ...config });
    expect(result.json).toEqual({ sourceUrl, ...config, title: "文章标题", markdown: body });
  });
  it("never archives quota errors, empty responses or JSON errors as articles", () => {
    for (const json of [{ statusCode: 429, body: "# error" }, { body: "# no status" }, { statusCode: 200, body: "" }, { statusCode: 200, body: '{"error":"blocked"}' }]) {
      expect(() => execute("Validate article", json)).toThrow();
    }
  });
  it("allows 20,000 characters and refuses longer text rather than truncating", () => {
    const body = "# " + "a".repeat(19998);
    expect(execute("Validate article", { statusCode: 200, body }).json.markdown).toBe(body);
    expect(() => execute("Validate article", { statusCode: 200, body: body + "a" })).toThrow();
  });
  it("requires Feishu business success and a saved record ID", () => {
    const success = execute("Confirm saved record", { statusCode: 200, body: { code: 0, data: { record: { record_id: "rec123" } } } }, { sourceUrl });
    expect(success.json).toEqual({ sourceUrl, recordId: "rec123", saved: true });
    for (const json of [{ statusCode: 200, body: { code: 99991663 } }, { statusCode: 200, body: { code: 0 } }, { statusCode: 403, body: { code: 0, data: { record: { record_id: "rec123" } } } }]) {
      expect(() => execute("Confirm saved record", json)).toThrow();
    }
  });
});