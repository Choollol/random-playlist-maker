import { OpenInNew } from "@mui/icons-material";
import { IconButton, List, ListItem } from "@mui/material";

import { YoutubeVideoLink } from "@/common/components/YoutubeVideoLink";
import { createStyleGroup } from "@/common/lib/styling/styling";
import { FlattenedPlaylist } from "@/features/search/searchTypes";

const styles = createStyleGroup({
  list: {
    marginLeft: 2,
  },
  listItem: {
    paddingTop: 0.5,
    paddingBottom: 0.5,
    "& > .MuiLink-root": {
      textDecoration: "none",
    },
  },
  videoLinkButton: {
    marginLeft: 0.5,
  },
});

interface Props {
  videos: FlattenedPlaylist["videos"];
}

export function PlaylistVideosList({ videos }: Props) {
  return (
    <List sx={styles.list}>
      {videos.map((video) => {
        if (video === null) {
          return;
        }
        return (
          <ListItem key={video.id} sx={styles.listItem}>
            {video.title}
            <YoutubeVideoLink videoId={video.id}>
              <IconButton size="small" sx={styles.videoLinkButton}>
                <OpenInNew />
              </IconButton>
            </YoutubeVideoLink>
          </ListItem>
        );
      })}
    </List>
  );
}
