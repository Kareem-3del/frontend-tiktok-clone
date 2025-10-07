"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui";
import {
  Facebook,
  Twitter,
  Link as LinkIcon,
  MessageCircle,
  Mail,
  Check,
} from "lucide-react";

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  videoId: string;
  username?: string;
}

export function ShareDialog({
  open,
  onOpenChange,
  videoId,
  username,
}: ShareDialogProps) {
  const [copied, setCopied] = useState(false);

  const videoUrl = typeof window !== "undefined"
    ? `${window.location.origin}/video/${videoId}`
    : "";

  const shareText = `Check out this video by @${username || "user"} on VideoVibe!`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(videoUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy link:", error);
    }
  };

  const shareOptions = [
    {
      name: "Copy Link",
      icon: copied ? Check : LinkIcon,
      onClick: handleCopyLink,
      className: copied ? "bg-green-500/10 text-green-500" : "",
    },
    {
      name: "WhatsApp",
      icon: MessageCircle,
      onClick: () => {
        window.open(
          `https://wa.me/?text=${encodeURIComponent(shareText + " " + videoUrl)}`,
          "_blank"
        );
      },
    },
    {
      name: "Facebook",
      icon: Facebook,
      onClick: () => {
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(videoUrl)}`,
          "_blank"
        );
      },
    },
    {
      name: "Twitter",
      icon: Twitter,
      onClick: () => {
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(videoUrl)}`,
          "_blank"
        );
      },
    },
    {
      name: "Email",
      icon: Mail,
      onClick: () => {
        window.open(
          `mailto:?subject=${encodeURIComponent(shareText)}&body=${encodeURIComponent(videoUrl)}`,
          "_blank"
        );
      },
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share this video</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-3 gap-4 py-4">
          {shareOptions.map((option) => (
            <Button
              key={option.name}
              variant="outline"
              className={`flex flex-col items-center justify-center h-20 gap-2 ${option.className || ""}`}
              onClick={option.onClick}
            >
              <option.icon className="h-6 w-6" />
              <span className="text-xs">{option.name}</span>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
