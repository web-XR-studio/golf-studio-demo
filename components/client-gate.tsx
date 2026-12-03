import { Suspense, type ReactNode } from "react";
import { BrowserOnly } from "./browser-only";
import { Toaster } from "./ui";

export function LoadingScreen({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "flex min-h-[40vh] items-center justify-center" : "flex min-h-screen items-center justify-center"}>
      <div className="flex flex-col items-center gap-3 text-ink-3">
        <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-navy-100 border-t-navy-700" />
        <p className="font-en text-[10px] font-bold tracking-[0.3em]">LOADING</p>
      </div>
    </div>
  );
}

export function ClientGate({
  children,
  compact,
  fallback,
  toaster = true,
}: {
  children: ReactNode;
  compact?: boolean;
  fallback?: ReactNode;
  toaster?: boolean;
}) {
  return (
    <Suspense fallback={fallback !== undefined ? fallback : <LoadingScreen compact={compact} />}>
      <BrowserOnly>
        {children}
        {toaster && <Toaster />}
      </BrowserOnly>
    </Suspense>
  );
}
