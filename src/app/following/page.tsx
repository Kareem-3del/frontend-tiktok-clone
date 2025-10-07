import { AppLayout } from "@/components/layout";
import { VideoFeed } from "@/components/feed";

export default function FollowingPage() {
  return (
    <AppLayout>
      <VideoFeed feedType="following" />
    </AppLayout>
  );
}
