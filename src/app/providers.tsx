"use client";

import { ChatProvider } from "@/components/chat";
import { StoreProvider } from "@/lib/store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <ChatProvider>{children}</ChatProvider>
    </StoreProvider>
  );
}
