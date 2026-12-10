import "react-lite-youtube-embed/dist/LiteYouTubeEmbed.css";
import type { ComponentProps } from "react";
import { MEDIA } from "@/features/media/constants/media";
import { mediaImageEntry } from "@/features/media/utils/media-entry";
import mediaImageLoader from "@/features/media/utils/media-image-loader";
import { mediaSrc } from "@/features/media/utils/media-src";
import { LiteYouTube } from "./lite-youtube";

type YouTubeVideoProps = Omit<
  ComponentProps<typeof LiteYouTube>,
  "cookie" | "id" | "thumbnail"
> & {
  videoId: string;
  /** The poster from the site's own media, so YouTube is contacted only on play. */
  thumbnailKey: { group: string; imageKey: string };
};

/**
 * A YouTube video that loads nothing from YouTube until it is played, then
 * plays from youtube-nocookie.com (`cookie={false}`), which sets no cookie
 * before playback.
 */
export const YouTubeVideo = ({
  thumbnailKey: { group, imageKey },
  videoId,
  ...props
}: YouTubeVideoProps) => {
  const { maxWidth } = mediaImageEntry(group, imageKey);
  return (
    <LiteYouTube
      cookie={false}
      id={videoId}
      thumbnail={mediaImageLoader({
        src: mediaSrc(group, imageKey, maxWidth),
        width: MEDIA.SIZE.THUMBNAIL_PX,
      })}
      {...props}
    />
  );
};
