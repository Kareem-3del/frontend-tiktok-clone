"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MobileNav } from "./MobileNav";

interface VideoLayoutProps {
  children: React.ReactNode;
  showBackButton?: boolean;
}

export function VideoLayout({ children, showBackButton = true }: VideoLayoutProps) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-black">
      {/* Back Button */}
      {showBackButton && (
        <button
          onClick={() => router.back()}
          className="fixed top-4 left-4 z-50 p-2 bg-black/50 backdrop-blur-sm rounded-full hover:bg-black/70 transition-colors safe-top"
        >
          <ArrowLeft className="h-6 w-6 text-white" />
        </button>
      )}

      {/* Main Content */}
      <main className="relative">{children}</main>

      {/* Mobile Navigation */}
      <div className="md:hidden">
        <MobileNav />
      </div>
    </div>
  );
}
