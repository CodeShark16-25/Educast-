import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { CalendarCheck, Clock, Radio, ArrowRight } from "lucide-react";

import { seminarsService } from "@/services/seminars.service";
import { attendanceService } from "@/services/attendance.service";
import { StatCard } from "./StatCard";
import { EmptyState } from "@/components/common/EmptyState";
import { SeminarStatusBadge } from "@/components/common/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { dayLabel, formatTime, formatDate } from "@/lib/format";
import { isToday, parseISO } from "date-fns";

export function StudentDashboard() {
  const seminarsQ = useQuery({
    queryKey: ["seminars", "student"],
    queryFn: seminarsService.listStudent,
  });
  const attendanceQ = useQuery({
    queryKey: ["attendance", "student"],
    queryFn: attendanceService.listStudent,
  });

  const seminars = seminarsQ.data ?? [];
  const live = seminars.find((s) => s.status === "LIVE");
  const today = seminars.filter((s) => isToday(parseISO(s.date)));
  const upcoming = seminars
    .filter((s) => s.status === "SCHEDULED")
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Your learning space</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Today's session, what's coming up, and your attendance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Live Now"
          value={live ? 1 : 0}
          icon={<Radio className="h-5 w-5" />}
          hint={live ? live.title : "No session live"}
          accent={live ? "warning" : "primary"}
        />
        <StatCard
          label="Today's Sessions"
          value={today.length}
          icon={<CalendarCheck className="h-5 w-5" />}
          accent="info"
        />
        <StatCard
          label="Sessions Attended"
          value={attendanceQ.data?.length ?? 0}
          icon={<Clock className="h-5 w-5" />}
          accent="success"
        />
      </div>

      {live && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-primary/40 bg-primary/5">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-primary">
                  Live now
                </div>
                <div className="mt-1 text-lg font-semibold">{live.title}</div>
                <div className="text-sm text-muted-foreground">{live.courseName}</div>
              </div>
              <Button asChild>
                <Link to="/seminars/$id" params={{ id: live.id }}>
                  Join session <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming Sessions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {seminarsQ.isLoading && <Skeleton className="h-16 w-full" />}
            {!seminarsQ.isLoading && upcoming.length === 0 && (
              <EmptyState title="Nothing scheduled" description="Check back soon." />
            )}
            {upcoming.slice(0, 5).map((s) => (
              <Link
                key={s.id}
                to="/seminars/$id"
                params={{ id: s.id }}
                className="flex items-center justify-between rounded-lg border border-border p-3 transition hover:bg-accent"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{s.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {dayLabel(s.date)} · {formatTime(s.startTime)}
                  </div>
                </div>
                <SeminarStatusBadge status={s.status} />
              </Link>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recently Attended</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {attendanceQ.isLoading && <Skeleton className="h-16 w-full" />}
            {!attendanceQ.isLoading && (attendanceQ.data?.length ?? 0) === 0 && (
              <EmptyState title="No attendance yet" description="Join a live session to record attendance." />
            )}
            {(attendanceQ.data ?? []).slice(0, 5).map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-lg border border-border p-3"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">
                    {a.seminar?.title ?? "Session"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {a.seminar ? formatDate(a.seminar.date) : ""}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
