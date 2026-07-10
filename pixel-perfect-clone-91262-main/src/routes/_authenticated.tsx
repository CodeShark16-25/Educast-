import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/layout/AppShell";

export const Route = createFileRoute("/_authenticated")({
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isBootstrapping && !isAuthenticated) {
      const here =
        typeof window !== "undefined"
          ? window.location.pathname + window.location.search
          : undefined;
      void navigate({ to: "/login", search: here ? { redirect: here } : {} });
    }
  }, [isBootstrapping, isAuthenticated, navigate]);

  if (isBootstrapping || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
