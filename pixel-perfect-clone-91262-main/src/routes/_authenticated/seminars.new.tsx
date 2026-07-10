import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2, Plus, Trash2, GripVertical } from "lucide-react";
import { toast } from "sonner";

import { seminarsService } from "@/services/seminars.service";
import { topicsService } from "@/services/topics.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/seminars/new")({
  head: () => ({ meta: [{ title: "Create Session — EduCast AI" }] }),
  component: CreateSeminarPage,
});

const schema = z.object({
  title: z.string().min(3, "Title is required"),
  courseName: z.string().min(2, "Course name is required"),
  youtubeUrl: z.string().url("Enter a valid URL"),
  date: z.string().min(1, "Date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
});
type Values = z.infer<typeof schema>;

function CreateSeminarPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [topicDraft, setTopicDraft] = useState("");
  const [topics, setTopics] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const create = useMutation({
    mutationFn: async (v: Values) => {
      const iso = (t: string) => new Date(`${v.date}T${t}`).toISOString();
      const seminar = await seminarsService.create({
        title: v.title,
        courseName: v.courseName,
        youtubeUrl: v.youtubeUrl,
        date: v.date,
        startTime: iso(v.startTime),
        endTime: iso(v.endTime),
      });
      const topicErrors: string[] = [];
      for (const t of topics) {
        try {
          await topicsService.create(seminar.id, t);
        } catch {
          topicErrors.push(t);
        }
      }
      if (topicErrors.length > 0) {
        toast.warning(`Session created but failed to add topics: ${topicErrors.join(", ")}`);
      }
      return seminar;
    },
    onSuccess: (s) => {
      toast.success("Session created");
      qc.invalidateQueries({ queryKey: ["seminars"] });
      void navigate({ to: "/seminars/$id", params: { id: s.id } });
    },
    onError: () => toast.error("Could not create session"),
  });

  const addTopic = () => {
    if (!topicDraft.trim()) return;
    setTopics((t) => [...t, topicDraft.trim()]);
    setTopicDraft("");
  };

  const move = (i: number, dir: -1 | 1) => {
    setTopics((list) => {
      const next = [...list];
      const j = i + dir;
      if (j < 0 || j >= next.length) return list;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Create session</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Set details, then structure the session with ordered topics.
        </p>
      </div>

      <form onSubmit={handleSubmit((v) => create.mutate(v))} className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Session details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Session title</Label>
              <Input placeholder="Intro to Python" {...register("title")} />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Course</Label>
              <Input placeholder="CS 101" {...register("courseName")} />
              {errors.courseName && (
                <p className="text-xs text-destructive">{errors.courseName.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>YouTube Live URL</Label>
              <Input placeholder="https://youtube.com/live/…" {...register("youtubeUrl")} />
              {errors.youtubeUrl && (
                <p className="text-xs text-destructive">{errors.youtubeUrl.message}</p>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Date</Label>
                <Input type="date" {...register("date")} />
                {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Start</Label>
                <Input type="time" {...register("startTime")} />
                {errors.startTime && (
                  <p className="text-xs text-destructive">{errors.startTime.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>End</Label>
                <Input type="time" {...register("endTime")} />
                {errors.endTime && (
                  <p className="text-xs text-destructive">{errors.endTime.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Topics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                placeholder="e.g. Introduction, Variables, Loops"
                value={topicDraft}
                onChange={(e) => setTopicDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTopic();
                  }
                }}
              />
              <Button type="button" variant="secondary" onClick={addTopic}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {topics.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                Add topics students should follow along with.
              </p>
            ) : (
              <ul className="space-y-2">
                {topics.map((t, i) => (
                  <li
                    key={`${t}-${i}`}
                    className="flex items-center gap-2 rounded-lg border border-border bg-background p-2"
                  >
                    <div className="flex flex-col text-muted-foreground">
                      <button
                        type="button"
                        onClick={() => move(i, -1)}
                        className="text-xs hover:text-foreground"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        onClick={() => move(i, 1)}
                        className="text-xs hover:text-foreground"
                      >
                        ▼
                      </button>
                    </div>
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {i + 1}
                    </span>
                    <span className="flex-1 text-sm">{t}</span>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => setTopics((list) => list.filter((_, j) => j !== i))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <Button type="submit" size="lg" disabled={isSubmitting || create.isPending}>
            {create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create session
          </Button>
        </div>
      </form>
    </div>
  );
}
