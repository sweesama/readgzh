const READ_NAMES = new Set(["readgzh.read", "readgzh-read", "readgzh__readgzh-read", "read_wechat_article"]);

export function readerToolCall(value: unknown): { id: string | number; url: string } | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const rpc = value as Record<string, unknown>;
  if (rpc.jsonrpc !== "2.0" || rpc.method !== "tools/call" ||
      (typeof rpc.id !== "string" && typeof rpc.id !== "number")) return null;
  if (!rpc.params || typeof rpc.params !== "object" || Array.isArray(rpc.params)) return null;
  const params = rpc.params as Record<string, unknown>;
  if (typeof params.name !== "string" || !READ_NAMES.has(params.name) ||
      !params.arguments || typeof params.arguments !== "object" || Array.isArray(params.arguments)) return null;
  const args = params.arguments as Record<string, unknown>;
  return typeof args.url === "string" ? { id: rpc.id, url: args.url } : null;
}