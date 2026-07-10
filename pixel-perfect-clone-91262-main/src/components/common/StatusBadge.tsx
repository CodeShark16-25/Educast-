import { Badge } from "@/components/ui/badge";
import type { SeminarStatus, DoubtStatus } from "@/types/api";
import { cn } from "@/lib/utils";

const seminarStyles: Record<SeminarStatus, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  SCHEDULED: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  LIVE: "bg-red-500/15 text-red-700 dark:text-red-300",
  COMPLETED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};

export function SeminarStatusBadge({ status }: { status: SeminarStatus }) {
  return (
    <Badge variant="outline" className={cn("border-transparent", seminarStyles[status])}>
      {status === "LIVE" ? (
        <span className="mr-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
      ) : null}
      {status}
    </Badge>
  );
}

const doubtStyles: Record<DoubtStatus, string> = {
  PENDING: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  ANSWERED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};

export function DoubtStatusBadge({ status }: { status: DoubtStatus }) {
  return (
    <Badge variant="outline" className={cn("border-transparent", doubtStyles[status])}>
      {status}
    </Badge>
  );
}
