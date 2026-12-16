import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildReadingPrompt } from "@/lib/articlePrompt";

type Props = { readUrl: string; example?: boolean };

export default function ReadingPrompt({ readUrl, example = false }: Props) {
  const [status, setStatus] = useState<"ready" | "copied" | "manual">("ready");
  const [preview, setPreview] = useState(false);
  const prompt = buildReadingPrompt(readUrl, example);
  const label = example ? "复制示例提问" : "复制提问和链接";

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("copied");
    } catch {
      setStatus("manual");
      setPreview(true);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" size="sm" onClick={copyPrompt} className="gap-2">
          {status === "copied" ? <Check aria-hidden size={16} /> : <Copy aria-hidden size={16} />}
          {label}
        </Button>
        <button type="button" aria-expanded={preview} onClick={() => setPreview(!preview)}
          className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4">
          {preview ? "收起提问" : "预览提问"}
        </button>
      </div>
      <div role="status" className="text-sm text-muted-foreground empty:hidden">
        {status === "copied" && "已复制，粘贴到能访问网页的 AI 对话中即可。"}
        {status === "manual" && (preview ? "无法自动复制，请手动复制下方文字。" : "无法自动复制，请展开提问并手动复制。")}
      </div>
      {preview && (
        <textarea aria-label="提问和文章链接" readOnly value={prompt} rows={6}
          onFocus={(event) => event.currentTarget.select()}
          className="block w-full rounded-md border bg-background p-3 text-sm leading-relaxed" />
      )}
    </div>
  );
}
