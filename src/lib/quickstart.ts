// Dashboard quick-start: request building and copy-ready snippets.
// The API key only ever travels in the Authorization header, never in a URL.

export const API_BASE = "https://api.readgzh.site";
export const KEY_PLACEHOLDER = "sk_live_你的Key";
/** A cached public article: reading it costs 0 credits. */
export const SAMPLE_ARTICLE_SLUG = "0oYf5WLZHdLpBoNUO1tePQ";

export function isWechatArticleUrl(input: string): boolean {
  return /(^|[/.])weixin\.qq\.com\//.test(input.trim());
}

export function buildTestRequest(input: string, apiKey: string): { url: string; headers: Record<string, string> } {
  const trimmed = input.trim();
  const url = trimmed
    ? `${API_BASE}/rd?url=${encodeURIComponent(trimmed)}&format=text`
    : `${API_BASE}/rd?s=${SAMPLE_ARTICLE_SLUG}&format=text`;
  return { url, headers: { Authorization: `Bearer ${apiKey.trim()}` } };
}

/** Zero-cost request that rejects unknown keys with 401; cached reads alone do not check the key. */
export function buildKeyCheckRequest(apiKey: string): { url: string; headers: Record<string, string> } {
  return { url: `${API_BASE}/articles-api/recent?limit=1`, headers: { Authorization: `Bearer ${apiKey.trim()}` } };
}

export type QuickStartSnippets = { curl: string; mcp: string; python: string };

export function buildSnippets(apiKey?: string | null): QuickStartSnippets {
  const key = apiKey?.trim() || KEY_PLACEHOLDER;
  return {
    curl: `curl "${API_BASE}/rd?url=微信文章链接" \\\n  -H "Authorization: Bearer ${key}"`,
    mcp: JSON.stringify(
      { mcpServers: { readgzh: { url: `${API_BASE}/mcp-server`, headers: { Authorization: `Bearer ${key}` } } } },
      null,
      2,
    ),
    python: [
      "import requests",
      "",
      `API_KEY = "${key}"`,
      'article = "https://mp.weixin.qq.com/s/xxxx"  # 换成你的文章链接',
      "",
      "r = requests.get(",
      `    "${API_BASE}/rd",`,
      '    params={"url": article, "format": "text"},',
      '    headers={"Authorization": f"Bearer {API_KEY}"},',
      ")",
      "r.raise_for_status()",
      "print(r.text)  # Markdown 正文，可直接写入知识库",
    ].join("\n"),
  };
}
