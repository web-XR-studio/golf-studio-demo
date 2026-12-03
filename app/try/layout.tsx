import { ClientGate } from "@/components/client-gate";

export const metadata = { title: "デモを準備しています" };

export default function TryLayout({ children }: LayoutProps<"/try">) {
  return <ClientGate toaster={false}>{children}</ClientGate>;
}
