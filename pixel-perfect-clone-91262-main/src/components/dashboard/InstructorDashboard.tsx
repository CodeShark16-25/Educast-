import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  BookOpen,
  CalendarCheck,
  Plus,
  Radio,
  Users,
  MessageCircleQuestion,
  ArrowRight,
} from "lucide-react";
import { isToday, parseISO } from "date-fns";

import { seminarsService } from "@/services/seminars.service";
import { StatCard } from "./StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SeminarStatusBadge } from "@/components/common/StatusBadge";
import { formatDate } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/EmptyState";

export function InstructorDashboard() {
  const seminarsQ = useQuery({
    queryKey: ["seminars", "instructor"],
    queryFn: seminarsService.listInstructor,
  });
  const seminars = seminarsQ.data ?? [];

  const totalSessions = seminars.length;
  const live = seminars.find((s) => s.status === "LIVE");
  const today = seminars.filter((s) => isToday(parseISO(s.date)));
  const totalStudents = seminars.reduce((acc, s) => acc + (s._count?.attendance ?? 0), 0);
  const totalDoubts = seminars.reduce((acc, s) => acc + (s._count?.doubts ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Instructor overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your sessions, students, and today's stage.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link to="/seminars/new">
              <Plus className="mr-1.5 h-4 w-4" /> Create session
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Sessions" value={totalSessions} icon={<BookOpen className="h-5 w-5" />} />
        <StatCard
          label="Total Attendance"
          value={totalStudents}
          icon={<Users className="h-5 w-5" />}
          accent="info"
        />
        <StatCard
          label="Today"
          value={today.length}
          icon={<CalendarCheck className="h-5 w-5" />}
          accent="success"
        />
        <StatCard
          label="Total Doubts"
          value={totalDoubts}
          icon={<MessageCircleQuestion className="h-5 w-5" />}
          accent="warning"
        />
      </div>

      {live && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-red-500/30 bg-red-500/5">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/15 text-red-600 dark:text-red-400">
                  <Radio className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-red-600 dark:text-red-400">
                    Currently live
                  </div>
                  <div className="text-lg font-semibold">{live.title}</div>
                </div>
              </div>
              <Button asChild>
                <Link to="/seminars/$id" params={{ id: live.id }}>
                  Open session <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent sessions</CardTitle>
        </CardHeader>
        <CardContent>
          {seminarsQ.isLoading && <Skeleton className="h-40 w-full" />}
          {!seminarsQ.isLoading && seminars.length === 0 && (
            <EmptyState
              title="No sessions yet"
              description="Create your first session to get started."
              action={
                <Button asChild>
                  <Link to="/seminars/new">
                    <Plus className="mr-1.5 h-4 w-4" /> Create session
                  </Link>
                </Button>
              }
            />
          )}
          {seminars.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Doubts</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {seminars.slice(0, 8).map((s) => (
                  <TableRow key={s.id} className="cursor-pointer">
                    <TableCell className="font-medium">
                      <Link to="/seminars/$id" params={{ id: s.id }} className="hover:underline">
                        {s.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{s.courseName}</TableCell>
                    <TableCell>{formatDate(s.date)}</TableCell>
                    <TableCell>
                      <SeminarStatusBadge status={s.status} />
                    </TableCell>
                    <TableCell className="text-right">{s._count?.doubts ?? 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
