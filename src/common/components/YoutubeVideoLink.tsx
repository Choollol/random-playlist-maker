import { Link } from "@mui/material";
import { ReactNode } from "react";

import { getVideoLink } from "@/common/lib/playlist-management/youtubeUtils";

interface Props {
  videoId: string;
  children?: ReactNode;
}

export const YoutubeVideoLink = ({ videoId, children }: Props) => {
  const videoLink = getVideoLink(videoId);
  return (
    <Link href={videoLink} target="_blank">
      {children ?? videoLink}
    </Link>
  );
};
