import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Zap, BookOpen, Code } from "lucide-react";

const features = [
  { icon: Zap, title: "确认 AI 读到了哪里", desc: "先让 ChatGPT 或 Claude 说出文末的一个细节。如果只看到标题或验证页，再换用正文" },
  { icon: BookOpen, title: "提取正文和 Markdown", desc: "粘贴公开文章链接，提取普通图文或图片消息中的文字，方便保存、对比和引用" },
  { icon: Code, title: "分享给 AI", desc: "把提问和链接发给能联网的 AI，核对标题和正文末段。打不开时可直接粘贴全文" },
];

const FeaturesSection = () => (
  <div id="why-readgzh" className="container mx-auto px-4 py-16 bg-muted/30">
    <div className="max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-8">为什么需要这个工具？</h2>
      <div className="grid md:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <Card key={i} className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>{f.title}</CardTitle>
              <CardDescription>{f.desc}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  </div>
);

export default FeaturesSection;
