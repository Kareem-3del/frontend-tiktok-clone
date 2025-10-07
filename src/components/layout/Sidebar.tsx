"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Users, User, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui";

const navigation = [
  { name: "For You", href: "/", icon: Home, description: "Personalized feed" },
  { name: "Following", href: "/following", icon: Users, description: "People you follow" },
  { name: "Explore", href: "/explore", icon: Compass, description: "Discover new content" },
  { name: "Trending", href: "/trending", icon: TrendingUp, description: "What's hot now" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuthStore();

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-72 border-r bg-background/50 backdrop-blur-sm hidden md:flex flex-col">
      <nav className="flex-1 flex flex-col gap-2 p-4 overflow-y-auto">
        {/* Main Navigation */}
        <div className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-200 relative overflow-hidden",
                  isActive
                    ? "bg-gradient-to-r from-primary/10 via-primary/5 to-transparent text-primary"
                    : "hover:bg-muted/60 text-muted-foreground hover:text-foreground active:scale-[0.98]"
                )}
              >
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />
                )}

                <item.icon
                  className={cn(
                    "h-5 w-5 transition-all duration-200",
                    isActive
                      ? "scale-110"
                      : "group-hover:scale-105"
                  )}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <div className="flex-1 min-w-0">
                  <span className={cn(
                    "font-semibold text-sm block",
                    isActive && "font-bold"
                  )}>
                    {item.name}
                  </span>
                  <span className="text-xs text-muted-foreground/60 block truncate">
                    {item.description}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Profile Section */}
        {isAuthenticated && (
          <>
            <div className="my-2">
              <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
            </div>

            <Link
              href={`/profile/${user?.username}`}
              className={cn(
                "group flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-200 relative overflow-hidden",
                pathname.startsWith("/profile")
                  ? "bg-gradient-to-r from-primary/10 via-primary/5 to-transparent text-primary"
                  : "hover:bg-muted/60 text-muted-foreground hover:text-foreground active:scale-[0.98]"
              )}
            >
              {pathname.startsWith("/profile") && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />
              )}

              <Avatar className="h-8 w-8 ring-2 ring-border group-hover:ring-primary transition-all">
                <AvatarImage src={user?.profilePictureUrl} />
                <AvatarFallback className="bg-gradient-to-br from-primary/20 to-secondary/20 text-foreground font-semibold text-xs">
                  {user?.username?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <span className={cn(
                  "font-semibold text-sm block truncate",
                  pathname.startsWith("/profile") && "font-bold"
                )}>
                  My Profile
                </span>
                <span className="text-xs text-muted-foreground/60 block truncate">
                  @{user?.username}
                </span>
              </div>
            </Link>
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t bg-muted/20">
        <p className="text-xs text-muted-foreground text-center">
          © 2024 VideoVibe. All rights reserved.
        </p>
      </div>
    </aside>
  );
}
