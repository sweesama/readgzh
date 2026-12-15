import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

interface SignupWallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRegister: () => void;
}

const BENEFITS = [
  "每天可领 30 积分，是未登录时的 3 倍",
  "用自己的额度，不再受共用网络的次数影响",
  "专属 API Key，可接入 Cursor、n8n、Dify 等工具",
  "别人转换过的文章，读取不扣积分",
];

const SignupWallDialog = ({ open, onOpenChange, onRegister }: SignupWallDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle>今天的免费试用次数用完了</DialogTitle>
        <DialogDescription>未登录时，每个网络每天有 10 积分的免费额度。免费注册后可以继续使用：</DialogDescription>
      </DialogHeader>
      <ul className="space-y-2 text-sm">
        {BENEFITS.map((b) => (
          <li key={b} className="flex items-start gap-2">
            <Check className="h-4 w-4 mt-0.5 text-primary shrink-0" />
            <span>{b}</span>
          </li>
        ))}
      </ul>
      <DialogFooter className="gap-2 sm:gap-2">
        <Button variant="ghost" onClick={() => onOpenChange(false)}>明天再来</Button>
        <Button onClick={onRegister}>免费注册 / 登录</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

export default SignupWallDialog;
