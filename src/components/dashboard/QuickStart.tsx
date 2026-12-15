import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, Copy, Download, Loader2, Play, Rocket } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { trackGaEvent } from "@/lib/analytics";
import { buildKeyCheckRequest, buildSnippets, buildTestRequest, isWechatArticleUrl } from "@/lib/quickstart";

interface QuickStartProps {
  /** Full key, only known right after it is created. */
  apiKey: string | null;
  hasActiveKey: boolean;
  onTested?: () => void;
  onBuyCredits?: () => void;
}

type TestResult = { ok: true; text: string } | { ok: false; message: string; needCredits?: boolean };

const QuickStart = ({ apiKey, hasActiveKey, onTested, onBuyCredits }: QuickStartProps) => {
  const [pastedKey, setPastedKey] = useState("");
  const [articleUrl, setArticleUrl] = useState("");
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);

  const activeKey = apiKey || pastedKey.trim();
  const snippets = buildSnippets(apiKey);

  const copy = (text: string, what: string) => {
    navigator.clipboard.writeText(text);
    trackGaEvent("quickstart_copy", { snippet: what, with_key: Boolean(apiKey) });
    toast({ title: "已复制", description: apiKey ? "已包含你的 Key，粘贴即可使用" : "记得把其中的 Key 换成你自己的" });
  };

  const runTest = async () => {
    const link = articleUrl.trim();
    if (!activeKey.startsWith("sk_live_")) {
      setResult({ ok: false, message: "请先粘贴以 sk_live_ 开头的 API Key。" });
      return;
    }
    if (link && !isWechatArticleUrl(link)) {
      setResult({ ok: false, message: "请粘贴微信公众号文章链接（mp.weixin.qq.com），或留空使用示例文章。" });
      return;
    }
    setTesting(true);
    setResult(null);
    try {
      // Cached articles are served without checking the key, so verify it first (costs nothing).
      const check = buildKeyCheckRequest(activeKey);
      const checkRes = await fetch(check.url, { headers: check.headers });
      if (checkRes.status === 401) {
        setResult({ ok: false, message: "这个 Key 无效或已被撤销。请复制当前有效的 Key，或在上方新建一个。" });
        trackGaEvent("quickstart_test", { outcome: "http_401", sample: !link });
        return;
      }
      const req = buildTestRequest(link, activeKey);
      const res = await fetch(req.url, { headers: req.headers });
      const body = await res.text();
      if (res.ok) {
        setResult({ ok: true, text: body });
        trackGaEvent("quickstart_test", { outcome: "success", sample: !link });
      } else {
        let message = `请求失败（${res.status}）`;
        try {
          const json = JSON.parse(body);
          message = json.message || json.hint || json.error || message;
        } catch { /* non-JSON error body */ }
        setResult({ ok: false, message, needCredits: res.status === 402 });
        trackGaEvent("quickstart_test", { outcome: `http_${res.status}`, sample: !link });
      }
      onTested?.();
    } catch {
      setResult({ ok: false, message: "网络请求没有成功，请稍后再试。" });
    } finally {
      setTesting(false);
    }
  };

  const snippetBlock = (text: string, what: string) => (
    <div className="relative">
      <pre className="bg-muted p-4 pr-12 rounded-lg text-xs sm:text-sm overflow-x-auto font-mono whitespace-pre">{text}</pre>
      <Button variant="outline" size="icon" className="absolute top-2 right-2 h-8 w-8" aria-label={`复制${what}`} onClick={() => copy(text, what)}>
        <Copy className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <Card id="quick-start" className={apiKey ? "border-primary" : undefined}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Rocket className="h-5 w-5" />快速开始
        </CardTitle>
        <CardDescription>
          先在这里试一次，再把配置复制到你常用的工具里。
          {!hasActiveKey && " 还没有 Key？先在上方创建一个。"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <section className="space-y-3" aria-label="在线测试">
          <h3 className="font-semibold text-sm">第一步：在线测试你的 Key</h3>
          {!apiKey && (
            <Input
              type="password"
              autoComplete="off"
              placeholder="粘贴你的 API Key（sk_live_...），仅用于本次测试，不会保存"
              aria-label="API Key"
              value={pastedKey}
              onChange={(e) => setPastedKey(e.target.value)}
            />
          )}
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              placeholder="粘贴公众号文章链接，留空则使用示例文章"
              aria-label="公众号文章链接"
              value={articleUrl}
              onChange={(e) => setArticleUrl(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !testing) runTest(); }}
            />
            <Button onClick={runTest} disabled={testing} className="shrink-0">
              {testing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
              {testing ? "读取中..." : "测试一下"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">示例文章和已缓存的文章不扣积分；新文章每篇 3 积分。</p>
          {result?.ok && (
            <div className="rounded-lg border border-primary/40 bg-primary/5 p-3 space-y-2" role="status">
              <p className="flex items-center gap-2 text-sm font-medium">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                读取成功，共 {result.text.length.toLocaleString()} 字。你的 Key 可以正常使用了。
              </p>
              <pre className="max-h-56 overflow-auto rounded bg-background p-3 text-xs font-mono whitespace-pre-wrap break-words">
                {result.text.slice(0, 1500)}{result.text.length > 1500 ? "\n…" : ""}
              </pre>
            </div>
          )}
          {result && result.ok === false && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm space-y-2" role="alert">
              <p>{result.message}</p>
              {result.needCredits && onBuyCredits && (
                <Button size="sm" variant="outline" onClick={onBuyCredits}>购买加量包</Button>
              )}
            </div>
          )}
        </section>

        <section className="space-y-3" aria-label="接入方式">
          <h3 className="font-semibold text-sm">第二步：接入你常用的工具</h3>
          <Tabs defaultValue="mcp">
            <TabsList className="h-auto flex-wrap justify-start">
              <TabsTrigger value="mcp">Cursor / AI 助手</TabsTrigger>
              <TabsTrigger value="n8n">飞书表格归档</TabsTrigger>
              <TabsTrigger value="python">Python / Dify</TabsTrigger>
              <TabsTrigger value="curl">curl</TabsTrigger>
            </TabsList>
            <TabsContent value="mcp" className="space-y-2">
              <p className="text-sm text-muted-foreground">把下面的内容加到 Cursor 的 <code className="bg-muted px-1 rounded">~/.cursor/mcp.json</code>，或其他支持自定义请求头的 MCP 客户端配置里，然后直接把公众号链接发给 AI。</p>
              {snippetBlock(snippets.mcp, "MCP 配置")}
            </TabsContent>
            <TabsContent value="n8n" className="space-y-3">
              <p className="text-sm text-muted-foreground">不用写代码：导入现成的 n8n 模板，把你提交的公众号链接转成 Markdown 存进飞书多维表格。Key 填在 n8n 的凭据里即可。</p>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm">
                  <a href="/workflows/readgzh-n8n-feishu.json" download onClick={() => trackGaEvent("quickstart_copy", { snippet: "n8n 模板", with_key: false })}>
                    <Download className="mr-2 h-4 w-4" />下载 n8n 模板
                  </a>
                </Button>
                <Button asChild size="sm"><Link to="/guides/n8n-feishu-sync">查看图文步骤</Link></Button>
              </div>
            </TabsContent>
            <TabsContent value="python" className="space-y-2">
              <p className="text-sm text-muted-foreground">返回的是 Markdown 正文。在 Dify、FastGPT 里用 HTTP 请求节点调用同一个地址，并加上同样的 Authorization 请求头。</p>
              {snippetBlock(snippets.python, "Python 代码")}
            </TabsContent>
            <TabsContent value="curl" className="space-y-2">
              {snippetBlock(snippets.curl, "curl 命令")}
            </TabsContent>
          </Tabs>
          {!apiKey && (
            <p className="text-xs text-muted-foreground">
              完整 Key 只在创建时显示一次，所以这里用 <code className="bg-muted px-1 rounded">sk_live_你的Key</code> 占位。新建一个 Key 后，这里会自动填好。
            </p>
          )}
          <p className="text-xs text-muted-foreground">Key 请放在工具的配置或凭据里，不要发到聊天窗口或拼进链接。更多接入方式见 <Link to="/docs" className="text-primary underline">开发者文档</Link>。</p>
        </section>
      </CardContent>
    </Card>
  );
};

export default QuickStart;
