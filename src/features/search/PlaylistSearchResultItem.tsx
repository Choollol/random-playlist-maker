import { ListItem } from "@mui/material";

import { PlaylistLink } from "@/common/components/PlaylistLink";
import { createStyleGroup } from "@/common/lib/styling/styling";
import { PlaylistVideosList } from "@/features/search/PlaylistVideosList";
import { SearchResultItem } from "@/features/search/SearchResultItem";
import { FlattenedPlaylist } from "@/features/search/searchTypes";

const styles = createStyleGroup({
  videoListLabel: {
    paddingBottom: 0,
  },
});

interface Props {
  item: FlattenedPlaylist;
}

export const PlaylistSearchResultItem = ({ item }: Props) => {
  return (
    <SearchResultItem title={item.playlistTitle}>
      <ListItem>Playlist title: {item.playlistTitle}</ListItem>
      <ListItem>Created on: {item.creationDate.toLocaleDateString()}</ListItem>
      {item.playlistDescription.length > 0 ? (
        <ListItem>Description: {item.playlistDescription}</ListItem>
      ) : null}
      <ListItem sx={styles.videoListLabel}>Videos:</ListItem>
      <PlaylistVideosList videoTitles={item.videoTitles} />
      <ListItem>
        <PlaylistLink playlistId={item.playlistId} />
      </ListItem>
    </SearchResultItem>
  );
};
