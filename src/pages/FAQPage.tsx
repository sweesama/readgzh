import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

import SEO from "@/components/SEO";

const faqs = [
  {
    q: "ReadGZH 是什么？",
    a: "ReadGZH 从已有的公开微信公众号文章链接提取正文，提供公开阅读页、Markdown、REST API 和 MCP。生成的文章可能出现在文章库中，请勿提交私密或未获授权的内容。",
  },
  {
    q: "AI 能直接读微信文章时，还需要转换吗？",
    a: "如果能核对标题、作者和文末细节，只想了解内容时可以直接提问。如果只看到验证页、缺少正文，或想保存 Markdown、对比多篇文章，可以用 ReadGZH 提取正文。已删除、仅含视频或需要授权的文章可能无法提取。",
  },
  {
    q: "支持哪些 AI 工具？",
    a: "可以把阅读链接发给能打开网页的 ChatGPT、Claude、Perplexity、Gemini 或 Kimi。能否读取特定链接取决于当前对话的工具和网站访问限制。如果打不开，点「复制全文」并把正文粘贴到对话中。",
  },
  {
    q: "使用 ReadGZH 需要注册吗？",
    a: "不注册也能用：未登录 / 未携带 API Key 时，新文章提取按每个 IP 每天 10 积分计。注册后每天可领取 30 积分；Lite 每月 300 积分，Pro 每月 2,000 积分，自动发放。每篇未缓存文章消耗 3 积分。",
  },
  {
    q: "转换后的文章会保存多久？",
    a: "转换后的文章会保存在我们的共享缓存中，可随时通过生成的链接访问；读取已缓存的文章不消耗积分（仍有基础的频率与滥用保护）。我们不承诺无限期保存，如遇权利人要求或内容违规，相关缓存可能被移除。",
  },
  {
    q: "有使用次数限制吗？",
    a: "匿名用户每天 10 积分（按 IP 限制），注册用户每天 30 积分（需手动领取），订阅用户每月最高 2,000 积分（自动发放）。每篇文章消耗 3 积分，缓存文章免费读取。",
  },
  {
    q: "支持哪些类型的微信文章？",
    a: "支持普通图文文章和图片消息（小绿书格式）。不支持视频号、小程序等非文章类型的内容。",
  },
  {
    q: "可以开发票吗？可以对公转账吗？",
    a: "个人订阅（Lite / Pro）通过 Stripe 收款，仅能提供 Stripe 电子收据，无法开具中国增值税发票。如果需要正规发票或用公司账户付款，请走「企业采购」通道：支持银行对公转账、支付宝、微信，可开具增值税电子普通发票（类目：信息技术服务*技术服务费），到账后 3 个工作日内发送到邮箱。可在定价页点击「联系采购」或访问 /enterprise 提交需求。",
  },
  {
    q: "ReadGZH 支持 MCP 协议吗？",
    a: "支持。ReadGZH 内置 MCP 服务端（POST https://api.readgzh.site/mcp-server），提供 readgzh.read、readgzh.get、readgzh.search、readgzh.list、readgzh.list_by_account 五个工具，支持匿名试用和 API Key 认证。另有支持 OAuth 登录的 MCP 端点，可直接接入 ChatGPT、Claude、Cursor 等支持 MCP 的客户端。",
  },
  {
    q: "支持豆包、DeepSeek 等国产 AI 吗？",
    a: "可以在豆包、DeepSeek、Kimi、通义千问等对话中粘贴正文。如果当前对话能访问阅读链接，也可以直接发送链接。支持 OpenAPI 或 MCP 的客户端还可以配置相应的接口。",
  },
  {
    q: "和微信自带的 AI 总结有什么区别？",
    a: "微信自带的总结只能在微信内查看，无法把内容交给其他 AI 工具继续处理。ReadGZH 把文章转换成公开可访问的精简页面和 Markdown，你可以把它交给任何 AI（ChatGPT、Claude、DeepSeek、豆包等）做总结、翻译、对比、入库等任意后续处理，也可以通过 API / MCP 接入自己的自动化流程。",
  },
  {
    q: "企业版怎么收费？按人头吗？",
    a: "不按人头收费，按团队共享积分池计费。团队版 ¥1,380/年（每月 3,000 积分）、企业版 ¥3,980/年（每月 12,000 积分）、旗舰版 ¥9,800/年（每月 40,000 积分），也提供价格更高的月付方案。价格为含税价，已包含开票成本。",
  },
];

const FAQPage = () => (
  <div className="min-h-screen bg-background">
    <SEO
      title="常见问题 FAQ - ReadGZH 微信文章 AI 阅读器"
      description="了解 AI 读微信文章时何时需要转换、如何核对正文，以及 ReadGZH 支持的 AI 工具、积分、缓存与使用限制。"
      path="/faq"
      ogType="website"
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }}
    />
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <Link to="/">
        <Button variant="ghost" size="sm" className="mb-6 gap-1.5">
          <ArrowLeft className="h-4 w-4" />返回首页
        </Button>
      </Link>
      <h1 className="text-3xl font-bold mb-6">常见问题 (FAQ)</h1>
      <div className="w-full">
        {faqs.map((faq, i) => (
          <details key={i} className="border-b">
            <summary className="cursor-pointer py-4 font-medium">{faq.q}</summary>
            <p className="pb-4 text-sm text-muted-foreground">{faq.a}</p>
          </details>
        ))}
      </div>
    </div>
  </div>
);

export default FAQPage;
