import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { GraduationCap } from "lucide-react";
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
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/students")({
  head: () => ({ meta: [{ title: "Students — EduCast AI" }] }),
  component: AdminStudents,
});

function AdminStudents() {
  const studentsQ = useQuery({
    queryKey: ["admin", "students"],
    queryFn: adminService.getStudents,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Students</h1>
        <p className="mt-1 text-sm text-muted-foreground">Directory of enrolled students.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">All Students ({studentsQ.data?.length ?? 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {studentsQ.isLoading && <Skeleton className="h-48 w-full" />}
          {!studentsQ.isLoading && (!studentsQ.data || studentsQ.data.length === 0) && (
            <p className="text-sm text-muted-foreground">No students registered yet.</p>
          )}
          {studentsQ.data && studentsQ.data.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Unique ID</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Sessions Attended</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentsQ.data.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.email}</TableCell>
                    <TableCell>{student.uniqueId ?? "—"}</TableCell>
                    <TableCell>{formatDate(student.createdAt)}</TableCell>
                    <TableCell>{student._count.attendance}</TableCell>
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
