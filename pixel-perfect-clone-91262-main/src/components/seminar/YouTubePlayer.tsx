import { buildEmbedUrl } from "@/lib/youtube";
import { AlertCircle } from "lucide-react";

export function YouTubePlayer({ url, videoId, title }: { url?: string; videoId?: string; title: string }) {
  const embed = buildEmbedUrl(videoId || url || "");
  if (!embed) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 text-sm text-muted-foreground">
        <AlertCircle className="mr-2 h-4 w-4" />
        Invalid stream configuration
      </div>
    );
  }
  return (
    <div className="aspect-video w-full overflow-hidden rounded-xl border border-border bg-black shadow-sm">
      <iframe
        src={embed}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="h-full w-full"
      />
    </div>
  );
}
