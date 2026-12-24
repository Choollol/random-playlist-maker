import { ListItem } from "@mui/material";

import { YoutubeVideoLink } from "@/common/components/YoutubeVideoLink";
import { SearchResultItem } from "@/features/search/SearchResultItem";
import { FlattenedPlaylistItem } from "@/features/search/searchTypes";

interface Props {
  item: FlattenedPlaylistItem;
}

export const PlaylistItemSearchResultItem = ({ item }: Props) => {
  return (
    <SearchResultItem title={item.videoTitle}>
      <ListItem>Video title: {item.videoTitle}</ListItem>
      <ListItem>Uploaded by: {item.channelTitle}</ListItem>
      <ListItem>Included in: {item.playlistTitles.join(", ")}</ListItem>
      <ListItem>
        <YoutubeVideoLink videoId={item.videoId} />
      </ListItem>
    </SearchResultItem>
  );
};
