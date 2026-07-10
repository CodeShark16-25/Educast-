import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { ArrowLeft, Loader2, PlayCircle, StopCircle } from "lucide-react";

import { seminarsService } from "@/services/seminars.service";
import { topicsService } from "@/services/topics.service";
import { attendanceService } from "@/services/attendance.service";
import { useAuth } from "@/context/AuthContext";

import { YouTubePlayer } from "@/components/seminar/YouTubePlayer";
import { TopicList } from "@/components/seminar/TopicList";
import { DoubtPanel } from "@/components/seminar/DoubtPanel";
import { SeminarStatusBadge } from "@/components/common/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { dayLabel, formatTime } from "@/lib/format";
import type { SeminarStatus } from "@/types/api";

export const Route = createFileRoute("/_authenticated/seminars/$id")({
  head: () => ({ meta: [{ title: "Session — EduCast AI" }] }),
  component: SeminarDetail,
});

function SeminarDetail() {
  const { id } = Route.useParams();
  const { user, hasRole } = useAuth();
  const qc = useQueryClient();

  const seminarQ = useQuery({
    queryKey: ["seminar", id],
    queryFn: () => seminarsService.byId(id),
    refetchInterval: 15000,
  });

  const topicsQ = useQuery({
    queryKey: ["topics", id],
    queryFn: () => topicsService.list(id),
  });

  // Automatic attendance for students when session is LIVE.
  const attended = useRef(false);
  useEffect(() => {
    if (!user || user.role !== "STUDENT") return;
    const s = seminarQ.data;
    if (!s || s.status !== "LIVE" || attended.current) return;
    attended.current = true;
    attendanceService
      .record(s.id)
      .then(() => toast.success("Attendance recorded"))
      .catch(() => {
        attended.current = false;
        toast.error("Failed to record attendance. Will retry.");
      });
  }, [user, seminarQ.data]);

  const setStatus = useMutation({
    mutationFn: (status: SeminarStatus) => seminarsService.setStatus(id, status),
    onSuccess: (s) => {
      toast.success(`Session ${s.status.toLowerCase()}`);
      qc.invalidateQueries({ queryKey: ["seminar", id] });
      qc.invalidateQueries({ queryKey: ["seminars"] });
    },
  });

  if (seminarQ.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="aspect-video w-full" />
      </div>
    );
  }
  const seminar = seminarQ.data;
  if (!seminar) {
    return (
      <div className="rounded-xl border border-border p-8 text-center">
        <p className="text-muted-foreground">Session not found.</p>
        <Button asChild variant="link">
          <Link to="/seminars">Back to seminars</Link>
        </Button>
      </div>
    );
  }

  const topics = topicsQ.data ?? seminar.topics ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
            <Link to="/seminars">
              <ArrowLeft className="mr-1 h-4 w-4" /> Sessions
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{seminar.title}</h1>
            <SeminarStatusBadge status={seminar.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {seminar.courseName} · {dayLabel(seminar.date)} · {formatTime(seminar.startTime)} –{" "}
            {formatTime(seminar.endTime)}
            {seminar.instructor?.name ? ` · ${seminar.instructor.name}` : ""}
          </p>
        </div>
        {hasRole(["INSTRUCTOR", "ADMIN"]) && seminar.instructorId === user?.id && (
          <div className="flex gap-2">
            {seminar.status !== "LIVE" && (
              <Button onClick={() => setStatus.mutate("LIVE")} disabled={setStatus.isPending}>
                {setStatus.isPending ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : (
                  <PlayCircle className="mr-1.5 h-4 w-4" />
                )}
                Go live
              </Button>
            )}
            {seminar.status === "LIVE" && (
              <Button
                variant="outline"
                onClick={() => setStatus.mutate("COMPLETED")}
                disabled={setStatus.isPending}
              >
                <StopCircle className="mr-1.5 h-4 w-4" /> End session
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {seminar.status === "LIVE" ? (
            <YouTubePlayer url={seminar.youtubeUrl} videoId={seminar.videoId} title={seminar.title} />
          ) : (
            <Card>
              <CardContent className="flex aspect-video items-center justify-center bg-muted/30 text-center text-sm text-muted-foreground">
                {seminar.status === "COMPLETED"
                  ? "This session has ended."
                  : "The stream will appear here when the session goes live."}
              </CardContent>
            </Card>
          )}
        </div>
        <TopicList topics={topics} />
        <DoubtPanel seminarId={seminar.id} topics={topics} />
      </div>
    </div>
  );
}
