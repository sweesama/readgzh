import type { ReactNode } from "react";
import type { PrerenderPage } from "@/prerender/pages";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import Footer from "@/components/home/Footer";
import { sampleReadUrl } from "@/lib/articlePrompt";

function Guide({ title, description, path, children, updated = "2026-09-12", dateModified = "2026-09-27", extraJsonLd }: { title: string; description: string; path: string; children: ReactNode; updated?: string; dateModified?: string; extraJsonLd?: Record<string, unknown>[] }) {
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    inLanguage: "zh-CN",
    author: { "@type": "Organization", name: "ReadGZH", url: "https://readgzh.site" },
    datePublished: "2026-09-12",
    dateModified,
    mainEntityOfPage: `https://readgzh.site${path}`,
  };
  return <div className="min-h-screen bg-background">
    <SEO title={`${title} | ReadGZH`} description={description} path={path} ogType="article" jsonLd={extraJsonLd ? [articleLd, ...extraJsonLd] : articleLd} />
    <main className="container mx-auto max-w-3xl px-4 py-10">
      <Link to="/guides/ai-read-wechat" className="text-primary underline">返回 AI 阅读使用指南</Link>
      <header className="my-8"><h1 className="text-3xl font-bold tracking-tight mb-4">{title}</h1><p className="text-muted-foreground leading-relaxed">{description}</p><p className="mt-3 text-sm text-muted-foreground">{`ReadGZH 项目维护 · 更新于 ${updated}`}</p></header>
      <article className="space-y-8 leading-relaxed [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mb-3 [&_p]:my-3 [&_a]:text-primary [&_a]:underline [&_li]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-4 [&_pre]:text-sm [&_blockquote]:border-l-4 [&_blockquote]:pl-4">
        {children}
      </article>
      <nav aria-label="相关使用指南" className="mt-10 border-t pt-6 flex flex-wrap gap-4 text-sm text-primary underline">
        <Link to="/">转换一篇文章</Link><Link to="/guides/wechat-to-markdown">公众号转 Markdown</Link><Link to="/guides/wechat-article-notes">整理成笔记与素材</Link><Link to="/guides/compare-wechat-articles">多篇文章对比</Link><Link to="/docs">API / MCP 文档</Link>
      </nav>
    </main><Footer />
  </div>;
}

const markdownAnswer = "公众号转 Markdown，可把公开链接粘贴到 ReadGZH 取得正文，交给 AI 或存成文件；少量摘录可手动复制，存笔记可用剪藏插件，批量导出再看开源工具。";

const markdownFaqs = [
  {
    q: "公众号文章转 Markdown 用什么工具？",
    a: markdownAnswer,
  },
  {
    q: "只摘几段，要装插件吗？",
    a: "不用。微信开放社区说明，PC 微信可以用右键菜单复制公众号正文。这只是复制文字，不会变成 Markdown，也不能批量。",
  },
  {
    q: "剪藏插件和 ReadGZH 怎么选？",
    a: "文章已经在浏览器里打开、要存进自己的笔记库时，用简悦或 Obsidian Web Clipper。只有链接、要交给 AI 或接 API / MCP 时，把链接粘贴到 ReadGZH。",
  },
  {
    q: "批量导出要登录公众号吗？",
    a: "wechat-article-exporter 需要扫码登录自己的公众号。仓库写明 2026-07-30 起停止维护，微信接口已关闭，在线域名 2026-10-30 到期。wechat-article-to-markdown 处理单篇链接，说明里没有要求登录公众号后台。",
  },
  {
    q: "ReadGZH 转出的页面公开吗？",
    a: "公开。它使用云端处理和共享缓存，生成的文章页公开可访问。未缓存文章按积分计费，缓存读取不扣积分。",
  },
];

export function WechatMarkdownPage() {
  return <Guide title="公众号转 Markdown：保存正文，再交给 AI" description="公众号转 Markdown 可以粘贴链接，也可以手动复制、用剪藏插件或开源导出。按场景对比后，说明 ReadGZH 如何取得正文、API / MCP，以及公开与积分限制。" path="/guides/wechat-to-markdown" updated="2026-10-21" dateModified="2026-10-21" extraJsonLd={[{
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: markdownFaqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  }]}>
    <p>{markdownAnswer}</p>
    <section>
      <h2>几种做法怎么选</h2>
      <p>下表只列官方页面写明的做法。剪藏处理浏览器里已打开的页面，帮助里没有单独写公众号。</p>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[36rem] border-collapse text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th scope="col" className="p-3 text-left font-medium">做法</th>
              <th scope="col" className="p-3 text-left font-medium">适合</th>
              <th scope="col" className="p-3 text-left font-medium">局限</th>
            </tr>
          </thead>
          <tbody className="[&>tr]:border-t [&>tr>td]:p-3 [&>tr>td]:align-top">
            <tr>
              <td>ReadGZH</td>
              <td>粘贴公开链接，得到 Markdown，交给 AI 或存成文件；有 API 和 MCP</td>
              <td>云端处理，生成的页面公开；未缓存文章按积分计费</td>
            </tr>
            <tr>
              <td>手动复制</td>
              <td>在 PC 微信里复制当前正文</td>
              <td>复制的是文字，不是 Markdown，也不能批量</td>
            </tr>
            <tr>
              <td>简悦 SimpRead</td>
              <td>在浏览器中把当前页导出为 Markdown</td>
              <td>要装扩展；公众号可开辅助插件，公式更适合导出 HTML</td>
            </tr>
            <tr>
              <td>Obsidian Web Clipper</td>
              <td>存进本机 Obsidian 的 Markdown 文件</td>
              <td>要装扩展和仓库；部分网站会漏正文</td>
            </tr>
            <tr>
              <td>wechat-article-exporter</td>
              <td>按公众号批量下载，格式含 Markdown</td>
              <td>要登录自己的公众号；仓库已停止维护</td>
            </tr>
            <tr>
              <td>wechat-article-to-markdown</td>
              <td>本机把单篇链接转成 Markdown，图片存本地</td>
              <td>要装命令行工具；一次一条链接，说明未写登录公众号</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>说明来自：<a href="https://developers.weixin.qq.com/community/minihome/doc/000a2a4c2208183d3553c83366fc00">微信开放社区</a>、<a href="https://simpread.pro/">简悦官网</a>、<a href="https://github.com/Kenshin/simpread/discussions/5851">公众号辅助增强</a>、<a href="https://obsidian.md/help/web-clipper">Obsidian Web Clipper</a>、<a href="https://obsidian.md/clipper">本地 Markdown</a>、<a href="https://obsidian.md/help/web-clipper/troubleshoot">漏内容说明</a>、<a href="https://github.com/wechat-article/wechat-article-exporter">wechat-article-exporter</a>、<a href="https://github.com/jackwener/wechat-article-to-markdown">wechat-article-to-markdown</a>。</p>
    </section>
    <section>
      <h2>常见问题</h2>
      {markdownFaqs.map((item) => (
        <div key={item.q}>
          <h3 className="text-base font-semibold">{item.q}</h3>
          <p>{item.a}</p>
        </div>
      ))}
    </section>
    <section><h2>什么时候需要转换？</h2><p>已经拿到公众号文章链接，希望把正文交给 AI、存成 Markdown 文件或整理进笔记时，可以使用 ReadGZH 的文本输出。这里是“公众号文章 → Markdown”，不是把 Markdown 排版后发布到公众号。</p><p>少量文字能直接复制时，粘贴即可；持续接入 Agent 才需要考虑 MCP。ReadGZH 负责云端提取，后续摘要和判断由 AI 与使用者完成。</p></section>
    <section><h2>三步取得 Markdown</h2><ol><li>在 <Link to="/">ReadGZH 首页</Link> 粘贴公开公众号链接，生成阅读页。</li><li>复制结果链接，在已有的查询参数后添加 <code>&amp;format=text</code>。</li><li>打开文本结果，复制保存为 UTF-8 编码的 <code>.md</code> 文件，再按目标工具支持的方式粘贴或导入。</li></ol><pre><code>{'https://api.readgzh.site/rd?s=文章标识&format=text'}</code></pre><p>链接已有 <code>?s=...</code>，新增参数用 <code>&amp;</code>，不要再加一个问号。保存失败或出现错误提示时，先排查错误，不要把错误正文当作文章。</p></section>
    <section><h2>实测输出是什么样？</h2><p>2026-12-25 对一篇已有缓存文章的请求返回 HTTP 200，正文开头如下：</p><pre><code>{'# 赛博贱籍：为什么我的AI不配读公众号？给你的龙虾也免费开个眼。\n\n> Extraction service: [ReadGZH](https://readgzh.site) · Original authorship remains with the WeChat account.\n\n**作者：** 奇怪又浪漫的古典诗人\n**发布时间：** 2026-03-09 23:33'}</code></pre><p><a href={sampleReadUrl}>查看本次格式示例</a>。这是输出格式核对，不是提取成功率测试，文中历史额度与接入方式以当前文档和定价页为准。</p><p>响应类型实测为 <code>text/plain; charset=utf-8</code>，正文使用 Markdown 语法；程序不要仅因类型不是 <code>text/markdown</code> 就判定失败。样例中仍有来源标记，输出不保证完全无杂质。</p></section>
    <section><h2>交给 AI 或导入笔记前，检查四件事</h2><ul><li>标题、作者与日期是否对应目标文章，笔记中是否保留原始微信链接。</li><li>对照开头、结尾和关键段落；长文有分块提示时，补齐其余部分再分析。</li><li>图片链接不等于图片里的文字已提取，关键图表应回原文核对。</li><li>在目标笔记工具中检查标题、图片和表格排版。手动导入不代表 ReadGZH 提供自动同步集成。</li></ul><blockquote>请先说明实际收到的正文范围；若有缺段、分块提示或仅有图片链接，请明确指出。只依据所给正文总结，每个主要结论附可核对的原文短句。把作者观点、文中数据与你的推断分开。</blockquote></section>
    <section><h2>开发者从原始链接调用</h2><p>将原始微信 URL 作为编码后的 <code>url</code> 参数，并设置 <code>format=text</code>。微信链接中可能包含多个 <code>&amp;</code>，应由 HTTP 客户端编码，避免被误当成 ReadGZH 参数。API Key 放请求头，不放公开链接。</p><p><a href="https://github.com/sweesama/readgzh/blob/main/docs/wechat-to-markdown.md">查看可复制的 curl 示例</a>，或查阅 <Link to="/docs">完整接口说明</Link>。需要对比多篇文章时，<Link to="/guides/compare-wechat-articles">先保留每篇独立来源，再做比较</Link>。</p></section>
    <section><h2>额度和适用范围</h2><p>未缓存文章按积分计费，缓存读取不扣积分，仍有频率与滥用保护；最新额度见 <Link to="/pricing">定价页</Link>。ReadGZH 使用云端处理和共享缓存，生成的文章页公开可访问，不适合内部或不宜公开的资料。</p><p>已删除、受限或不支持的文章可能无法提取；转换不能恢复无权访问的正文，也不保证图片永久可用。缓存不等于完整公众号历史数据库。请保留出处并遵守原作者的使用授权。</p></section>
  </Guide>;
}

export function CompareWechatPage() {
  return <Guide title="多篇公众号文章怎么让 AI 对比，而不是分别写摘要？" description="逐篇取得正文，保留 A/B/C 来源卡片，用证据表区分观点冲突、统计口径和缺失信息。附可复制的比较提示词。" path="/guides/compare-wechat-articles">
    <section><h2>先取得正文，再让 AI 比较</h2><p>把三条链接一起发给 AI，并不能证明它读到了三篇文章。先逐篇获取内容，确认没有缺篇，再给出相同的比较维度。ReadGZH 可以提供正文；它不是一键批量对比功能，比较由你使用的 AI 完成。</p><p>能直接复制的正文可以直接使用。链接读取失败时，按 <Link to="/guides/ai-read-wechat">AI 阅读指南</Link> 逐篇生成可读页；AI 无法联网时，复制正文或使用 <Link to="/guides/wechat-to-markdown">Markdown 文件</Link>。</p></section>
    <section><h2>第一步：每篇建立来源卡片</h2><pre><code>{'来源编号：A（其他文章依次 B、C）\n标题：\n公众号 / 作者：\n发布日期：\n原始微信链接：\n正文：粘贴完整文本，或附 AI 能实际读取的材料\n完整性备注：缺失段落 / 仅图片 / 已补齐分块'}</code></pre><p>长文先逐篇整理证据卡，但保留全文，重要结论仍回到原文核对。不要把不同文章先拼成没有来源编号的大段落。</p></section>
    <section><h2>第二步：给出比较任务</h2><blockquote>只依据我提供的 A、B、C 三篇文章进行比较。先列出收到的文章标题和缺失、截断情况；缺材料时先指出，不要猜测。按相同维度列出每篇文章的主张、证据、时间范围、适用条件和一条原文短句，附来源编号。没有提到的写“未提及”。区分作者观点、文中报告的数据和你的推断。判断差异是实际矛盾，还是指标、时间或对象不同。如果多篇引用同一份报告，不要算成多份独立证据。最后列出仍需回原文核对的问题。</blockquote></section>
    <section><h2>第三步：检查“分歧”是不是真分歧</h2><p>下面是自拟教学示例，不是实测文章中的结论：</p><ul><li>A 说“订单增加”，B 说“利润下降”：指标不同，两者可能同时成立。</li><li>A 讨论一季度，B 讨论全年：时间范围不同，不能直接断言互相推翻。</li><li>C 没讨论价格：应写“未提及”，不能写成“反对降价”。</li><li>A、B、C 都引用同一份报告：仍然只有一个底层来源，不能称“三方独立验证”。</li></ul><p>请 AI 按“比较维度 → A/B/C 证据 → 能否比较 → 待核对问题”组织结果。原文短句只能帮助定位；不能替代检查上下文，也不能证明作者的数据正确。</p></section>
    <section><h2>如果 AI 只给三段摘要怎么办？</h2><p>缩小任务：先只比较一个问题，例如“各篇用什么证据支持成本下降”。要求逐项对齐，标明每个判断来自哪篇。材料太长时分轮比较，避免为了塞进上下文而丢掉来源和关键限定条件。</p><p>图表中独有的数据、提取缺失的部分、付费或受限内容，不能靠提示词补齐。先补充有权使用的材料，再继续比较。</p></section>
    <section><h2>什么时候不该使用这个流程？</h2><p>ReadGZH 处理的是已有公开文章链接，不负责全微信主题检索、连续订阅或完整历史归档。其生成页面公开可访问，也使用共享缓存，不要提交不适合公开处理的资料。请保留原始出处，并在引用时核对作者与上下文。</p></section>
  </Guide>;
}

export function WechatNotesPage() {
  return <Guide title="把已收藏的公众号文章，整理成可复用的笔记和素材" description="手上已有公众号链接时，如何取得正文、建立带出处的读书笔记与写作素材卡，并在引用前完成事实核对。含可复制提示词。" path="/guides/wechat-article-notes">
    <section><h2>适用场景</h2><p>这份指南面向“我已经收藏了一篇公众号文章，想把它变成自己能复用的笔记或素材”的情况：读完想留下结构化要点、给选题库补一条参考、或在写作前先把观点和数据分开。</p><p>前提是链接你本来就有权访问，并且文章是公开可读的。ReadGZH 只负责把这类链接变成 AI 和笔记工具能读取的正文，不提供公众号订阅监测，也不做批量抓取。</p></section>
    <section><h2>第一步：取得正文</h2><ol><li>在 <Link to="/">ReadGZH 首页</Link> 粘贴公开文章链接，生成阅读页。</li><li>要纯文本时，在结果链接后追加 <code>&amp;format=text</code>，得到 Markdown 正文。</li><li>把正文粘贴进 AI 对话，或按 <Link to="/guides/wechat-to-markdown">Markdown 指南</Link> 存成 <code>.md</code> 文件导入笔记工具。</li></ol><p>正文里若出现分块提示、缺段或只有图片链接，先补齐再整理笔记；图片中的文字不会被自动识别。</p></section>
    <section><h2>第二步：生成带出处的笔记卡</h2><p>不要直接让 AI “总结一下”。把输出结构固定下来，笔记才可复用、可回溯：</p><blockquote>只依据我提供的这篇正文整理笔记，不要补充外部信息。按以下结构输出：1) 标题、公众号 / 作者、发布日期、原始链接；2) 一句话主旨；3) 3–6 条核心论点，每条附一句可在原文检索到的短句；4) 文中出现的数据与其口径、时间范围；5) 作者的立场与预设；6) 我需要回原文核对的疑问。区分作者观点、文中引用的数据和你的推断；正文没有提到的写“未提及”。</blockquote><p>把结果存进笔记时，务必保留原始微信链接和发布日期——过一段时间后，没有出处的要点等于不能用。</p></section>
    <section><h2>第三步：抽取写作素材</h2><p>写作或做选题时，通常需要的不是摘要，而是可引用的片段。可以接着要求：</p><blockquote>从上面的正文中挑出可引用的片段：观点句、数据句、案例描述各不超过 5 条。逐条给出原文短句、所在段落大意，以及引用时必须保留的限定条件（时间、地区、样本、适用对象）。不要改写数字，不要删掉限定词。</blockquote><p>引用他人文章时保留作者与出处，涉及数据的结论回原文核对。是否可以转载、摘引及使用范围，由原作者的授权决定，AI 输出不构成授权。</p></section>
    <section><h2>引用前的四项核对</h2><ul><li>标题、作者、日期是否与原文一致，链接是否仍可打开。</li><li>关键数据是否带口径和时间范围，有没有在整理中被简化。</li><li>“文章说的”和“AI 推断的”是否被混在一起。</li><li>关键结论是否来自图表——图片中的文字需要你自己回原文确认。</li></ul></section>
    <section><h2>额度与边界</h2><p>未缓存文章按积分计费，缓存读取不扣积分；具体额度见 <Link to="/pricing">定价页</Link>。生成的阅读页公开可访问并使用共享缓存，不适合内部或不宜公开的材料。</p><p>已删除、受限或需要登录的内容无法提取。需要把多篇文章放在一起分析时，见 <Link to="/guides/compare-wechat-articles">多篇文章对比指南</Link>；需要程序化接入时，见 <Link to="/docs">API / MCP 文档</Link>。</p></section>
  </Guide>;
}

// Route metadata for scripts/prerender.tsx and App.tsx, not a second component.
// eslint-disable-next-line react-refresh/only-export-components
export const prerenderPages: PrerenderPage[] = [
  { path: "/guides/wechat-to-markdown", Component: WechatMarkdownPage },
  { path: "/guides/compare-wechat-articles", Component: CompareWechatPage },
  { path: "/guides/wechat-article-notes", Component: WechatNotesPage },
];
