import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { ChatWidget } from "@/features/inbox/components/ChatWidget";

interface StoreLayoutProps {
  children: ReactNode;
  showChat?: boolean;
}

/**
 * Shared shell for every storefront page. The header is sticky (not fixed),
 * so pages start directly below it and need no top padding of their own.
 */
export function StoreLayout({ children, showChat = false }: StoreLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
      {showChat && <ChatWidget />}
    </div>
  );
}
