import { motion } from "framer-motion";
import { CheckCircle2, Circle } from "lucide-react";
import type { Topic } from "@/types/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export function TopicList({ topics, currentTopicId }: { topics: Topic[]; currentTopicId?: string }) {
  const sorted = [...topics].sort((a, b) => a.displayOrder - b.displayOrder);
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">Session Topics</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {sorted.length === 0 && (
          <p className="text-sm text-muted-foreground">No topics have been added yet.</p>
        )}
        {sorted.map((t, i) => {
          const isActive = currentTopicId ? t.id === currentTopicId : i === 0;
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-start gap-3 rounded-lg border border-border bg-background p-3"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {i + 1}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">{t.title}</div>
              </div>
              {isActive ? (
                <Circle className="mt-1 h-4 w-4 text-primary" />
              ) : (
                <CheckCircle2 className="mt-1 h-4 w-4 text-muted-foreground/30" />
              )}
            </motion.div>
          );
        })}
      </CardContent>
    </Card>
  );
}
