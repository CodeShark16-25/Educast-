import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: string | number;
  icon: ReactNode;
  hint?: string;
  accent?: "primary" | "success" | "warning" | "info";
}

const accents: Record<NonNullable<Props["accent"]>, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  info: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
};

export function StatCard({ label, value, icon, hint, accent = "primary" }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="overflow-hidden">
        <CardContent className="flex items-center gap-4 p-5">
          <div
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-lg",
              accents[accent],
            )}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {label}
            </div>
            <div className="mt-0.5 text-2xl font-semibold tracking-tight">{value}</div>
            {hint ? <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div> : null}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
