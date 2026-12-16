import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import AIGuideSection from "@/components/home/AIGuideSection";
import ReadingPrompt from "@/components/ReadingPrompt";
import ScrollToTop from "@/components/ScrollToTop";
import ArticlePage from "@/pages/ArticlePage";
import { articleReadUrl, buildReadingPrompt, sampleReadUrl } from "@/lib/articlePrompt";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: null } }) },
    rpc: async (name: string) => name === "get_public_article_detail"
      ? { data: {
          id: "article-id", slug: "s/test-slug", author: "示例作者", title: "示例标题",
          content: "这是一段用于测试的正文。", source_url: "https://mp.weixin.qq.com/s/test?scene=private",
          created_at: "2026-09-08", raw_html: null, publish_time: null, view_count: 1,
        } }
      : { error: null },
  },
}));

const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
function installClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
}
afterEach(() => {
  if (original) Object.defineProperty(navigator, "clipboard", original);
  else Reflect.deleteProperty(navigator, "clipboard");
});

describe("sharing an extracted article with a chat", () => {
  it("navigates to the verification example on a deep link", () => {
    const jump = vi.fn();
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    try {
      render(
        <MemoryRouter initialEntries={["/guides/ai-read-wechat#check-reading"]}>
          <ScrollToTop />
          <section id="check-reading" ref={node => { if (node) node.scrollIntoView = jump; }} />
        </MemoryRouter>
      );
      expect(jump).toHaveBeenCalledWith({ block: "start" });
      expect(scroll).not.toHaveBeenCalled();
    } finally {
      scroll.mockRestore();
    }
  });

  it("uses the stored slug once and treats query-like characters as data", () => {
    const link = new URL(articleReadUrl({ slug: "s/abc+&part=3#x", id: "abc" }));
    expect(link.origin + link.pathname).toBe("https://api.readgzh.site/rd");
    expect([...link.searchParams]).toEqual([["s", "abc+&part=3#x"]]);
    expect(link.hash).toBe("");
  });

  it.each([null, "", "s/"])("uses the article ID when the slug is %s", (slug) => {
    expect(articleReadUrl({ slug, id: "id-42" })).toBe("https://api.readgzh.site/rd?id=id-42");
  });

  it("labels the cached example separately and never copies an unfinished template", async () => {
    const copy = vi.fn().mockResolvedValue(undefined);
    installClipboard(copy);
    render(<MemoryRouter><AIGuideSection /></MemoryRouter>);
    expect(screen.getByRole("link", { name: /GEO还没/ })).toHaveAttribute("href", sampleReadUrl);
    expect(screen.getByRole("link", { name: /核对 AI/ })).toHaveAttribute("href", "/guides/ai-read-wechat#check-reading");
    fireEvent.click(screen.getByRole("button", { name: "复制示例提问" }));
    await screen.findByText(/已复制，粘贴/);
    expect(copy).toHaveBeenCalledWith(buildReadingPrompt(sampleReadUrl, true));
    const text = copy.mock.calls[0][0];
    expect(text).not.toMatch(/xxxxx|把微信文章链接粘贴在这里|sk_live_|\?key=/);
    expect(text).toContain("正文不全");
    expect(text).toContain("「数据来源」的最后一项");
    expect(text).not.toMatch(/言曦引擎|2026 Q2/);
  });

  it("copies the current article, leaving the original link and article text out of the prompt", async () => {
    const copy = vi.fn().mockResolvedValue(undefined);
    installClipboard(copy);
    render(
      <HelmetProvider><MemoryRouter initialEntries={["/s/test-slug"]}>
        <Routes><Route path="/s/:slug" element={<ArticlePage />} /></Routes>
      </MemoryRouter></HelmetProvider>
    );
    const link = "https://api.readgzh.site/rd?s=test-slug";
    fireEvent.click(await screen.findByRole("button", { name: "复制提问和链接" }));
    await screen.findByText(/已复制，粘贴/);
    expect(copy).toHaveBeenCalledWith(buildReadingPrompt(link));
    expect(copy.mock.calls[0][0]).not.toMatch(/scene=private|用于测试的正文|示例标题|数据来源/);
    fireEvent.click(screen.getByRole("button", { name: "复制链接" }));
    await waitFor(() => expect(copy).toHaveBeenLastCalledWith(link));
    fireEvent.click(screen.getByRole("button", { name: "复制全文" }));
    await waitFor(() => expect(copy).toHaveBeenLastCalledWith(expect.stringContaining("用于测试的正文")));
  });

  it("keeps article actions available in both views and copies the current text", async () => {
    const copy = vi.fn().mockResolvedValue(undefined);
    installClipboard(copy);
    render(
      <HelmetProvider><MemoryRouter initialEntries={["/s/test-slug"]}>
        <Routes><Route path="/s/:slug" element={<ArticlePage />} /></Routes>
      </MemoryRouter></HelmetProvider>
    );
    const actions = within(await screen.findByRole("group", { name: "文章操作" }));
    expect(actions.getByRole("link", { name: "返回" })).toHaveAttribute("href", "/");
    fireEvent.click(actions.getByRole("button", { name: "AI 视角" }));
    expect(screen.queryByRole("button", { name: "复制提问和链接" })).toBeNull();
    expect(actions.getByRole("button", { name: "复制链接" })).toBeEnabled();
    fireEvent.click(actions.getByRole("button", { name: "复制内容" }));
    await actions.findByRole("button", { name: "已复制" });
    expect(copy).toHaveBeenCalledWith(expect.stringContaining("用于测试的正文"));
    fireEvent.click(actions.getByRole("button", { name: "人类视角" }));
    expect(screen.getByRole("button", { name: "复制提问和链接" })).toBeEnabled();
  });

  it("keeps the whole prompt available for manual copy when clipboard access fails", async () => {
    installClipboard(vi.fn().mockRejectedValue(new Error("clipboard unavailable")));
    render(<ReadingPrompt readUrl={sampleReadUrl} />);
    fireEvent.click(screen.getByRole("button", { name: "复制提问和链接" }));
    expect(await screen.findByRole("textbox")).toHaveValue(buildReadingPrompt(sampleReadUrl));
    expect(screen.getByRole("status")).toHaveTextContent("无法自动复制");
    fireEvent.click(screen.getByRole("button", { name: "收起提问" }));
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
