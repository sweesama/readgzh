// Identity is for cache lookup ONLY. Always fetch the original, complete URL:
// verification parameters such as chksm can be necessary for WeChat access.
export function normalizeWechatInput(raw: string | null | undefined): string {
  if (!raw) return "";
  let value = raw.trim().replace(/^[<"'\s]+|[>"'\s]+$/g, "");
  if (/^https?%3a/i.test(value)) {
    try { value = decodeURIComponent(value); } catch { /* preserve input */ }
  }
  if (/^(mp\.)?weixin\.qq\.com\//i.test(value)) value = `https://${value}`;
  return value;
}

export type WechatIdentity = { key: string; slug?: string; sn?: string };

export function wechatIdentity(raw: string): WechatIdentity | null {
  try {
    const url = new URL(normalizeWechatInput(raw));
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port) return null;
    if (url.hostname !== "mp.weixin.qq.com") return null;
    const short = url.pathname.match(/^\/s\/([A-Za-z0-9_-]{1,120})\/?$/);
    if (short) return { key: `short:${short[1]}`, slug: `s/${short[1]}` };
    if (url.pathname !== "/s") return null;
    const unique = (name: string) => {
      const values = url.searchParams.getAll(name);
      return values.length === 1 ? values[0] : null;
    };
    const biz = unique("__biz");
    const mid = unique("mid") ?? unique("appmsgid");
    const alternate = unique("appmsgid");
    if (unique("mid") && alternate && unique("mid") !== alternate) return null;
    const idx = unique("idx");
    const sn = unique("sn");
    if (!biz || !/^[A-Za-z0-9_+/=-]{1,150}$/.test(biz) || !mid || !/^\d{1,30}$/.test(mid) ||
        !idx || !/^\d{1,3}$/.test(idx) || !sn || !/^[a-fA-F0-9]{32}$/.test(sn)) return null;
    if (["__biz", "mid", "appmsgid", "idx", "sn"].some(name => url.searchParams.getAll(name).length > 1)) return null;
    return { key: JSON.stringify([biz, mid, idx, sn]), sn };
  } catch { return null; }
}

export async function findWechatCache<T extends { source_url?: string | null }>(
  raw: string,
  lookup: {
    bySlug: (slug: string) => Promise<T | null>;
    byUrl: (url: string) => Promise<T | null>;
    bySignature: (sn: string) => Promise<T[]>;
  },
): Promise<T | null> {
  const url = normalizeWechatInput(raw);
  const identity = wechatIdentity(url);
  if (identity?.slug) {
    const cached = await lookup.bySlug(identity.slug);
    if (cached) return cached;
  }
  const exact = await lookup.byUrl(url);
  if (exact) return exact;
  if (!identity?.sn) return null;
  // Bounded legacy lookup; never match an account or title alone. An unavailable
  // lookup is not a cache hit; normal extraction limits must still apply.
  const candidates = await lookup.bySignature(identity.sn);
  return candidates.find(row => row.source_url && wechatIdentity(row.source_url)?.key === identity.key) ?? null;
}