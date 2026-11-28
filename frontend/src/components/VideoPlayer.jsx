import { useEffect, useRef, useState } from "react";
import { AlertCircle, Play, Volume2 } from "lucide-react";

/**
 * Local MP4/WebM/MOV files use the browser's native video element.
 * HLS URLs use Shaka Player. A local file is never replaced by a demo manifest.
 */
export default function VideoPlayer({ source, title }) {
  const videoRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !source?.url) return undefined;
    let player;
    let cancelled = false;
    setError("");
    video.pause();
    video.removeAttribute("src");
    video.load();

    const attach = async () => {
      if (source.kind === "hls") {
        try {
          const shaka = await import("shaka-player");
          if (cancelled) return;
          shaka.default.polyfill.installAll();
          if (!shaka.default.Player.isBrowserSupported()) throw new Error("This browser does not support Shaka playback.");
          player = new shaka.default.Player(video);
          player.addEventListener("error", (event) => {
            const detail = event.detail;
            setError(`HLS playback error${detail?.code ? ` (${detail.code})` : ""}. Check the manifest URL and CORS settings.`);
          });
          await player.load(source.url);
        } catch (err) {
          if (!cancelled) setError(err.message || "Unable to load this HLS stream.");
        }
      } else {
        video.src = source.url;
        video.load();
      }
    };

    attach();
    return () => {
      cancelled = true;
      video.pause();
      if (player) player.destroy().catch(() => {});
      video.removeAttribute("src");
      video.load();
    };
  }, [source?.url, source?.kind]);

  if (!source?.url) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-[#090909] text-center">
        <div className="grid h-14 w-14 place-items-center rounded-full border border-[#3c3c3c] text-imdb-gold"><Play size={22} /></div>
        <p className="text-sm font-semibold text-imdb-white">Your video preview will appear here</p>
        <p className="text-xs text-imdb-silver">Select a local video or enter an HLS manifest URL</p>
      </div>
    );
  }

  return (
    <div className="video-frame relative aspect-video w-full overflow-hidden bg-black">
      <video ref={videoRef} controls playsInline preload="metadata" className="h-full w-full" aria-label={title || "Video preview"} />
      {error && (
        <div role="alert" className="absolute inset-x-3 bottom-3 flex items-start gap-2 rounded-lg border border-red-500/40 bg-black/90 p-3 text-xs text-red-200">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />{error}
        </div>
      )}
    </div>
  );
}