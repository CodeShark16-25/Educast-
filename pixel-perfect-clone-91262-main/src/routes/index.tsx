import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ShieldCheck,
  Users,
  BarChart3,
  MessageCircleQuestion,
  Radio,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EduCast AI — Secure Live Seminar Delivery" },
      {
        name: "description",
        content:
          "A dedicated portal for instructors to deliver paid seminars over YouTube Live, and students to attend, ask topic-based doubts, and track attendance.",
      },
      { property: "og:title", content: "EduCast AI — Secure Live Seminar Delivery" },
      {
        property: "og:description",
        content:
          "Instructor-led YouTube Live seminars with authenticated access, topic doubts, and analytics.",
      },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Authenticated Access",
    text: "Every seminar is gated behind a secure login. No public links, no leaks.",
  },
  {
    icon: Radio,
    title: "YouTube Live, Embedded",
    text: "Broadcast on YouTube Live with the raw URL kept invisible to students.",
  },
  {
    icon: BookOpen,
    title: "Topic Structure",
    text: "Break each session into ordered topics students can follow along.",
  },
  {
    icon: MessageCircleQuestion,
    title: "Topic-Based Doubts",
    text: "Students raise doubts against a topic, upvote peers, get answered.",
  },
  {
    icon: Users,
    title: "Attendance Tracking",
    text: "Automatic attendance when a student enters a live seminar.",
  },
  {
    icon: BarChart3,
    title: "Instructor Insights",
    text: "See participation, top questions, and session history in one place.",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">EduCast AI</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/login">
                Get started <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live Seminar Platform
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
              A quieter, safer way to deliver <span className="text-primary">paid seminars.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              EduCast AI wraps YouTube Live in a controlled learning portal — secure student
              logins, ordered topics, topic-based doubts, and effortless attendance.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link to="/login">
                  Enter portal <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href="#features">Explore features</a>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Everything a live seminar needs.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Purpose-built for instructor-led education over YouTube Live.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold tracking-tight">About EduCast AI</h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            We built EduCast AI for instructors who wanted the reach of YouTube Live without the
            exposure — and for students who wanted a focused space to learn, ask questions, and
            get credit for attending.
          </p>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-6 text-sm text-muted-foreground">
          © {new Date().getFullYear()} EduCast AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
