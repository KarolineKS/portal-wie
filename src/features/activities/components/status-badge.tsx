import { AlertCircle, CheckCircle2, Circle, Clock, Send } from "lucide-react";
import { Badge } from "@/components/ui/layout";
import { type ActivityView, VIEW_LABEL } from "../rules";

const STYLE: Record<
  ActivityView,
  { tone: "neutral" | "iris" | "orchid" | "gold" | "success"; Icon: typeof Circle }
> = {
  todo: { tone: "iris", Icon: Circle },
  submitted: { tone: "gold", Icon: Send },
  changes_requested: { tone: "orchid", Icon: AlertCircle },
  approved: { tone: "success", Icon: CheckCircle2 },
  missed: { tone: "neutral", Icon: Clock },
};

export function StatusBadge({ view, label }: { view: ActivityView; label?: string }) {
  const { tone, Icon } = STYLE[view];
  return (
    <Badge tone={tone}>
      <Icon className="size-3" aria-hidden /> {label ?? VIEW_LABEL[view]}
    </Badge>
  );
}
