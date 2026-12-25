import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard-shell";
import { requirePageUser } from "@/lib/require-page-user";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s · Dashboard · Infinity Community",
  },
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePageUser("/dashboard");
  return <DashboardShell>{children}</DashboardShell>;
}
