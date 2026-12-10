import { AppShell } from "@/components/shell/app-shell";
import { adminNav } from "@/components/shell/nav-config";

// Cada página e Server Action do admin chama requireAdmin(); o layout é só a moldura.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AppShell nav={adminNav} area="admin" home="/admin">
      {children}
    </AppShell>
  );
}
