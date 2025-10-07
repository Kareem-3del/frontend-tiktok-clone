import { AppLayout } from "@/components/layout";
import { VideoFeed } from "@/components/feed";

export default function Home() {
  return (
    <AppLayout>
      <VideoFeed feedType="for-you" />
    </AppLayout>
  );
}
