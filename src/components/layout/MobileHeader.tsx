"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, ArrowLeft, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [showSearch, setShowSearch] = useState(pathname === "/search");
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < lastScrollY || currentScrollY < 10) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsVisible(false);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/video/")
  ) {
    return null;
  }

  const pageTitle = pathname === "/"
    ? "For You"
    : pathname === "/following"
    ? "Following"
    : pathname === "/explore"
    ? "Explore"
    : pathname.startsWith("/profile")
    ? "Profile"
    : "";

  return (
    <header className={cn(
      "fixed top-0 left-0 right-0 z-40 md:hidden transition-all duration-300 ease-out",
      !isVisible && "-translate-y-full"
    )}>
      {/* Glassmorphism background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/98 via-background/95 to-background/90 backdrop-blur-xl border-b border-border/50" />

      <div className="relative flex items-center h-16 px-4 safe-top">
        {showSearch ? (
          <>
            <button
              onClick={() => {
                setShowSearch(false);
                setSearchQuery("");
                if (pathname === "/search") {
                  router.back();
                }
              }}
              className="mr-3 p-2 -ml-2 hover:bg-muted/80 active:scale-95 rounded-xl transition-all duration-200"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex-1 relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input
                type="search"
                placeholder="Search users, videos..."
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-muted/50 border border-border/50 focus:border-primary/50 focus:bg-muted/80 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/60"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery.trim()) {
                    router.push(`/search?q=${searchQuery}`);
                  }
                }}
              />
            </div>
          </>
        ) : (
          <>
            <Link
              href="/"
              className="flex items-center gap-2.5 group"
            >
              <div className="w-9 h-9 tiktok-gradient rounded-xl shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transform group-hover:scale-105 group-active:scale-95 transition-all duration-200 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary via-primary to-secondary bg-clip-text text-transparent">
                VideoVibe
              </span>
            </Link>

            <div className="flex-1" />

            {pageTitle && pathname !== "/search" && (
              <div className="absolute left-1/2 -translate-x-1/2 font-bold text-base tracking-tight">
                {pageTitle}
              </div>
            )}

            <button
              onClick={() => setShowSearch(true)}
              className="p-2.5 hover:bg-muted/80 active:scale-95 rounded-xl transition-all duration-200 group"
            >
              <Search className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
            </button>
          </>
        )}
      </div>
    </header>
  );
}
