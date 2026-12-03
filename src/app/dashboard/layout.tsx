import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { MessagesProvider } from "@/components/dashboard/messages/MessagesContext";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <MessagesProvider>
      <DashboardShell>{children}</DashboardShell>
    </MessagesProvider>
  );
}
