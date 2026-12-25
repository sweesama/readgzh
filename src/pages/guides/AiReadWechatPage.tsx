import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import {
  ArrowLeft,
  ArrowRight,
  Link2,
  ClipboardCopy,
  Code,
  Key,
  AlertTriangle,
  ShieldCheck,
  Coins,
} from "lucide-react";
import Footer from "@/components/home/Footer";
import SEO from "@/components/SEO";
import { sampleReadUrl } from "@/lib/articlePrompt";
import ReadingPrompt from "@/components/ReadingPrompt";

const title = "ChatGPT 打不开公众号文章怎么办？让 AI 读取正文并核对出处";
const description = "已有微信公众号文章链接时，如何让 ChatGPT、Claude、DeepSeek 或豆包读到正文？通过一篇公开示例学习核对文末、补充缺失图表，以及复制全文和使用 API 或 MCP 的方法。";

const faqs = [
  {
    q: "怎么判断 AI 读到了文章末尾？",
    a: "请它说出标题、作者和最后一段的具体内容，再与微信原文核对。若只复述标题、摘要或验证提示，请补充缺失的正文。图片中的表格和数字需要单独核对。",
  },
  {
    q: "ChatGPT 能直接打开我给它的链接吗？",
    a: "有时可以。先把公开微信链接发给 ChatGPT，请它指出文末的具体细节并与原文核对。若能读到所需内容，就可以直接提问。如果对话无法打开网页，请粘贴有权分享的正文。",
  },
  {
    q: "为什么 AI 说它读不到我的微信链接？",
    a: "你和 AI 可能使用不同的浏览器、登录状态和网络环境。同一个链接在微信里能打开，AI 却可能只看到标题或验证页。可以尝试 ReadGZH 的公开阅读链接。如果仍然打不开，点「复制全文」并粘贴到对话中。",
  },
  {
    q: "转换一篇文章要多少积分？",
    a: "未缓存的文章统一 3 积分/篇。已被别人转换过的文章命中缓存，读取不消耗积分（仍有基础的频率与滥用保护）。",
  },
  {
    q: "不注册能用吗？额度是多少？",
    a: "可以。未登录 / 未携带 API Key 时，新文章提取按每个 IP 每天 10 积分计。注册后创建免费 API Key，每天可领取 30 积分；Lite 每月 300 积分，Pro / Pro Lifetime 每月 2,000 积分，自动发放无需每日领取。",
  },
  {
    q: "哪些文章转换不了？",
    a: "已被删除的文章、仅含视频号内容的推文、需要授权或登录才能查看的内容，可能无法提取。即使返回了正文，也请核对末段、图片和表格。",
  },
  {
    q: "转换后的内容会被公开吗？",
    a: "会。转换后的文章页面是公开可访问的，也可能出现在文章库中。请不要转换涉及个人隐私、内部资料或未授权传播的内容；请遵守原作者的版权与平台规则，并在引用时注明来源。",
  },
];

const Step = ({ n, title, children }: { n: string; title: string; children: React.ReactNode }) => (
  <div className="relative pl-12">
    <span className="absolute left-0 top-0 h-8 w-8 rounded-full bg-primary/10 text-primary font-semibold flex items-center justify-center text-sm">
      {n}
    </span>
    <h4 className="font-semibold mb-1">{title}</h4>
    <div className="text-sm text-muted-foreground leading-relaxed space-y-2">{children}</div>
  </div>
);

const AiReadWechatPage = () => (
  <div className="min-h-screen bg-background">
    <SEO
      title={title}
      description={description}
      path="/guides/ai-read-wechat"
      ogType="article"
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: title,
          description,
          inLanguage: "zh-CN",
          author: { "@type": "Organization", name: "ReadGZH", url: "https://readgzh.site" },
          datePublished: "2026-08-01",
          dateModified: "2026-12-16",
          mainEntityOfPage: "https://readgzh.site/guides/ai-read-wechat",
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
        {
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: "如何让 AI 读取微信公众号文章",
          inLanguage: "zh-CN",
          step: [
            { "@type": "HowToStep", name: "复制微信文章链接", text: "在微信中点击右上角「…」→ 复制链接，得到 mp.weixin.qq.com 开头的地址。" },
            { "@type": "HowToStep", name: "用 ReadGZH 转换", text: "把有权公开分享的文章链接粘贴到 ReadGZH 首页，生成公开阅读页。" },
            { "@type": "HowToStep", name: "把结果交给 AI", text: "AI 能联网时点「复制提问和链接」，无法打开网页时点「复制全文」，粘贴到对话中。" },
            { "@type": "HowToStep", name: "核对结果", text: "核对标题、作者和正文末段，再按原文检查关键图表。" },
          ],
        },
      ]}
    />

    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <Link to="/">
        <Button variant="ghost" size="sm" className="mb-6 gap-1.5">
          <ArrowLeft className="h-4 w-4" />返回首页
        </Button>
      </Link>

      <header className="mb-10">
        <p className="text-sm text-primary font-medium mb-2">使用指南</p>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4 text-balance">
          {title}
        </h1>
        <p className="text-muted-foreground leading-relaxed">
          如果 AI 打开微信链接后只看到了标题或验证页，可以把公开文章链接粘贴到
          <Link to="/" className="text-primary underline">ReadGZH 首页</Link>，点「生成」，再从结果页复制提问和链接。
          如果当前对话不能打开网页，直接复制全文。生成的页面可公开访问，请勿提交私密或未获授权的内容。
        </p>
      </header>

      <nav aria-label="按任务选择指南" className="mb-8 flex flex-wrap gap-4 text-sm text-primary underline">
        <a href="#check-reading">核对读文结果</a>
        <Link to="/guides/wechat-to-markdown">公众号转 Markdown 与保存正文</Link>
        <Link to="/guides/compare-wechat-articles">多篇公众号文章对比</Link>
      </nav>
      {/* Quick CTA */}
      <Card className="mb-10 border-primary/30 bg-primary/5">
        <CardContent className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-semibold">先试一下最快的方式</p>
            <p className="text-sm text-muted-foreground">粘贴一条微信文章链接，生成 AI 可读页面。</p>
          </div>
          <Link to="/">
            <Button className="gap-1.5 w-full sm:w-auto">
              立即转换<ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Scenario A */}
      <section className="mb-12">
        <div className="flex items-start gap-2 mb-3">
          <Link2 className="h-5 w-5 text-primary shrink-0 mt-1.5" />
          <h2 className="text-2xl font-bold">方案 A：AI 能访问网页时，直接给它可读链接</h2>
        </div>
        <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
          先试微信原文。若 AI 只得到标题、验证页或部分正文，再用下面的方法。联网的对话也可能打不开特定链接。
        </p>
        <div className="space-y-6">
          <Step n="1" title="复制微信文章链接">
            <p>在微信里打开文章 → 右上角「…」→「复制链接」，得到 <code className="bg-muted px-1 rounded">https://mp.weixin.qq.com/s/...</code>。</p>
          </Step>
          <Step n="2" title="在 ReadGZH 首页粘贴并生成">
            <p>粘贴后点击「生成」。系统会在服务端抓取文章、剥离样式与微信私有标签，生成一个公开可访问的精简页面。</p>
          </Step>
          <Step n="3" title="把链接和提问一起复制">
            <p>在结果页点「复制提问和链接」，把这段话粘贴到 AI 对话。想自己提问时，点「复制链接」即可。</p>
          </Step>
          <Step n="4" title="核对再使用">
            <p>核对标题和末段，再抽查一个数字或例子。遇到缺页或图表缺失时，请补充原文片段或截图。</p>
          </Step>
        </div>
      </section>

      <section id="check-reading" aria-labelledby="check-heading" className="mb-12 scroll-mt-16 rounded-xl border bg-card p-5 sm:p-6">
        <h2 id="check-heading" className="text-xl font-bold">用一篇文章核对 AI 读到了哪里</h2>
        <p className="mt-3 text-sm leading-7">
          试用公众号「奇怪又浪漫的古典诗人」的文章
          <a className="text-primary underline" href={sampleReadUrl} target="_blank" rel="noopener noreferrer">《赛博贱籍：为什么我的AI不配读公众号？给你的龙虾也免费开个眼。》</a>。
          先把示例提问发给 AI，再展开下面的核对项。
        </p>
        <p className="mt-2 text-xs text-muted-foreground">这是作者当时的体验记录；文中历史额度与接入方式请以当前文档和定价页为准。</p>
        <div className="my-4">
          <ReadingPrompt readUrl={sampleReadUrl} example />
        </div>
        <details className="border-t pt-3 text-sm leading-7">
          <summary className="cursor-pointer font-medium">查看标题以外的两个核对项</summary>
          <ul className="ml-5 mt-2 list-disc space-y-1">
            <li>请 AI 说出文末关于技术初衷的原句：「技术诞生的初衷，从来都不是为了建墙，而是为了搭桥。」</li>
            <li>检查出处是否指向<a className="text-primary underline" href="https://mp.weixin.qq.com/s/J26abMNMIvXnwNQ79RqY0Q" target="_blank" rel="noopener noreferrer">微信原文</a>，并区分作者、提取服务和文末服务说明。</li>
          </ul>
          <p className="mt-2 text-muted-foreground">2026 年 12 月 25 日核对了这篇缓存文章的 Markdown。答对这些问题只能说明相关片段可见，仍需检查正文和图表。</p>
        </details>
      </section>

      {/* Scenario B */}
      <section className="mb-12">
        <div className="flex items-start gap-2 mb-3">
          <ClipboardCopy className="h-5 w-5 text-primary shrink-0 mt-1.5" />
          <h2 className="text-2xl font-bold">方案 B：AI 不能联网时，复制正文粘贴过去</h2>
        </div>
        <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
          适合无法访问网页的 ChatGPT、Claude、DeepSeek、豆包或 Kimi 会话。
        </p>
        <div className="space-y-6">
          <Step n="1" title="照方案 A 完成转换">
            <p>拿到 ReadGZH 的文章结果页。</p>
          </Step>
          <Step n="2" title="点「复制全文」">
            <p>顶部的「复制内容」和文末的「复制全文」都可复制纯文本。粘贴前检查标题、作者、日期和原文链接是否齐全。</p>
          </Step>
          <Step n="3" title="粘贴进 AI 对话">
            <p className="bg-muted rounded-lg p-3 font-mono text-xs leading-relaxed">
              以下是一篇微信公众号文章的正文，请基于它回答我的问题，不要引入文中没有的信息：<br />
              ---<br />
              &lt;粘贴正文&gt;
            </p>
          </Step>
          <Step n="4" title="正文太长怎么办">
            <p>超长文章可分段粘贴，每段前标注「第 N 段，共 M 段，先不要总结」，全部贴完后再提问。若你用的是 API，可以用 <code className="bg-muted px-1 rounded">&amp;part=N</code> 分块读取。</p>
          </Step>
        </div>
      </section>

      {/* Scenario C */}
      <section className="mb-12">
        <div className="flex items-start gap-2 mb-3">
          <Code className="h-5 w-5 text-primary shrink-0 mt-1.5" />
          <h2 className="text-2xl font-bold">方案 C：开发者与自动化，用 REST API / MCP</h2>
        </div>
        <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
          适合批量处理、工作流（Coze / Dify / n8n）、以及 Cursor、Claude Code 等支持 MCP 的编辑器与 Agent。
        </p>
        <div className="space-y-4 text-sm">
          <div className="rounded-lg border bg-card p-4">
            <p className="font-medium mb-2">REST API</p>
            <pre className="bg-muted rounded p-3 overflow-x-auto text-xs"><code>{`curl -G "https://api.readgzh.site/rd" \\
  --data-urlencode "url=$WECHAT_URL" --data "format=text"`}</code></pre>
            <p className="text-muted-foreground mt-2">
              把完整的公开微信链接存入环境变量 WECHAT_URL。用 curl 的 --data-urlencode 保留长链接中的参数。普通 GET 请求默认返回 UTF-8 Markdown，显式指定 format=text 可覆盖密钥的输出偏好。
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="font-medium mb-2">MCP Server</p>
            <p className="text-muted-foreground">
              端点 <code className="bg-muted px-1 rounded break-all">POST https://api.readgzh.site/mcp-server</code>，在支持 MCP 的客户端里配置后，Agent 可以直接调用读取工具。
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="font-medium mb-2">在客户端配置凭据</p>
            <p className="text-muted-foreground">
              匿名试用有额度和频率限制。需要使用个人额度时，在客户端的凭据设置中配置 Authorization 请求头。不要把密钥放进链接、提示词或聊天记录。
            </p>
          </div>
          <p className="text-muted-foreground leading-7">
            已有一批公开链接？用
            <a className="text-primary underline" href="https://n8n.io/workflows/19544-archive-queued-wechat-articles-from-google-sheets-to-google-drive-with-readgzh/">
              n8n 模板从 Google Sheets 读取链接并保存到 Drive
            </a>
            ，或查看<Link className="text-primary underline" to="/guides/n8n-feishu-sync">飞书多维表格工作流</Link>。两种流程都需要你提供文章链接。
          </p>
          <Link to="/docs">
            <Button variant="outline" className="gap-1.5">
              <Code className="h-4 w-4" />查看开发者文档
            </Button>
          </Link>
        </div>
      </section>

      {/* Limits */}
      <section className="mb-12">
        <div className="flex items-center gap-2 mb-4">
          <Coins className="h-5 w-5 text-primary" />
          <h2 className="text-2xl font-bold">真实额度与消耗</h2>
        </div>
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/60">
              <tr>
                <th className="text-left p-3 font-medium">场景</th>
                <th className="text-left p-3 font-medium">额度 / 消耗</th>
              </tr>
            </thead>
            <tbody className="[&>tr]:border-t">
              <tr><td className="p-3">未缓存文章（任何方式）</td><td className="p-3">3 积分 / 篇</td></tr>
              <tr><td className="p-3">已缓存文章</td><td className="p-3">不消耗积分（仍有频率与滥用保护）</td></tr>
              <tr><td className="p-3">未登录 / 无 API Key</td><td className="p-3">每 IP 每天 10 积分</td></tr>
              <tr><td className="p-3">免费注册 API Key</td><td className="p-3">每天 30 积分，需每日领取</td></tr>
              <tr><td className="p-3">Lite</td><td className="p-3">每月 300 积分，自动发放</td></tr>
              <tr><td className="p-3">Pro / Pro Lifetime</td><td className="p-3">每月 2,000 积分，自动发放</td></tr>
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/dashboard">
            <Button className="gap-1.5"><Key className="h-4 w-4" />创建免费 API Key</Button>
          </Link>
          <Link to="/pricing">
            <Button variant="outline">对比套餐</Button>
          </Link>
        </div>
      </section>

      {/* Pitfalls */}
      <section className="mb-12">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="h-5 w-5 text-primary" />
          <h2 className="text-2xl font-bold">常见错误与限制</h2>
        </div>
        <ul className="space-y-3 text-sm text-muted-foreground">
          <li><strong className="text-foreground">AI 只看到了标题</strong> — 先让它指出正文依据。拿不到内容时，改用可读链接或粘贴正文。</li>
          <li><strong className="text-foreground">AI 声称读了但内容对不上</strong> — 请核对原文和模型引用的段落，必要时用方案 B 补充正文。</li>
          <li><strong className="text-foreground">提取失败</strong> — 确认原文仍可公开访问。已删除、付费或仅含视频的文章可能无法提取。</li>
          <li><strong className="text-foreground">遇到限流</strong> — 按返回提示稍后再试。如需使用个人额度，请检查客户端凭据。</li>
          <li><strong className="text-foreground">超长文章被截断</strong> — 用 <code className="bg-muted px-1 rounded">&amp;part=N</code> 分块读取，或分段粘贴。</li>
          <li><strong className="text-foreground">视频、小程序、投票等交互内容</strong> — 只能保留跳转入口，无法转成文本。</li>
        </ul>
      </section>

      {/* Privacy */}
      <section className="mb-12">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h2 className="text-2xl font-bold">隐私与合规提示</h2>
        </div>
        <ul className="space-y-3 text-sm text-muted-foreground">
          <li>转换后的页面是<strong className="text-foreground">公开可访问</strong>的，并可能出现在文章库中。不要转换内部资料、含个人隐私或未授权传播的内容。</li>
          <li>文章版权属于原作者。ReadGZH 只做格式转换，请在引用、摘录时注明原文出处并保留原文链接。</li>
          <li>如果你是权利人并希望移除某篇缓存，可通过留言板或支持邮箱联系我们。</li>
          <li>请遵守微信公众平台与你所在地区的相关规定，不要用于批量抓取或商业转载。</li>
        </ul>
      </section>

      {/* FAQ */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-4">常见问题</h2>
        <div className="w-full">
          {faqs.map((f, i) => (
            <details key={i} className="border-b">
              <summary className="cursor-pointer py-4 font-medium">{f.q}</summary>
              <p className="pb-4 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <Card className="border-primary/30">
        <CardHeader>
          <CardTitle className="text-lg">现在就试试</CardTitle>
          <CardDescription>先转换一篇文章，用得顺手再考虑 API Key 和套餐。</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-3">
          <Link to="/" className="flex-1">
            <Button className="w-full gap-1.5">立即转换<ArrowRight className="h-4 w-4" /></Button>
          </Link>
          <Link to="/dashboard" className="flex-1">
            <Button variant="outline" className="w-full gap-1.5"><Key className="h-4 w-4" />创建免费 API Key</Button>
          </Link>
          <Link to="/docs" className="flex-1">
            <Button variant="ghost" className="w-full gap-1.5"><Code className="h-4 w-4" />开发者文档</Button>
          </Link>
        </CardContent>
      </Card>
    </div>

    <Footer />
  </div>
);

export default AiReadWechatPage;

// Route metadata for scripts/prerender.tsx and App.tsx, not a second component.
// eslint-disable-next-line react-refresh/only-export-components
export const prerenderPages = [{ path: "/guides/ai-read-wechat", Component: AiReadWechatPage }];
