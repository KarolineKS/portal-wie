import { AppShell } from "@/components/shell/app-shell";
import { memberNav } from "@/components/shell/nav-config";

export default function PortalLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell nav={memberNav} area="portal" home="/painel">
      {children}
    </AppShell>
  );
}
