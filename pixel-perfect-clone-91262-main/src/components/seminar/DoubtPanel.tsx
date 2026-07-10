import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, CheckCheck, MessageCircleQuestion, Send } from "lucide-react";
import { toast } from "sonner";

import type { Doubt, Topic } from "@/types/api";
import { doubtsService } from "@/services/doubts.service";
import { upvoteService } from "@/services/upvote.service";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DoubtStatusBadge } from "@/components/common/StatusBadge";
import { relative } from "@/lib/format";

const schema = z.object({
  topicId: z.string().uuid("Pick a topic"),
  question: z.string().min(10, "Question must be at least 10 characters").max(500),
});
type FormValues = z.infer<typeof schema>;

export function DoubtPanel({ seminarId, topics }: { seminarId: string; topics: Topic[] }) {
  const { hasRole } = useAuth();
  const qc = useQueryClient();
  const [sort, setSort] = useState<"upvoted" | "pending">("upvoted");

  const doubtsQ = useQuery({
    queryKey: ["doubts", seminarId],
    queryFn: () => doubtsService.listForSeminar(seminarId),
    refetchInterval: 8000,
  });

  const sorted = useMemo(() => {
    const list = [...(doubtsQ.data ?? [])];
    if (sort === "upvoted") return list.sort((a, b) => b.upvoteCount - a.upvoteCount);
    return list.sort((a, b) => {
      if (a.status === b.status) return b.upvoteCount - a.upvoteCount;
      return a.status === "PENDING" ? -1 : 1;
    });
  }, [doubtsQ.data, sort]);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageCircleQuestion className="h-4 w-4 text-primary" /> Doubts
        </CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
        {hasRole("STUDENT") ? (
          <RaiseDoubtForm seminarId={seminarId} topics={topics} onSubmitted={() => doubtsQ.refetch()} />
        ) : null}

        <Tabs value={sort} onValueChange={(v) => setSort(v as "upvoted" | "pending")}>
          <TabsList className="w-full">
            <TabsTrigger value="upvoted" className="flex-1">
              Most Upvoted
            </TabsTrigger>
            <TabsTrigger value="pending" className="flex-1">
              Pending First
            </TabsTrigger>
          </TabsList>
          <TabsContent value={sort} className="mt-3">
            <div className="max-h-[520px] space-y-2 overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {sorted.map((d) => (
                  <DoubtItem
                    key={d.id}
                    doubt={d}
                    onChanged={() => qc.invalidateQueries({ queryKey: ["doubts", seminarId] })}
                  />
                ))}
              </AnimatePresence>
              {sorted.length === 0 && !doubtsQ.isLoading && (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No doubts yet. Be the first to ask.
                </p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function RaiseDoubtForm({
  seminarId,
  topics,
  onSubmitted,
}: {
  seminarId: string;
  topics: Topic[];
  onSubmitted: () => void;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { topicId: "", question: "" },
  });
  const question = watch("question") ?? "";

  const mutation = useMutation({
    mutationFn: (v: FormValues) => doubtsService.create({ ...v, seminarId }),
    onSuccess: () => {
      toast.success("Doubt submitted");
      reset({ topicId: "", question: "" });
      onSubmitted();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to submit doubt");
    },
  });

  return (
    <form
      onSubmit={handleSubmit((v) => mutation.mutate(v))}
      className="rounded-lg border border-border bg-muted/30 p-3"
    >
      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Topic</label>
      <Select onValueChange={(v) => setValue("topicId", v, { shouldValidate: true })}>
        <SelectTrigger className="mb-2 bg-background">
          <SelectValue placeholder="Select a topic" />
        </SelectTrigger>
        <SelectContent>
          {topics.map((t) => (
            <SelectItem key={t.id} value={t.id}>
              {t.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {errors.topicId && (
        <p className="mb-1 text-xs text-destructive">{errors.topicId.message}</p>
      )}
      <Textarea
        placeholder="Type your question..."
        rows={3}
        maxLength={500}
        {...register("question")}
        className="bg-background"
      />
      <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
        <span>{errors.question?.message ?? "10–500 characters"}</span>
        <span>{question.length}/500</span>
      </div>
      <Button type="submit" size="sm" className="mt-2 w-full" disabled={isSubmitting || mutation.isPending}>
        <Send className="mr-1.5 h-3.5 w-3.5" />
        {mutation.isPending ? "Submitting..." : "Submit Doubt"}
      </Button>
    </form>
  );
}

function DoubtItem({ doubt, onChanged }: { doubt: Doubt; onChanged: () => void }) {
  const { hasRole } = useAuth();
  const qc = useQueryClient();

  const statusQ = useQuery({
    queryKey: ["upvote-status", doubt.id],
    queryFn: () => upvoteService.status(doubt.id),
    enabled: hasRole("STUDENT"),
    staleTime: 30_000,
  });

  const toggle = useMutation({
    mutationFn: () => upvoteService.toggle(doubt.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["upvote-status", doubt.id] });
      onChanged();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to update upvote");
    },
  });

  const answer = useMutation({
    mutationFn: () => doubtsService.markAnswered(doubt.id),
    onSuccess: () => {
      toast.success("Marked as answered");
      onChanged();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to mark as answered");
    },
  });

  const upvoted = statusQ.data?.upvoted ?? false;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className="rounded-lg border border-border bg-background p-3"
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={() => hasRole("STUDENT") && toggle.mutate()}
          disabled={!hasRole("STUDENT") || toggle.isPending}
          className={`flex h-12 w-10 flex-col items-center justify-center rounded-md border text-xs transition ${
            upvoted
              ? "border-primary/40 bg-primary/10 text-primary"
              : "border-border bg-muted/40 text-muted-foreground hover:bg-muted"
          }`}
          aria-label="Upvote"
        >
          <ArrowUp className="h-3.5 w-3.5" />
          <span className="mt-0.5 font-semibold">{doubt.upvoteCount}</span>
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
              {doubt.topic?.title ?? "Topic"}
            </span>
            <DoubtStatusBadge status={doubt.status} />
            <span className="text-xs text-muted-foreground">· {relative(doubt.createdAt)}</span>
          </div>
          <p className="mt-1 text-sm text-foreground">{doubt.question}</p>
          <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
            <span>Asked by {doubt.student?.name ?? "Student"}</span>
            {hasRole(["INSTRUCTOR", "ADMIN"]) && doubt.status === "PENDING" && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => answer.mutate()}
                disabled={answer.isPending}
              >
                <CheckCheck className="mr-1 h-3 w-3" /> Mark answered
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
