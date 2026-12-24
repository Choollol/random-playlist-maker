import { ListItem } from "@mui/material";

import { PlaylistLink } from "@/common/components/PlaylistLink";
import { SearchResultItem } from "@/features/search/SearchResultItem";
import { FlattenedPlaylist } from "@/features/search/searchTypes";

interface Props {
  item: FlattenedPlaylist;
}

export const PlaylistSearchResultItem = ({ item }: Props) => {
  return (
    <SearchResultItem title={item.playlistTitle}>
      <ListItem>Playlist title: {item.playlistTitle}</ListItem>
      <ListItem>Created on: {item.creationDate.toLocaleDateString()}</ListItem>
      <ListItem>Description: {item.playlistDescription}</ListItem>
      <ListItem>Videos: {item.videoTitles.join(", ")}</ListItem>
      <ListItem>
        <PlaylistLink playlistId={item.playlistId} />
      </ListItem>
    </SearchResultItem>
  );
};
