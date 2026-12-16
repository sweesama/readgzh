// Shared homepage structured data (WebSite + Organization + WebApplication), also mirrored in index.html.
export const SITE_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://readgzh.site/#website",
      "name": "ReadGZH",
      "url": "https://readgzh.site",
      "inLanguage": "zh-CN",
      "publisher": {
        "@id": "https://readgzh.site/#org"
      },
      "about": {
        "@id": "https://readgzh.site/#app"
      }
    },
    {
      "@type": "Organization",
      "@id": "https://readgzh.site/#org",
      "name": "ReadGZH",
      "url": "https://readgzh.site",
      "logo": "https://readgzh.site/logo.png",
      "email": "sweeyeah@hotmail.com",
      "sameAs": [
        "https://github.com/sweesama",
        "https://clawhub.io/skills/readgzh"
      ]
    },
    {
      "@type": "WebApplication",
      "name": "ReadGZH",
      "url": "https://readgzh.site",
      "description": "ReadGZH 从用户提供的公开微信公众号文章链接提取正文，生成公开阅读页和 Markdown。可复制正文交给 AI 阅读、对比和核对出处，也可通过 REST API 或 MCP 接入工作流。",
      "applicationCategory": "UtilityApplication",
      "operatingSystem": "Web",
      "inLanguage": [
        "zh-CN",
        "en"
      ],
      "featureList": [
        "Server-side extraction pipeline for WeChat articles",
        "Strips inline styles, class and data attributes to reduce tokens",
        "CDN image proxy for article images",
        "Cross-agent shared cache (cached reads cost no credits)",
        "Image-post (小绿书) full parsing",
        "Smart chunking for long articles (40KB+ auto-split)",
        "AI-generated structured summaries (Pro)",
        "MCP Server protocol support",
        "UTF-8 Markdown and optional HTML output"
      ],
      "softwareVersion": "2.1",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "CNY",
        "description": "免费套餐：注册后每日可领取 30 积分，每篇未缓存文章 3 积分，缓存文章读取不扣积分"
      },
      "potentialAction": {
        "@type": "UseAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "https://api.readgzh.site/rd?url={wechat_url}",
          "actionPlatform": [
            "http://schema.org/DesktopWebPlatform"
          ],
          "description": "粘贴微信公众号文章链接，获取 AI 可读的纯净内容"
        }
      },
      "sameAs": [
        "https://github.com/sweesama",
        "https://clawhub.io/skills/readgzh"
      ],
      "keywords": "微信公众号,AI阅读,WeChat,ChatGPT,Claude,Perplexity,API,MCP",
      "@id": "https://readgzh.site/#app",
      "publisher": {
        "@id": "https://readgzh.site/#org"
      }
    }
  ]
};
