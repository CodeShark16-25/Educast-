import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import { seminarsService } from "@/services/seminars.service";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SeminarStatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { formatDate } from "@/lib/format";

const PAGE_SIZE = 10;

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({ meta: [{ title: "Session History — EduCast AI" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ["seminars", "history"], queryFn: seminarsService.history });

  const filtered = useMemo(() => {
    const list = query.data ?? [];
    if (!q) return list;
    const n = q.toLowerCase();
    return list.filter(
      (s) => s.title.toLowerCase().includes(n) || s.courseName.toLowerCase().includes(n),
    );
  }, [query.data, q]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Session history</h1>
        <p className="mt-1 text-sm text-muted-foreground">Completed sessions across your account.</p>
      </div>

      <Input
        placeholder="Search history..."
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setPage(1);
        }}
        className="max-w-sm"
      />

      <Card>
        <CardContent className="p-0">
          {query.isLoading ? (
            <div className="p-6">
              <Skeleton className="h-40 w-full" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No history yet" description="Completed sessions will appear here." />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead className="text-right">Participants</TableHead>
                  <TableHead className="text-right">Topics</TableHead>
                  <TableHead className="text-right">Doubts</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageItems.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="whitespace-nowrap">{formatDate(s.date)}</TableCell>
                    <TableCell className="font-medium">
                      <Link
                        to="/seminars/$id"
                        params={{ id: s.id }}
                        className="hover:underline"
                      >
                        {s.title}
                      </Link>
                      <div className="text-xs text-muted-foreground">{s.courseName}</div>
                    </TableCell>
                    <TableCell className="text-right">{s._count?.attendance ?? 0}</TableCell>
                    <TableCell className="text-right">{s.topics?.length ?? 0}</TableCell>
                    <TableCell className="text-right">{s._count?.doubts ?? 0}</TableCell>
                    <TableCell>
                      <SeminarStatusBadge status={s.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {pageCount > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Page {page} of {pageCount}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page === pageCount}
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
