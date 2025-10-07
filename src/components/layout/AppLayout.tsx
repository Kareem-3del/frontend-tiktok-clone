"use client";

import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";
import { MobileHeader } from "./MobileHeader";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative h-full min-h-screen bg-background overflow-x-hidden">
      {/* Desktop Navigation */}
      <div className="hidden md:block">
        <Navbar />
      </div>

      {/* Mobile Header - Overlay */}
      <MobileHeader />

      {/* Main Container */}
      <div className="flex md:pt-16 min-h-screen">
        {/* Desktop Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex-1 md:ml-72 w-full">
          <div className="w-full h-full">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation - Overlay */}
      <MobileNav />
    </div>
  );
}
