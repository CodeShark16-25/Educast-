import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

const emailSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
const studentSchema = z.object({
  uniqueId: z.string().min(1, "Enter your unique ID"),
  password: z.string().min(1, "Password is required"),
});

type EmailForm = z.infer<typeof emailSchema>;
type StudentForm = z.infer<typeof studentSchema>;

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>) => ({
    redirect: typeof s.redirect === "string" ? s.redirect : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in — EduCast AI" },
      { name: "description", content: "Sign in to the EduCast AI seminar portal." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { login, isAuthenticated, isBootstrapping } = useAuth();
  const navigate = useNavigate();
  const { redirect } = useSearch({ from: "/login" });
  const [tab, setTab] = useState<"instructor" | "student">("instructor");

  useEffect(() => {
    if (!isBootstrapping && isAuthenticated) {
      void navigate({ to: redirect ?? "/dashboard" });
    }
  }, [isBootstrapping, isAuthenticated, redirect, navigate]);

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-foreground/15">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <span className="font-semibold">EduCast AI</span>
        </Link>
        <div className="max-w-md space-y-4">
          <h2 className="text-3xl font-semibold leading-tight">
            Delivering seminars, quietly and safely.
          </h2>
          <p className="text-primary-foreground/70">
            Signed-in access, invisible YouTube URLs, topic-based doubts, and attendance
            without a click.
          </p>
        </div>
        <p className="text-xs text-primary-foreground/60">© EduCast AI</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="mb-6 text-center lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <span className="font-semibold">EduCast AI</span>
            </Link>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back. Pick how you sign in.
          </p>

          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="mt-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="instructor">Instructor / Admin</TabsTrigger>
              <TabsTrigger value="student">Student</TabsTrigger>
            </TabsList>
            <TabsContent value="instructor" className="mt-4">
              <EmailLoginForm onLogin={login} redirect={redirect} />
            </TabsContent>
            <TabsContent value="student" className="mt-4">
              <StudentLoginForm onLogin={login} redirect={redirect} />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}

function EmailLoginForm({
  onLogin,
  redirect,
}: {
  onLogin: ReturnType<typeof useAuth>["login"];
  redirect?: string;
}) {
  const navigate = useNavigate();
  const [remember, setRemember] = useState(true);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailForm>({ resolver: zodResolver(emailSchema) });

  const onSubmit = async (values: EmailForm) => {
    try {
      await onLogin(values, remember);
      toast.success("Welcome back!");
      void navigate({ to: redirect ?? "/dashboard" });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.startsWith("FORCE_LOGOUT:")) {
        const reason = message.replace("FORCE_LOGOUT:", "");
        toast.error(reason, {
          action: {
            label: "Logout everywhere",
            onClick: async () => {
              try {
                await authService.forceLogout({ email: values.email });
                toast.success("All sessions terminated. Please login again.");
              } catch {
                toast.error("Failed to logout other sessions");
              }
            },
          },
        });
      } else {
        toast.error(message || "Invalid credentials");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" autoComplete="email" {...register("email")} />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={remember}
          onCheckedChange={(v) => setRemember(v === true)}
          id="remember-email"
        />
        <span>Remember me on this device</span>
      </label>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Sign in
      </Button>
    </form>
  );
}

function StudentLoginForm({
  onLogin,
  redirect,
}: {
  onLogin: ReturnType<typeof useAuth>["login"];
  redirect?: string;
}) {
  const navigate = useNavigate();
  const [remember, setRemember] = useState(true);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StudentForm>({ resolver: zodResolver(studentSchema) });

  const onSubmit = async (values: StudentForm) => {
    try {
      await onLogin(values, remember);
      toast.success("Welcome!");
      void navigate({ to: redirect ?? "/dashboard" });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.startsWith("FORCE_LOGOUT:")) {
        const reason = message.replace("FORCE_LOGOUT:", "");
        toast.error(reason, {
          action: {
            label: "Logout everywhere",
            onClick: async () => {
              try {
                await authService.forceLogout({ uniqueId: values.uniqueId });
                toast.success("All sessions terminated. Please login again.");
              } catch {
                toast.error("Failed to logout other sessions");
              }
            },
          },
        });
      } else {
        toast.error(message || "Invalid credentials");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="uid">Unique ID</Label>
        <Input id="uid" autoComplete="username" {...register("uniqueId")} />
        {errors.uniqueId && (
          <p className="text-xs text-destructive">{errors.uniqueId.message}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="student-password">Password</Label>
        <Input
          id="student-password"
          type="password"
          autoComplete="current-password"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={remember}
          onCheckedChange={(v) => setRemember(v === true)}
          id="remember-student"
        />
        <span>Remember me on this device</span>
      </label>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Sign in
      </Button>
    </form>
  );
}
