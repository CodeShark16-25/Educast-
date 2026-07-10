import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus, BookOpen } from "lucide-react";
import { useMemo, useState } from "react";

import { seminarsService } from "@/services/seminars.service";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { SeminarStatusBadge } from "@/components/common/StatusBadge";
import { dayLabel, formatTime } from "@/lib/format";
import { motion } from "framer-motion";

export const Route = createFileRoute("/_authenticated/seminars/")({
  head: () => ({ meta: [{ title: "Seminars — EduCast AI" }] }),
  component: SeminarsList,
});

function SeminarsList() {
  const { user } = useAuth();
  const isStudent = user?.role === "STUDENT";
  const [q, setQ] = useState("");

  const query = useQuery({
    queryKey: ["seminars", isStudent ? "student" : "instructor"],
    queryFn: isStudent ? seminarsService.listStudent : seminarsService.listInstructor,
  });

  const filtered = useMemo(() => {
    const list = query.data ?? [];
    if (!q) return list;
    const needle = q.toLowerCase();
    return list.filter(
      (s) =>
        s.title.toLowerCase().includes(needle) ||
        s.courseName.toLowerCase().includes(needle),
    );
  }, [query.data, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Seminars</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isStudent ? "Live and upcoming sessions" : "Sessions you manage"}
          </p>
        </div>
        {!isStudent && (
          <Button asChild>
            <Link to="/seminars/new">
              <Plus className="mr-1.5 h-4 w-4" /> Create session
            </Link>
          </Button>
        )}
      </div>

      <Input
        placeholder="Search sessions..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="max-w-sm"
      />

      {query.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="No sessions"
          description={
            isStudent
              ? "No sessions match your role right now."
              : "Create your first session to get started."
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
            >
              <Link to="/seminars/$id" params={{ id: s.id }}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardContent className="space-y-3 p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">
                        {s.courseName}
                      </span>
                      <SeminarStatusBadge status={s.status} />
                    </div>
                    <h3 className="line-clamp-2 text-base font-semibold">{s.title}</h3>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {dayLabel(s.date)} · {formatTime(s.startTime)}
                      </span>
                      <span>{s._count?.attendance ?? 0} attending</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
