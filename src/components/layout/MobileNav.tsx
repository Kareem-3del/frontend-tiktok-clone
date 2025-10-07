"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Plus, Users, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

const navigation = [
  { name: "Home", href: "/", icon: Home },
  { name: "Following", href: "/following", icon: Users },
  { name: "Upload", href: "/upload", icon: Plus, special: true },
  { name: "Explore", href: "/explore", icon: Compass },
  { name: "Profile", href: "/profile", icon: User },
];

export function MobileNav() {
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuthStore();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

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

  if (pathname.startsWith("/login") || pathname.startsWith("/register")) {
    return null;
  }

  return (
    <nav className={cn(
      "fixed bottom-0 left-0 right-0 z-50 md:hidden transition-all duration-300 ease-out",
      !isVisible && "translate-y-full"
    )}>
      {/* Glassmorphism background with gradient border */}
      <div className="absolute inset-0 bg-gradient-to-t from-background/98 via-background/95 to-background/90 backdrop-blur-xl" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" />

      <div className="relative flex items-center justify-around h-20 px-2 pb-safe">
        {navigation.map((item) => {
          const isActive = item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);

          const href = item.name === "Profile" && user?.username
            ? `/profile/${user.username}`
            : item.href;

          // Special upload button
          if (item.special) {
            return (
              <Link
                key={item.name}
                href={href}
                className="flex flex-col items-center justify-center gap-1 group"
              >
                <div className="relative">
                  {/* Glow effect */}
                  <div className="absolute inset-0 tiktok-gradient rounded-2xl blur-md opacity-60 group-active:opacity-80 transition-opacity" />

                  {/* Button */}
                  <div className="relative w-14 h-9 tiktok-gradient rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 group-hover:shadow-primary/50 group-active:scale-95 transition-all duration-200">
                    <item.icon className="h-6 w-6 text-white" strokeWidth={2.5} />
                  </div>
                </div>
              </Link>
            );
          }

          return (
            <Link
              key={item.name}
              href={href}
              className="flex flex-col items-center justify-center flex-1 py-2 gap-1.5 group active:scale-95 transition-transform duration-200"
            >
              <div className="relative">
                {/* Active indicator glow */}
                {isActive && (
                  <div className="absolute inset-0 bg-primary rounded-full blur-lg opacity-40 animate-pulse" />
                )}

                <item.icon
                  className={cn(
                    "h-6 w-6 relative transition-all duration-200",
                    isActive
                      ? "text-primary scale-110"
                      : "text-muted-foreground group-hover:text-foreground group-hover:scale-105"
                  )}
                  strokeWidth={isActive ? 2.5 : 2}
                />
              </div>

              <span
                className={cn(
                  "text-[10px] font-semibold tracking-wide transition-all duration-200",
                  isActive
                    ? "text-primary scale-105"
                    : "text-muted-foreground/80 group-hover:text-foreground"
                )}
              >
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
