import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import ReadingPrompt from "@/components/ReadingPrompt";
import { sampleReadUrl } from "@/lib/articlePrompt";

const AIGuideSection = () => (
  <section aria-labelledby="wechat-ai-question" className="container mx-auto px-4 py-8">
    <div className="max-w-2xl mx-auto space-y-4">
      <h2 id="wechat-ai-question" className="text-xl sm:text-2xl font-bold tracking-tight text-balance">
        ChatGPT 打不开公众号文章，怎么让它读到正文？
      </h2>
      <p className="text-sm leading-7 text-muted-foreground sm:text-base">
        在上方粘贴链接，点「生成」。在结果页点「复制提问和链接」，再粘贴给能联网的 AI。
        如果只读到了标题或验证页，改用「复制全文」。总结前先核对标题、作者和正文末段。
      </p>
      <div className="rounded-xl border bg-card p-5 space-y-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">用一篇已缓存的文章试试</p>
          <a href={sampleReadUrl} target="_blank" rel="noopener noreferrer"
            className="text-base font-medium text-primary underline-offset-4 hover:underline">
            赛博贱籍：为什么我的AI不配读公众号？给你的龙虾也免费开个眼。
            <ArrowUpRight className="inline-block ml-1 h-4 w-4" aria-hidden />
          </a>
          <p className="text-sm text-muted-foreground mt-1">奇怪又浪漫的古典诗人 · 2026 年 3 月 9 日</p>
          <p className="text-xs text-muted-foreground mt-1">这是作者当时的体验记录；文中历史额度与接入方式请以当前文档和定价页为准。</p>
        </div>
        <ReadingPrompt readUrl={sampleReadUrl} example />
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-primary underline underline-offset-4">
        <Link to="/guides/ai-read-wechat#check-reading">怎么核对 AI 读到了哪里？</Link>
        <Link to="/guides/wechat-to-markdown">保存为 Markdown</Link>
        <Link to="/guides/compare-wechat-articles">对比多篇文章</Link>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        匿名每个 IP 每天 10 积分，注册后每天可领 30 积分。新文章每篇 3 积分，缓存命中不扣积分，仍有频率限制。
        <Link to="/pricing" className="ml-1 text-primary hover:underline">查看额度</Link>
      </p>
    </div>
  </section>
);

export default AIGuideSection;
