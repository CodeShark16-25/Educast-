import { useQuery } from "@tanstack/react-query";
import { BookOpen, Radio, Users } from "lucide-react";

import { seminarsService } from "@/services/seminars.service";
import { adminService } from "@/services/admin.service";
import { StatCard } from "./StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export function AdminDashboard() {
  const liveQ = useQuery({ queryKey: ["seminars", "live"], queryFn: seminarsService.live });
  const statsQ = useQuery({ queryKey: ["admin", "stats"], queryFn: adminService.getStats });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Admin console</h1>
        <p className="mt-1 text-sm text-muted-foreground">Platform-wide activity.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Live Session"
          value={liveQ.data ? 1 : 0}
          icon={<Radio className="h-5 w-5" />}
          hint={liveQ.data?.title ?? "Nothing live"}
          accent={liveQ.data ? "warning" : "primary"}
        />
        <StatCard
          label="Students"
          value={statsQ.data?.students ?? "—"}
          hint={statsQ.isLoading ? "Loading..." : "Total registered students"}
          icon={<Users className="h-5 w-5" />}
          accent="info"
        />
        <StatCard
          label="Sessions"
          value={statsQ.data?.seminars ?? "—"}
          hint={statsQ.isLoading ? "Loading..." : "Total sessions created"}
          icon={<BookOpen className="h-5 w-5" />}
          accent="success"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Current live seminar</CardTitle>
        </CardHeader>
        <CardContent>
          {liveQ.isLoading && <Skeleton className="h-24 w-full" />}
          {!liveQ.isLoading && !liveQ.data && (
            <p className="text-sm text-muted-foreground">No seminars are live right now.</p>
          )}
          {liveQ.data && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Instructor</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">{liveQ.data.title}</TableCell>
                  <TableCell>{liveQ.data.courseName}</TableCell>
                  <TableCell>{liveQ.data.instructor?.name ?? "—"}</TableCell>
                  <TableCell>{formatDate(liveQ.data.date)}</TableCell>
                  <TableCell>
                    <SeminarStatusBadge status={liveQ.data.status} />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
