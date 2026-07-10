import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import { StudentDashboard } from "@/components/dashboard/StudentDashboard";
import { InstructorDashboard } from "@/components/dashboard/InstructorDashboard";
import { AdminDashboard } from "@/components/dashboard/AdminDashboard";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — EduCast AI" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === "STUDENT") return <StudentDashboard />;
  if (user.role === "ADMIN") return <AdminDashboard />;
  return <InstructorDashboard />;
}
