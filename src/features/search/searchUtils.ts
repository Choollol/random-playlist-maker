import { PlaylistData } from "@/common/lib/playlist-management/playlistTypes";
import { PlaylistItem } from "@/common/lib/types/gapiTypes";
import {
  FlattenedPlaylistItem,
  SearchFilters,
  PlaylistItemSortOption,
  FlattenedPlaylist,
  PlaylistSortOption,
  SearchMode,
} from "@/features/search/searchTypes";

export function getSearchModeTitle(searchMode: SearchMode) {
  if (searchMode === SearchMode.playlistItem) {
    return "Videos";
  } else {
    return "Playlists";
  }
}

export const playlistItemSortOptions = {
  default: {
    name: "Default View",
    sort: null,
  },
  "channel-title-ascending": {
    name: "Channel Name A-Z",
    sort: (a, b) => a.channelTitle.localeCompare(b.channelTitle),
  },
  "channel-title-descending": {
    name: "Channel Name Z-A",
    sort: (a, b) => b.channelTitle.localeCompare(a.channelTitle),
  },
  "video-title-ascending": {
    name: "Video Title A-Z",
    sort: (a, b) => a.videoTitle.localeCompare(b.videoTitle),
  },
  "video-title-descending": {
    name: "Video Title Z-A",
    sort: (a, b) => b.videoTitle.localeCompare(a.videoTitle),
  },
  "playlist-count-descending": {
    name: "# Playlists Descending",
    sort: (a, b) => b.playlistTitles.length - a.playlistTitles.length,
  },
  "playlist-count-ascending": {
    name: "# Playlists Ascending",
    sort: (a, b) => a.playlistTitles.length - b.playlistTitles.length,
  },
} as const satisfies Record<string, PlaylistItemSortOption>;

export const playlistSortOptions = {
  default: {
    name: "Default View",
    sort: null,
  },
  "playlist-title-ascending": {
    name: "Playlist Title A-Z",
    sort: (a, b) => a.playlistTitle.localeCompare(b.playlistTitle),
  },
  "playlist-title-descending": {
    name: "Playlist Title Z-A",
    sort: (a, b) => b.playlistTitle.localeCompare(a.playlistTitle),
  },
  "video-count-descending": {
    name: "# Videos Descending",
    sort: (a, b) => b.videos.length - a.videos.length,
  },
  "video-count-ascending": {
    name: "# Videos Ascending",
    sort: (a, b) => a.videos.length - b.videos.length,
  },
  "creation-date-ascending": {
    name: "Creation Date",
    sort: (a, b) => a.creationDate.getTime() - b.creationDate.getTime(),
  },
  "creation-date-descending": {
    name: "Creation Date Reverse",
    sort: (a, b) => b.creationDate.getTime() - a.creationDate.getTime(),
  },
} as const satisfies Record<string, PlaylistSortOption>;

export type PlaylistItemSortOptionId = keyof typeof playlistItemSortOptions;

export type PlaylistSortOptionId = keyof typeof playlistSortOptions;

export const DEFAULT_SORT_OPTION_ID = "default";

function isPlaylistItemPrivate(playlistItem: PlaylistItem) {
  return playlistItem.snippet?.videoOwnerChannelTitle === undefined;
}

export function flattenPlaylistItems(playlistData: PlaylistData): FlattenedPlaylistItem[] {
  const videoIdToItem = new Map<string, FlattenedPlaylistItem>();
  for (const playlist of Object.values(playlistData)) {
    const playlistTitle = playlist.playlist.snippet!.title!;
    for (const playlistItem of playlist.playlistItems) {
      if (isPlaylistItemPrivate(playlistItem)) {
        continue;
      }

      const videoId = playlistItem.contentDetails!.videoId!;
      if (!videoIdToItem.has(videoId)) {
        videoIdToItem.set(videoId, {
          videoId,
          playlistTitles: [],
          videoTitle: playlistItem.snippet!.title!,
          videoDescription: playlistItem.snippet!.description!,
          channelTitle: playlistItem.snippet!.videoOwnerChannelTitle!,
        } satisfies FlattenedPlaylistItem);
      }
      let item = videoIdToItem.get(videoId)!;
      item.playlistTitles.push(playlistTitle);
    }
  }
  return Array.from(videoIdToItem.values());
}

export function flattenPlaylists(playlistData: PlaylistData): FlattenedPlaylist[] {
  const flattened: FlattenedPlaylist[] = Object.values(playlistData).map((playlist) => {
    const videos = playlist.playlistItems.map((playlistItem) => {
      if (isPlaylistItemPrivate(playlistItem)) {
        return null;
      }
      return { id: playlistItem.contentDetails!.videoId!, title: playlistItem.snippet!.title! };
    });
    return {
      playlistId: playlist.playlist.id!,
      playlistTitle: playlist.playlist.snippet!.title!,
      playlistDescription: playlist.playlist.snippet!.description!,
      creationDate: new Date(playlist.playlist.snippet!.publishedAt!),
      videos,
    };
  });
  return flattened;
}

export function getPlaylistItemSortCallback(
  id: PlaylistItemSortOptionId,
): PlaylistItemSortOption["sort"] {
  return playlistItemSortOptions[id].sort;
}

export function getPlaylistSortCallback(id: PlaylistSortOptionId): PlaylistSortOption["sort"] {
  return playlistSortOptions[id].sort;
}

export function filterExcludedPlaylistsFromItems(
  items: FlattenedPlaylistItem[],
  excludedPlaylistNames: string[],
): FlattenedPlaylistItem[] {
  const excludedPlaylists = new Set(excludedPlaylistNames);
  return items.filter((item) => !item.playlistTitles.some((title) => excludedPlaylists.has(title)));
}

export function filterExcludedPlaylistsFromPlaylists(
  playlists: FlattenedPlaylist[],
  excludedPlaylistNames: string[],
): FlattenedPlaylist[] {
  const excludedPlaylists = new Set(excludedPlaylistNames);
  return playlists.filter((playlist) => !excludedPlaylists.has(playlist.playlistTitle));
}

export function getActiveSearchFilterCount(filters: SearchFilters) {
  let activeFilters = 0;
  if (filters.doUseExcludedPlaylists) {
    activeFilters++;
  }
  if (filters.matchExact) {
    activeFilters++;
  }
  return activeFilters;
}
