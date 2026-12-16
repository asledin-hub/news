"use client";

import { ToastProvider } from "@/components/ui/toast";
import { DemoProvider } from "@/lib/demo-store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DemoProvider>
      <ToastProvider>{children}</ToastProvider>
    </DemoProvider>
  );
}
