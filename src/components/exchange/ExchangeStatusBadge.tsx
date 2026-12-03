import { Badge } from "@/components/ui/Badge";
import { useI18n } from "@/lib/i18n";
import type { ExchangeProposalStatus } from "@/types";

const toneByStatus: Record<
  ExchangeProposalStatus,
  "default" | "success" | "accent" | "muted"
> = {
  pending: "accent",
  accepted: "success",
  rejected: "default",
  cancelled: "muted",
  completed: "success",
};

export function ExchangeStatusBadge({
  status,
}: {
  status: ExchangeProposalStatus;
}) {
  const { t } = useI18n();
  const label = t.exchange.status[status];

  return (
    <Badge tone={toneByStatus[status]}>
      <span className="sr-only">{t.exchange.status.label}: </span>
      {label}
    </Badge>
  );
}
