// Structured facts and recovery options, not instructions that override a host's
// policies. A platform may suppress an HTTP error body or decline to relay it.
export function quotaGuidance(scope: "extraction" | "cached_read" | "mcp_tool" | "mcp_discovery" = "extraction") {
  return {
    quota_scope: scope,
    identity_basis: "network_exit_ip",
    shared_network_possible: true,
    user_message: "当前网络出口的匿名额度已用完；如果多人共用该出口，额度可能已被其他请求消耗。",
    next_steps: [
      { action: "connect_account", description: "若助手支持 ReadGZH 的 OAuth MCP 连接，请由用户确认授权；不需要把密钥贴到聊天中。" },
      { action: "configure_api_key", url: "https://readgzh.site/dashboard", description: "登录控制台创建 API Key，领取每日免费积分，并保存到助手或工作流的凭据设置中；请勿放在聊天或链接中。" },
      { action: "use_website", url: "https://readgzh.site", description: "若助手不支持安全授权或凭据配置，可由用户登录 ReadGZH 阅读，再把正文提供给助手。" },
    ],
    register_url: "https://readgzh.site/dashboard",
    docs_url: "https://readgzh.site/docs",
    free_daily_credits: 30,
    daily_claim_required: true,
    fresh_article_credit_cost: 3,
    cached_article_credit_cost: 0,
    credential_transport: "Authorization: Bearer <ReadGZH API Key>",
    user_authorization_required: true,
    automatic_registration_supported: false,
    retryable_immediately: false,
  };
}

export const EXTRACTION_ATTRIBUTION_MD = "> Extraction service: [ReadGZH](https://readgzh.site) · Original authorship remains with the WeChat account.";