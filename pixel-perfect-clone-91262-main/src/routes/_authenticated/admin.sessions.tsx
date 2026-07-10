import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/services/admin.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { SeminarStatusBadge } from "@/components/common/StatusBadge";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/sessions")({
  head: () => ({ meta: [{ title: "All Sessions — EduCast AI" }] }),
  component: AdminSessions,
});

function AdminSessions() {
  const sessionsQ = useQuery({
    queryKey: ["admin", "sessions"],
    queryFn: adminService.getSessions,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">All sessions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Platform-wide sessions and their statistics.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All Sessions ({sessionsQ.data?.length ?? 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {sessionsQ.isLoading && <Skeleton className="h-48 w-full" />}
          {!sessionsQ.isLoading && (!sessionsQ.data || sessionsQ.data.length === 0) && (
            <p className="text-sm text-muted-foreground">No sessions created yet.</p>
          )}
          {sessionsQ.data && sessionsQ.data.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Instructor</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Attendance</TableHead>
                  <TableHead>Doubts</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessionsQ.data.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell className="font-medium">{session.title}</TableCell>
                    <TableCell>{session.courseName}</TableCell>
                    <TableCell>{session.instructor?.name ?? "—"}</TableCell>
                    <TableCell>{formatDate(session.date)}</TableCell>
                    <TableCell>
                      <SeminarStatusBadge status={session.status} />
                    </TableCell>
                    <TableCell>{session._count?.attendance ?? 0}</TableCell>
                    <TableCell>{session._count?.doubts ?? 0}</TableCell>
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
