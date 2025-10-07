"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Plus, MessageCircle, User, Sparkles, LogOut } from "lucide-react";
import { Button } from "@/components/ui";
import { useAuthStore } from "@/store/authStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-xl shadow-sm">
      <div className="flex h-16 items-center px-6 max-w-7xl mx-auto gap-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 tiktok-gradient rounded-xl shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transform group-hover:scale-110 group-active:scale-95 transition-all duration-200 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-primary via-primary to-secondary bg-clip-text text-transparent">
            VideoVibe
          </span>
        </Link>

        {/* Search Bar */}
        <div className="flex-1 max-w-md">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input
              type="search"
              placeholder="Search users, videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-muted/50 border border-border/50 hover:border-border hover:bg-muted/80 focus:border-primary/50 focus:bg-muted/80 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/60"
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchQuery.trim()) {
                  router.push(`/search?q=${searchQuery}`);
                }
              }}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <Button
                variant="ghost"
                size="icon"
                asChild
                className="hover:bg-muted/80 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <Link href="/upload">
                  <Plus className="h-5 w-5" />
                </Link>
              </Button>

              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-muted/80 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 relative"
              >
                <MessageCircle className="h-5 w-5" />
                {/* Notification badge */}
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full border-2 border-background" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-xl hover:bg-muted/80 transition-all duration-200 hover:scale-105 active:scale-95"
                  >
                    <Avatar className="h-8 w-8 ring-2 ring-border hover:ring-primary transition-all">
                      <AvatarImage src={user?.profilePictureUrl} />
                      <AvatarFallback className="bg-gradient-to-br from-primary/20 to-secondary/20 text-foreground font-semibold">
                        {user?.username?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
                  <DropdownMenuLabel className="px-3 py-2">
                    <div className="flex flex-col gap-1">
                      <p className="text-sm font-semibold">{user?.displayName || user?.username}</p>
                      <p className="text-xs text-muted-foreground">@{user?.username}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="my-2" />
                  <DropdownMenuItem asChild className="rounded-xl px-3 py-2.5 cursor-pointer">
                    <Link href={`/profile/${user?.username}`} className="flex items-center">
                      <User className="mr-3 h-4 w-4" />
                      <span className="font-medium">View Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="rounded-xl px-3 py-2.5 text-destructive focus:text-destructive cursor-pointer"
                  >
                    <LogOut className="mr-3 h-4 w-4" />
                    <span className="font-medium">Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                asChild
                className="hover:bg-muted/80 rounded-xl font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <Link href="/login">Log in</Link>
              </Button>
              <Button
                asChild
                className="tiktok-button rounded-xl px-6 font-semibold shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <Link href="/register">Sign up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
