import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Copy, CheckCircle, Code, Globe, Bot, Search, BookOpen, Zap, Key, Cog } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import SEO from "@/components/SEO";
import { sampleReadUrl } from "@/lib/articlePrompt";

const SITE_URL = "https://readgzh.site";
const API_URL = "https://api.readgzh.site";

const CodeBlock = ({ children, label }: { children: string; label?: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(children);
    setCopied(true);
    toast({ title: "已复制" });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      {label && <div className="text-xs text-muted-foreground mb-1 font-medium">{label}</div>}
      <pre className="bg-muted/70 border rounded-lg p-4 overflow-x-auto text-sm font-mono leading-relaxed">
        <code>{children}</code>
      </pre>
      <Button
        size="icon"
        variant="ghost"
        className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={handleCopy}
      >
        {copied ? <CheckCircle className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
      </Button>
    </div>
  );
};

const DocsPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="开发者文档 - REST API 与 MCP 协议接入 | ReadGZH"
        description="ReadGZH 开发者文档：REST API 端点、MCP Server 协议、API Key 认证、积分计费、智能分块与 AI 摘要等接入方式说明。"
        path="/docs"
        ogType="website"
      />
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-3 max-w-4xl flex items-center justify-between">
          <Link to="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回首页
            </Button>
          </Link>
          <span className="text-sm font-semibold">开发者文档</span>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-4xl space-y-10">
        {/* Hero */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-4 py-1.5 rounded-full text-sm font-medium">
            <Code className="h-4 w-4" />
            Developer Docs
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">API & MCP 接入指南</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            让你的 AI 应用能够读取微信公众号文章。提供 REST API 和 MCP 协议两种接入方式。
          </p>
        </div>

        {/* Quick Start */}
        <section className="border-y py-6 space-y-3">
          <h2 className="text-xl font-semibold">现成工作流：收藏文章存入飞书</h2>
          <p className="text-muted-foreground">已有公众号链接，使用 n8n 转成 Markdown 并存入飞书多维表格。提供可下载模板，不提供公众号监控或最新文章发现。</p>
          <Button variant="outline" asChild><Link to="/guides/n8n-feishu-sync"><BookOpen className="mr-2 h-4 w-4" />查看教程与模板</Link></Button>
        </section>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              快速开始
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              先打开一篇已缓存的公开文章，检查标题、作者和原文链接。这个请求不需要密钥，不能用于验证密钥是否有效。
            </p>
            <CodeBlock label="浏览器打开示例正文">{sampleReadUrl}</CodeBlock>
            <p className="text-sm text-muted-foreground">
              普通 GET 请求默认返回 UTF-8 Markdown（<code>text/plain</code>）。如果密钥设有输出偏好，省略格式时使用该偏好。
              显式设置 <code>format=text</code> 或 <code>format=html</code> 优先。摘要模式另行返回 JSON。
            </p>
          </CardContent>
        </Card>

        {/* REST API */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              REST API
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Endpoint 1: Scrape */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">1. 抓取文章</h3>
              <p className="text-sm text-muted-foreground">
                提交微信文章链接，系统自动抓取内容并缓存，返回文章 ID 和短链接。
              </p>
              <CodeBlock label="POST 请求">
{`curl -X POST ${API_URL}/rd \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://mp.weixin.qq.com/s/xxxxx"}'`}
              </CodeBlock>
              <CodeBlock label="响应示例">
{`{
  "success": true,
  "articleId": "abc123-...",
  "slug": "s/article-title",
  "cached": false,
  "data": {
    "title": "文章标题",
    "author": "作者名",
    "content": "文章纯文本内容...",
    "publishTime": "2025-01-01",
    "sourceUrl": "https://mp.weixin.qq.com/s/..."
  }
}`}
              </CodeBlock>
            </div>

            {/* Endpoint 2: Read */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">2. 读取已缓存文章</h3>
              <p className="text-sm text-muted-foreground">
                通过 slug 或 ID 读取已缓存的文章。需要 Markdown 时可显式指定 format=text。
              </p>
              <CodeBlock label="GET 请求">
{`# 通过 slug
GET ${API_URL}/rd?s=article-title&format=text

# 通过 ID
GET ${API_URL}/rd?id=abc123-...`}
              </CodeBlock>
            </div>

            {/* Endpoint 2.5: Pagination */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">2.1 长文分页读取（?part=N）</h3>
              <p className="text-sm text-muted-foreground">
                长文章会自动拆分为约 40KB 的分块。通过 <code className="bg-muted px-1.5 py-0.5 rounded text-xs">part</code> 参数逐段读取。
                响应头 <code className="bg-muted px-1.5 py-0.5 rounded text-xs">X-Total-Parts</code> 和 <code className="bg-muted px-1.5 py-0.5 rounded text-xs">X-Current-Part</code> 指示总块数和当前块。
              </p>
              <CodeBlock label="分页读取">
{`# 读取第 1 部分
GET ${API_URL}/rd?s=article-title&part=1

# 读取第 2 部分
GET ${API_URL}/rd?s=article-title&part=2`}
              </CodeBlock>
            </div>

            {/* Endpoint 2.6: Summary */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">2.2 AI 智能摘要（?mode=summary）<span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">Pro</span></h3>
              <p className="text-sm text-muted-foreground">
                添加 <code className="bg-muted px-1.5 py-0.5 rounded text-xs">mode=summary</code> 参数，返回 AI 生成的 300-500 字结构化摘要（JSON 格式）。
                摘要结果会自动缓存，后续请求直接返回。<strong>此功能为 Pro 专属。</strong>
              </p>
              <CodeBlock label="摘要请求">
{`GET ${API_URL}/rd?s=article-title&mode=summary \\
  -H "Authorization: Bearer sk_live_你的Pro_Key"`}
              </CodeBlock>
              <CodeBlock label="响应示例">
{`{
  "success": true,
  "title": "文章标题",
  "author": "作者名",
  "summary": "📌 核心观点：...\n📋 关键要点：...\n🏷️ 标签：...",
  "content_url": "https://readgzh.site/article-slug",
  "total_parts": 3,
  "content_length": 12000
}`}
              </CodeBlock>
            </div>

            {/* Endpoint 3: One-step */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">3. 一步到位（推荐）</h3>
              <p className="text-sm text-muted-foreground">
                把完整的公开微信文章链接存入环境变量 WECHAT_URL，作为一个查询参数传给 /rd。
              </p>
              <CodeBlock label="GET 请求">
{`curl -G "${API_URL}/rd" \\
  --data-urlencode "url=$WECHAT_URL" --data "format=text"`}
              </CodeBlock>
              <p className="text-sm text-muted-foreground">
                长链接中的 &amp;、# 和已有的转义字符必须一起编码。使用客户端的查询参数功能时直接传入原始链接，让客户端编码一次。请勿把密钥放进 URL。
              </p>
            </div>
          </CardContent>
        </Card>

        {/* ChatGPT Action */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" />
              ChatGPT Action 接入（自定义 GPTs）
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              你可以将 ReadGZH 集成为 ChatGPT 的自定义 Action，让你的 GPTs 能直接读取微信文章。
            </p>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">1. 创建或编辑 GPTs</h3>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground">
                <li>打开 <a href="https://chat.openai.com/gpts/editor" target="_blank" rel="noopener" className="text-primary hover:underline">ChatGPT GPTs 编辑器</a></li>
                <li>点击「Configure」→「Actions」→「Create new action」</li>
                <li>在 Schema 输入框中选择「Import from URL」</li>
              </ol>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">2. 导入 OpenAPI 规范</h3>
              <p className="text-sm text-muted-foreground">
                粘贴以下 URL 导入 API 定义：
              </p>
              <CodeBlock label="OpenAPI Spec URL">
{`https://readgzh.site/.well-known/openapi.yaml`}
              </CodeBlock>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">3. 配置鉴权</h3>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground">
                <li>Authentication Type 选择「API Key」</li>
                <li>Auth Type 选择「Bearer」</li>
                <li>粘贴你的 API Key（<code className="bg-muted px-1.5 py-0.5 rounded text-xs">sk_live_...</code>，可在 <Link to="/dashboard" className="text-primary hover:underline">控制台</Link> 创建）</li>
              </ol>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">4. 设置 GPTs 指令</h3>
              <p className="text-sm text-muted-foreground">
                在 GPTs 的 Instructions 中添加以下内容：
              </p>
              <CodeBlock label="GPTs Instructions 示例">
{`当用户分享微信公众号文章链接（mp.weixin.qq.com）时，
使用 readgzh.read action 读取文章全文内容，
然后根据用户需求进行总结、翻译或分析。`}
              </CodeBlock>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">5. 测试</h3>
              <p className="text-sm text-muted-foreground">
                保存后，在 GPTs 对话中发送一个微信文章链接，GPTs 会自动调用 ReadGZH 读取全文。
              </p>
            </div>
          </CardContent>
        </Card>

        {/* MCP Protocol */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" />
              MCP 协议接入
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              支持 <a href="https://modelcontextprotocol.io" target="_blank" rel="noopener" className="text-primary hover:underline">Model Context Protocol (MCP)</a>，
              可直接在 Claude Desktop、Cursor 等工具中使用。
            </p>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">一键安装</h3>
              <p className="text-sm text-muted-foreground">
                如果你使用 Cursor，点击下面的按钮可直接添加 ReadGZH MCP：
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="cursor://anysphere.cursor-deeplink/mcp/install?name=readgzh&config=eyJ1cmwiOiJodHRwczovL2FwaS5yZWFkZ3poLnNpdGUvbWNwLXNlcnZlciJ9"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground hover:opacity-90 transition text-sm font-medium"
                >
                  <Bot className="h-4 w-4" /> 在 Cursor 中安装
                </a>
                <a
                  href="https://smithery.ai/server/@readgzh/readgzh"
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border hover:bg-muted transition text-sm font-medium"
                >
                  通过 Smithery 安装
                </a>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">手动配置</h3>
              <p className="text-sm text-muted-foreground">
                Claude Desktop / Cline / Continue 等支持 MCP 的客户端，添加以下配置即可：
              </p>
              <CodeBlock label="claude_desktop_config.json / cline_mcp_settings.json">
{`{
  "mcpServers": {
    "readgzh": {
      "url": "${API_URL}/mcp-server"
    }
  }
}`}
              </CodeBlock>
              <p className="text-xs text-muted-foreground">
                配置文件位置：Claude Desktop（macOS）<code className="bg-muted px-1 py-0.5 rounded">~/Library/Application Support/Claude/claude_desktop_config.json</code>，
                Cursor <code className="bg-muted px-1 py-0.5 rounded">~/.cursor/mcp.json</code>，
                Cline 在 VS Code 设置中搜索 <code className="bg-muted px-1 py-0.5 rounded">cline.mcpServers</code>。
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">可用工具</h3>
              <div className="grid gap-3">
                {[
                  {
                    icon: BookOpen,
                    name: "readgzh.read",
                    desc: "读取微信文章全文",
                    params: "url: 微信文章链接",
                  },
                  {
                    icon: Search,
                    name: "readgzh.search",
                    desc: "按关键词搜索已缓存文章",
                    params: "query: 搜索关键词",
                  },
                  {
                    icon: Globe,
                    name: "readgzh.list",
                    desc: "列出最近缓存的文章",
                    params: "limit: 返回数量（可选）",
                  },
                  {
                    icon: Globe,
                    name: "readgzh.list_by_account",
                    desc: "列出某个公众号已缓存的文章（仅限 ReadGZH 缓存范围，非全量存档）",
                    params: "account: 公众号名称；limit: 返回数量（可选）",
                  },

                  {
                    icon: Code,
                    name: "readgzh.get",
                    desc: "通过 slug 获取文章详情",
                    params: "slug: 文章短链接",
                  },
                ].map((tool) => (
                  <div key={tool.name} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <tool.icon className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <code className="text-sm font-semibold">{tool.name}</code>
                      <p className="text-sm text-muted-foreground">{tool.desc}</p>
                      <p className="text-xs text-muted-foreground mt-1">参数: {tool.params}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">使用示例</h3>
              <p className="text-sm text-muted-foreground">
                配置完成后，你可以在 Claude 中这样使用：
              </p>
              <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                <p className="font-medium">💬 你：</p>
                <p className="text-muted-foreground italic">请帮我读一下这篇微信文章 https://mp.weixin.qq.com/s/xxxxx</p>
                <p className="font-medium mt-3">🤖 Claude：</p>
                <p className="text-muted-foreground italic">好的，让我来读取这篇文章...（自动调用 ReadGZH 读取全文）</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* OpenClaw Skills */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cog className="h-5 w-5 text-primary" />
              OpenClaw Skills 接入
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              ReadGZH 提供原生 <a href="https://docs.openclaw.ai/tools/creating-skills" target="_blank" rel="noopener" className="text-primary hover:underline">OpenClaw Skill</a> 支持，
              可直接在 OpenClaw 中使用微信文章读取能力。
            </p>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">方式一：通过 MCP 接入（推荐）</h3>
              <p className="text-sm text-muted-foreground">
                OpenClaw 原生支持 MCP 协议。只需在 OpenClaw 的 MCP 配置中添加 ReadGZH 服务即可：
              </p>
              <CodeBlock label="OpenClaw MCP 配置">
{`{
  "mcpServers": {
    "readgzh": {
      "url": "${API_URL}/mcp-server"
    }
  }
}`}
              </CodeBlock>
              <p className="text-sm text-muted-foreground">
                配置完成后，OpenClaw 会自动发现 ReadGZH 提供的文章读取、搜索、列表等工具。
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">方式二：一键安装 Skill</h3>
              <p className="text-sm text-muted-foreground">
                如果 ReadGZH 已发布到 ClawHub，可直接一键安装：
              </p>
              <CodeBlock label="通过 ClawHub 安装（推荐）">
{`clawhub install readgzh`}
              </CodeBlock>
              <p className="text-sm text-muted-foreground">或者手动下载安装：</p>
              <CodeBlock label="手动安装">
{`mkdir -p ~/.openclaw/workspace/skills/readgzh
curl -o ~/.openclaw/workspace/skills/readgzh/SKILL.md \\
  https://readgzh.site/.well-known/SKILL.md`}
              </CodeBlock>
              <p className="text-sm text-muted-foreground">
                安装后重启 OpenClaw，当用户提到「微信」「公众号」或分享 mp.weixin.qq.com 链接时，Skill 会自动触发。
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">配置 API Key（可选）</h3>
              <p className="text-sm text-muted-foreground">
                如需使用带鉴权的 API（更高配额），在 Skill 配置中添加 API Key：
              </p>
              <CodeBlock label="config.yaml">
{`api_key: "sk_live_你的Key"`}
              </CodeBlock>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">使用示例</h3>
              <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                <p className="font-medium">💬 你：</p>
                <p className="text-muted-foreground italic">帮我读一下这篇微信文章 https://mp.weixin.qq.com/s/xxxxx</p>
                <p className="font-medium mt-3">🤖 OpenClaw：</p>
                <p className="text-muted-foreground italic">正在使用 ReadGZH 读取文章...（自动调用 readgzh skill）</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 国内 AI 平台接入 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              国内 AI 平台接入
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              ReadGZH 提供标准 REST API 和 OpenAPI 规范，可无缝接入主流国内 AI 平台。
            </p>

            {/* Coze */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">Coze（扣子）</h3>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground">
                <li>在 Coze 中创建或编辑 Bot，进入「插件」→「创建插件」</li>
                <li>选择「通过 URL 导入」，粘贴 OpenAPI 规范地址：</li>
              </ol>
              <CodeBlock label="OpenAPI Spec URL">
{`https://readgzh.site/.well-known/openapi.yaml`}
              </CodeBlock>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground" start={3}>
                <li>鉴权方式选择「Bearer Token」，填入你的 API Key</li>
                <li>保存后即可在 Bot 对话中发送微信链接，自动调用 ReadGZH</li>
              </ol>
            </div>

            {/* Dify */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">Dify</h3>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground">
                <li>进入 Dify 应用编辑器，添加「自定义工具」</li>
                <li>选择「从 URL 导入 OpenAPI Schema」，粘贴：</li>
              </ol>
              <CodeBlock label="OpenAPI Spec URL">
{`https://readgzh.site/.well-known/openapi.yaml`}
              </CodeBlock>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground" start={3}>
                <li>在鉴权设置中选择「API Key (Bearer)」，填入 Key</li>
                <li>工具会自动解析出 ReadGZH 提供的文章读取操作</li>
              </ol>
            </div>

            {/* FastGPT */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">FastGPT</h3>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground">
                <li>在 FastGPT 应用中添加「HTTP 插件」</li>
                <li>请求方式选择 GET，URL 填入：</li>
              </ol>
              <CodeBlock label="API 请求">
{`${API_URL}/rd`}
              </CodeBlock>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground" start={3}>
                <li>添加 Header：<code className="bg-muted px-1.5 py-0.5 rounded text-xs">Authorization: Bearer sk_live_你的Key</code></li>
                <li>查询参数 url 填入完整微信链接，format 填 text。由 HTTP 客户端编码参数。</li>
                <li>返回类型选择「文本」，读取 Markdown 正文。</li>
              </ol>
            </div>

            <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
              💡 <strong>通用原则：</strong>任何支持 OpenAPI/Swagger 导入或 HTTP 请求的 AI 平台，
              都可以通过 ReadGZH 的 API 接入微信文章读取能力。
              API Key 可在 <Link to="/dashboard" className="text-primary hover:underline">开发者控制台</Link> 免费获取。
            </p>
          </CardContent>
        </Card>

        {/* API Key Authentication */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5 text-primary" />
              API Key 鉴权
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              匿名读取公开文章的额度为每个 IP 每天 10 积分。每篇未缓存文章消耗 3 积分，缓存读取不扣积分，仍受频率限制。
              注册后可在 <Link to="/dashboard" className="text-primary hover:underline">开发者控制台</Link> 创建 Key，每天可领 30 积分。
              网页操作见 <Link to="/guides/ai-read-wechat" className="text-primary hover:underline">如何让 AI 读取微信公众号文章</Link>。
            </p>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">获取 API Key</h3>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground">
                <li>前往 <Link to="/dashboard" className="text-primary hover:underline">开发者控制台</Link>，使用邮箱验证码、Google 或 Apple 登录</li>
                <li>点击「创建 Key」生成一个 <code className="bg-muted px-1.5 py-0.5 rounded text-xs">sk_live_...</code> 格式的密钥</li>
                <li>每天点击「领取今日积分」获取 30 积分</li>
                <li>需要更多积分？<Link to="/pricing" className="text-primary hover:underline">查看订阅套餐与加量包</Link>：Lite ¥9/月起；也可按需购买加量包，¥15/500 积分起，无需订阅，购买积分永久有效</li>
              </ol>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">购买积分有效期</h3>
              <p className="text-sm text-muted-foreground">
                新购及历史购买且未消费、未退款的加量包积分均永久有效，不因自然月切换或订阅到期而清零，无需手动转换。已消费或已退款的积分不恢复。
              </p>
              <p className="text-sm text-muted-foreground">
                永久有效仅适用于购买加量包；免费每日积分、订阅月度配额及邀请等赠送积分仍按各自规则使用。购买与余额查看请前往 <Link to="/dashboard" className="text-primary hover:underline">控制台</Link>。
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">使用方式</h3>
              <p className="text-sm text-muted-foreground">
                将密钥保存在本地环境变量 READGZH_API_KEY 中，通过 Authorization 请求头发送。
              </p>
              <CodeBlock label="带鉴权的 API 请求">
{`curl -G "${API_URL}/rd" \\
  --data-urlencode "url=$WECHAT_URL" --data "format=text" \\
  -H "Authorization: Bearer $READGZH_API_KEY"`}
              </CodeBlock>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-lg">错误响应</h3>
              <div className="grid gap-2 text-sm">
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <code className="font-semibold text-destructive shrink-0">401</code>
                  <div>
                    <p className="text-muted-foreground">未提供 API Key 或 Key 无效</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <code className="font-semibold text-orange-500 shrink-0">402</code>
                  <div>
                    <p className="text-muted-foreground">API Key 积分已用完。响应包含 <code className="bg-muted px-1 rounded text-xs">pricing_url</code> 和 <code className="bg-muted px-1 rounded text-xs">dashboard_url</code> 引导充值</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <code className="font-semibold text-orange-500 shrink-0">403</code>
                  <div>
                    <p className="text-muted-foreground">功能需要 Pro 套餐（如 <code className="bg-muted px-1 rounded text-xs">?mode=summary</code>）</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <code className="font-semibold text-destructive shrink-0">429</code>
                  <div>
                    <p className="text-muted-foreground">请求过于频繁或已达到额度限制。请查看响应提示，核对凭据或稍后再试。</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Usage Notes */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              📋 使用须知
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <ul className="list-disc pl-5 space-y-2">
              <li>支持微信公众号普通图文文章和图片消息（小绿书）两种格式</li>
              <li>仅支持微信公众号链接（mp.weixin.qq.com）</li>
              <li>文章内容会自动缓存，重复请求不会重新抓取</li>
              <li>图片消息会提取所有图片和文字描述</li>
              <li>网页版免费使用；API 调用需持有 API Key（未授权请求受严格频率限制），免费用户每日 30 积分（需领取），订阅用户每月最高 2,000 积分（自动发放）</li>
              <li>请遵守相关法律法规，仅用于个人学习和研究</li>
            </ul>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground pb-8 space-y-2">
          <p>
            MCP 服务端地址：<code className="bg-muted px-2 py-0.5 rounded text-xs">{API_URL}/mcp-server</code>
          </p>
          <p>
            <Link to="/" className="text-primary hover:underline">← 返回首页</Link>
          </p>
          <p className="mt-4 text-xs text-muted-foreground/60">
            © <span className="font-medium">Mzu</span> · <a href="https://readgzh.site" className="hover:underline">readgzh.site</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default DocsPage;
