import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Check, Copy, Download, FileText, KeyRound, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import SEO from "@/components/SEO";
import Footer from "@/components/home/Footer";
import type { PrerenderPage } from "@/prerender/pages";

const templateUrl = "/workflows/readgzh-n8n-feishu.json";

export function N8nFeishuPage() {
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);
  const copyTemplate = async () => {
    setCopying(true);
    try {
      const response = await fetch(templateUrl);
      if (!response.ok) throw new Error("模板下载失败");
      const text = await response.text();
      JSON.parse(text);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({ title: "模板已复制，可粘贴到 n8n 画布" });
    } catch {
      toast({ title: "复制失败，请改用下载 JSON", variant: "destructive" });
    } finally {
      setCopying(false);
    }
  };
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO title="n8n 工作流：公众号收藏文章存入飞书多维表格 | ReadGZH" description="下载 n8n 模板，把已有公众号链接转成带出处的 Markdown，存入飞书多维表格。含凭据设置、额度与失败排查，不提供公众号监控。" path="/guides/n8n-feishu-sync" ogType="article" />
      <main className="container mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <Button variant="ghost" asChild><Link to="/docs"><ArrowLeft className="mr-2 h-4 w-4" />返回开发者文档</Link></Button>
        <header className="my-8 space-y-5">
          <div className="flex items-center gap-3"><img src="/logo.png" alt="" className="h-10 w-10" /><span className="font-semibold">ReadGZH / 工作流</span></div>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">把收藏的公众号文章<br className="hidden sm:block" />存入飞书多维表格</h1>
          <p className="max-w-2xl text-muted-foreground leading-relaxed">把已经拿到的公开文章链接交给 n8n，转成 Markdown，连同标题和原始出处一起保存。先用一篇文章验证，再处理自己的链接清单。</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild><a href={templateUrl} download="readgzh-n8n-feishu.json"><Download className="mr-2 h-4 w-4" />下载 n8n 模板</a></Button>
            <Button variant="outline" onClick={copyTemplate} disabled={copying}>{copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}{copying ? "正在读取…" : copied ? "已复制 JSON" : "复制 JSON"}</Button>
          </div>
          <p className="text-sm text-muted-foreground">手动运行 · 每批最多 20 条 · 不发现最新文章、不监控公众号</p>
        </header>
        <div className="grid grid-cols-1 gap-4 border-y py-6 sm:grid-cols-3" aria-label="归档流程">
          {[{ Icon: BookOpen, title: "已有文章链接", detail: "粘贴自己的收藏清单" }, { Icon: FileText, title: "ReadGZH 提取正文", detail: "保留 Markdown 与出处" }, { Icon: Table2, title: "飞书多维表格", detail: "写入后确认记录编号" }].map(({ Icon, title, detail }, i) => <div key={title} className="flex items-center gap-3"><Icon className="h-6 w-6 shrink-0 text-primary" /><div className="flex-1"><p className="font-medium">{title}</p><p className="text-sm text-muted-foreground">{detail}</p></div>{i < 2 && <ArrowRight className="hidden h-4 w-4 text-muted-foreground sm:block" />}</div>)}
        </div>
        <article className="mt-10 space-y-10 leading-relaxed [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:my-3 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_a]:text-primary [&_a]:underline [&_code]:break-words">
          <section><h2>1. 准备账号和表格</h2><ul>
            <li>一个支持 HTTP Request 4.2、Code 2 和 Edit Fields 3.4 节点的 n8n 实例。</li>
            <li>在 <Link to="/dashboard">ReadGZH 控制台</Link> 创建 API Key；免费用户先领取当日积分，也可使用永久加量包。未缓存文章每篇 3 积分，缓存读取不扣积分，仍有频率保护。</li>
            <li>一个飞书自建应用，开通多维表格记录写入权限，并将应用添加到目标多维表格的访问权限中。</li>
            <li>在表格中建立三个<strong>文本字段</strong>，名称严格为 <code>Title</code>、<code>Source URL</code>、<code>Markdown</code>，不要把链接字段设置为超链接类型。</li>
          </ul></section>
          <section><h2>2. 导入模板并填入链接</h2><ol>
            <li>下载 JSON，在 n8n 菜单中选择从文件导入；也可复制 JSON 后粘贴到画布。</li>
            <li>打开 <code>Configure inputs</code>，在 <code>urls</code> 中输入公开微信文章链接，一行一条。首次测试保留模板中的公开样例。</li>
            <li>填入 <code>appToken</code> 和 <code>tableId</code>。这两个是表格标识，不是应用密钥或访问令牌。可从多维表格地址及飞书文档中确认；知识库链接需先解析成多维表格标识。</li>
          </ol><p>模板会去掉清单中完全相同的重复链接；仅接受 <code>https://mp.weixin.qq.com/s/…</code> 或 <code>/s?…</code> 文章地址，保留原始链接的查询参数。</p></section>
          <section><h2 className="flex items-center gap-2"><KeyRound className="h-5 w-5 text-primary" />3. 密钥只放在 n8n 凭据中</h2><p>两个请求节点分别使用自己的 <strong>Header Auth</strong> 凭据，不要把密钥写进模板、链接、截图或公开帖子。</p>
            <div className="overflow-x-auto border rounded-md"><table className="w-full min-w-[32rem] text-sm"><thead className="bg-muted"><tr><th className="p-3 text-left">节点</th><th className="p-3 text-left">Header 名称</th><th className="p-3 text-left">Header 值</th></tr></thead><tbody><tr className="border-t"><td className="p-3">Read article</td><td className="p-3"><code>Authorization</code></td><td className="p-3">Bearer + 空格 + ReadGZH API Key</td></tr><tr className="border-t"><td className="p-3">Save to Feishu</td><td className="p-3"><code>Authorization</code></td><td className="p-3">Bearer + 空格 + 飞书 tenant_access_token</td></tr></tbody></table></div>
            <p>在对应节点的 Credential 下拉框中分别创建并选择凭据。飞书令牌是短期凭据，按官方返回的 <code>expire</code> 更新；本版不自动获取或刷新令牌，每次手动运行前确认有效。应用密钥留在你自己的飞书配置中。</p>
            <p>官方资料：<a href="https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/" target="_blank" rel="noreferrer">n8n HTTP Request</a> · <a href="https://open.feishu.cn/document/server-docs/authentication-management/access-token/tenant_access_token_internal" target="_blank" rel="noreferrer">飞书应用访问令牌</a> · <a href="https://open.feishu.cn/document/server-docs/docs/bitable-v1/app-table-record/create" target="_blank" rel="noreferrer">新增多维表格记录</a></p>
          </section>
          <section><h2>4. 先跑一篇，回表格核对</h2><ol><li>点击 n8n 的执行按钮。模板按顺序读取链接，每次请求间隔 1.5 秒，不自动重试。</li><li>最后的 <code>Confirm saved record</code> 应显示 <code>saved: true</code> 和 <code>recordId</code>；飞书返回 HTTP 200 但业务错误时，仍会报错停止。</li><li>回到表格，确认新增记录的标题、原始链接和 Markdown 正文一致，检查开头、结尾和关键段落。确认后再加入其他链接。</li></ol><p>ReadGZH 的公开样例已实测返回 HTTP 200 和 Markdown 正文；模板处理与错误拦截另有离线测试。飞书写入仍需在你授权的 n8n 与飞书环境中完成上述核对，不代表已经替你实测写入。</p></section>
          <section><h2>失败时怎么处理</h2><ul>
            <li><strong>401：</strong>确认 ReadGZH Key 和飞书令牌没有混用；Header 必须有 <code>Bearer </code> 前缀，飞书令牌未过期。</li>
            <li><strong>429：</strong>先看对应响应是额度还是频率限制；额度不足到 <Link to="/dashboard">控制台</Link> 领取或购买，频率限制等候后再运行。不要用无休止重试消耗请求。</li>
            <li><strong>飞书业务错误：</strong>核对应用权限、表格访问权限、标识及三个文本字段的名称。未取得记录编号不算写入成功。</li>
            <li><strong>长文：</strong>本模板设 20,000 字符安全上限，超出会停止，不会截断后悄悄保存。这是模板上限，不是飞书通用限制；全文归档可使用 <a href="https://n8n.io/workflows/19544-archive-queued-wechat-articles-from-google-sheets-to-google-drive-with-readgzh/" target="_blank" rel="noreferrer">现有 Google Sheets → Drive 工作流</a>。</li>
            <li><strong>重跑：</strong>本版不做跨运行去重。批次失败时先检查是否已有记录，只重跑未保存的链接，避免重复写入。</li>
          </ul></section>
          <section><h2>范围与来源</h2><p>这里只处理用户已提交的公开链接，不负责定时发现公众号最新文章，也不提供持续监控。删除、受限或无权访问的内容可能无法提取。</p><p>生成的阅读页公开可访问并使用共享缓存，不适合内部或不宜公开的资料。ReadGZH 是正文提取服务，不是原作者或出版方；请保留原始出处，遵守使用授权，图片与图表仍需回原文核对。</p></section>
        </article>
        <nav className="mt-10 flex flex-wrap gap-4 border-t pt-6 text-sm" aria-label="下一步"><Link className="text-primary underline" to="/dashboard">获取 API Key / 查看积分</Link><Link className="text-primary underline" to="/pricing">查看套餐</Link><Link className="text-primary underline" to="/guides/wechat-to-markdown">Markdown 使用指南</Link></nav>
      </main>
      <Footer />
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const prerenderPages: PrerenderPage[] = [{ path: "/guides/n8n-feishu-sync", Component: N8nFeishuPage }];