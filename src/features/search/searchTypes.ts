export enum SearchMode {
  playlistItem = "playlist-item",
  playlist = "playlist",
}

export const PLAYLIST_ITEM_SEARCH_KEYS = [
  "playlistTitles",
  "videoTitle",
  "videoDescription",
  "channelTitle",
] as const;

export const PLAYLIST_SEARCH_KEYS = [
  "playlistTitle",
  "playlistDescription",
  "videoTitles",
] as const;

export type FlattenedPlaylistItem = Record<
  Exclude<(typeof PLAYLIST_ITEM_SEARCH_KEYS)[number], "playlistTitles">,
  string
> & {
  videoId: string;
  playlistTitles: string[];
};

export type FlattenedPlaylist = Record<
  Exclude<(typeof PLAYLIST_SEARCH_KEYS)[number], "videoTitles">,
  string
> & {
  playlistId: string;
  creationDate: Date;
  videos: ({ id: string; title: string } | null)[];
};

export interface PlaylistItemSortOption {
  name: string;
  sort: null | ((a: FlattenedPlaylistItem, b: FlattenedPlaylistItem) => number);
}

export interface PlaylistSortOption {
  name: string;
  sort: null | ((a: FlattenedPlaylist, b: FlattenedPlaylist) => number);
}

export type SearchResults = (FlattenedPlaylistItem | FlattenedPlaylist)[];

export interface SearchFilters {
  doUseExcludedPlaylists: boolean;
  matchExact: boolean;
}

type UpdateFilterParams<Type extends string, Value> = {
  type: Type;
  value: Value;
};

type UpdateExcludePlaylistsFilterParams = UpdateFilterParams<"doUseExcludedPlaylists", boolean>;

type UpdateMatchExactFilterParams = UpdateFilterParams<"matchExact", boolean>;

export type UpdateSearchFilterParams =
  | UpdateExcludePlaylistsFilterParams
  | UpdateMatchExactFilterParams;

export type UpdateSearchFilter = (params: UpdateSearchFilterParams) => void;
