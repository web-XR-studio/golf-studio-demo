import { ClientGate } from "@/components/client-gate";
import { AdminShell } from "@/components/admin/shell";

export const metadata = { title: "店舗管理画面" };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <ClientGate>
      <AdminShell>{children}</AdminShell>
    </ClientGate>
  );
}
