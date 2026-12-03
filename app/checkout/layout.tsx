import { ClientGate } from "@/components/client-gate";

export const metadata = { title: "お支払い（決済代行・リンク型）" };

export default function CheckoutLayout({ children }: LayoutProps<"/checkout">) {
  return (
    <div className="min-h-[100dvh] bg-[#f6f8fb]">
      <ClientGate>{children}</ClientGate>
    </div>
  );
}
