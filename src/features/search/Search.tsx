import { debounce, Stack, TextField, Typography } from "@mui/material";
import Fuse from "fuse.js";
import { ComponentProps, useEffect, useMemo, useState } from "react";
import { useShallow } from "zustand/react/shallow";

import { InfiniteScrollList } from "@/common/components/InfiniteScrollList";
import { ScrollToTopButton } from "@/common/components/ScrollToTopButton";
import { PlaylistData } from "@/common/lib/playlist-management/playlistTypes";
import { createStyleGroup } from "@/common/lib/styling/styling";
import { PlaylistItem } from "@/common/lib/types/gapiTypes";
import { usePlaylistDataStore } from "@/common/store/usePlaylistDataStore";
import { PlaylistItemSearchResultItem } from "@/features/search/PlaylistItemSearchResultItem";
import { PlaylistSearchResultItem } from "@/features/search/PlaylistSearchResultItem";
import { SearchFiltersDropdown } from "@/features/search/SearchFiltersDropdown";
import { SearchInput } from "@/features/search/SearchInput";
import {
  FlattenedPlaylist,
  FlattenedPlaylistItem,
  SearchResults,
  UpdateSearchFilter,
  UpdateSearchFilterParams,
  PLAYLIST_ITEM_SEARCH_KEYS,
  PLAYLIST_SEARCH_KEYS,
  SearchMode,
} from "@/features/search/searchTypes";
import {
  filterExcludedPlaylistsFromItems,
  filterExcludedPlaylistsFromPlaylists,
  getPlaylistItemSortCallback,
  getPlaylistSortCallback,
  PlaylistItemSortOptionId,
  PlaylistSortOptionId,
} from "@/features/search/searchUtils";
import { SortSelect } from "@/features/search/SortSelect";
import { SearchSortId } from "@/features/user-preferences/userPreferences";
import { useUserPreferencesStore } from "@/features/user-preferences/useUserPreferencesStore";

const styles = createStyleGroup({
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
  },
  searchResultsContainer: {
    width: "100%",
  },
  loadingSpinner: {
    marginTop: 10,
  },
});

const FUZZY_SEARCH_THRESHOLD = 0.3;
const EXACT_SEARCH_THRESHOLD = 0.0;

function isPlaylistItemPrivate(playlistItem: PlaylistItem) {
  return playlistItem.snippet?.videoOwnerChannelTitle === undefined;
}

function flattenPlaylistItems(playlistData: PlaylistData): FlattenedPlaylistItem[] {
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

function flattenPlaylists(playlistData: PlaylistData): FlattenedPlaylist[] {
  const flattened: FlattenedPlaylist[] = Object.values(playlistData).map((playlist) => {
    const videoTitles = playlist.playlistItems.map((playlistItem) => {
      if (isPlaylistItemPrivate(playlistItem)) {
        return "Private video";
      }
      return playlistItem.snippet!.title!;
    });
    return {
      playlistId: playlist.playlist.id!,
      playlistTitle: playlist.playlist.snippet!.title!,
      playlistDescription: playlist.playlist.snippet!.description!,
      creationDate: new Date(playlist.playlist.snippet!.publishedAt!),
      videoTitles,
    };
  });
  return flattened;
}

interface SearchState {
  searchResults: SearchResults;
  searchSortId: SearchSortId;
}

function areResultsPlaylistItems(
  searchMode: SearchMode,
  _: SearchState,
): _ is { searchResults: FlattenedPlaylistItem[]; searchSortId: PlaylistItemSortOptionId } {
  return searchMode === SearchMode.playlistItem;
}

function areResultsPlaylists(
  searchMode: SearchMode,
  _: SearchState,
): _ is { searchResults: FlattenedPlaylist[]; searchSortId: PlaylistSortOptionId } {
  return searchMode === SearchMode.playlist;
}

function isItemPlaylistItem(
  item: FlattenedPlaylistItem | FlattenedPlaylist,
): item is FlattenedPlaylistItem {
  return "videoId" in item;
}

export const Search = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResults>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { searchMode, formData, searchSortId, setSearchSort, searchFilters, setSearchFilters } =
    useUserPreferencesStore(
      useShallow(
        ({
          searchMode,
          formData,
          searchSortId,
          setSearchSort,
          searchFilters,
          setSearchFilters,
        }) => ({
          searchMode,
          formData,
          searchSortId,
          setSearchSort,
          searchFilters,
          setSearchFilters,
        }),
      ),
    );

  const updateSearchFilter: UpdateSearchFilter = (params: UpdateSearchFilterParams) => {
    if (params.type === "doUseExcludedPlaylists") {
      setSearchFilters({ ...searchFilters, doUseExcludedPlaylists: params.value });
    } else if (params.type === "matchExact") {
      setSearchFilters({ ...searchFilters, matchExact: params.value });
    }
  };

  const [playlistData, arePlaylistItemsRetrieved] = usePlaylistDataStore(
    useShallow((state) => [state.playlistData, state.arePlaylistItemsRetrieved]),
  );

  const searchEngine = useMemo(() => {
    if (searchMode === SearchMode.playlistItem) {
      return new Fuse(flattenPlaylistItems(playlistData), {
        keys: PLAYLIST_ITEM_SEARCH_KEYS.slice(),
        threshold: searchFilters.matchExact ? EXACT_SEARCH_THRESHOLD : FUZZY_SEARCH_THRESHOLD,
      });
    } else {
      return new Fuse(flattenPlaylists(playlistData), {
        keys: PLAYLIST_SEARCH_KEYS.slice(),
        threshold: searchFilters.matchExact ? EXACT_SEARCH_THRESHOLD : FUZZY_SEARCH_THRESHOLD,
      });
    }
  }, [searchMode, playlistData, searchFilters.matchExact]);

  const searchDebounced = useMemo(
    () =>
      debounce((query: string) => {
        const results = searchEngine.search(query).map(({ item }) => item);
        setSearchResults(results);
        setIsLoading(false);
      }, 300),
    [searchEngine],
  );

  useEffect(() => {
    searchDebounced(searchQuery);
  }, [searchDebounced, searchQuery, searchEngine]);

  const handleInputChange: ComponentProps<typeof TextField>["onChange"] = (event) => {
    const query = event.currentTarget.value;
    setIsLoading(true);
    setSearchQuery(query);
  };

  const handleSortChange: ComponentProps<typeof SortSelect>["onChange"] = (event) => {
    const optionId = event.target.value as PlaylistItemSortOptionId;
    setSearchSort(optionId);
  };

  const searchResultsProcessed = useMemo(() => {
    const state = { searchResults, searchSortId };
    if (areResultsPlaylistItems(searchMode, state)) {
      let result = state.searchResults;
      const sortCallback = getPlaylistItemSortCallback(state.searchSortId);
      if (sortCallback !== null) {
        result = result.toSorted(sortCallback);
      }
      if (searchFilters.doUseExcludedPlaylists && formData.excludedPlaylistNames) {
        result = filterExcludedPlaylistsFromItems(result, formData.excludedPlaylistNames);
      }
      return result;
    } else if (areResultsPlaylists(searchMode, state)) {
      let result = state.searchResults;
      const sortCallback = getPlaylistSortCallback(state.searchSortId);
      if (sortCallback !== null) {
        result = result.toSorted(sortCallback);
      }
      if (searchFilters.doUseExcludedPlaylists && formData.excludedPlaylistNames) {
        result = filterExcludedPlaylistsFromPlaylists(result, formData.excludedPlaylistNames);
      }
      return result;
    }
    throw new Error("Unrecognized search mode");
  }, [searchMode, searchResults, searchSortId, searchFilters, formData.excludedPlaylistNames]);

  return (
    <Stack sx={styles.container} spacing={1}>
      <SearchInput onChange={handleInputChange} disabled={!arePlaylistItemsRetrieved} />

      <Stack direction="row">
        <SortSelect value={searchSortId} onChange={handleSortChange} />
        <SearchFiltersDropdown
          searchFilters={searchFilters}
          updateSearchFilter={updateSearchFilter}
        />
      </Stack>

      <Typography variant="caption">
        {isLoading || !arePlaylistItemsRetrieved
          ? "Loading..."
          : `Showing ${searchResultsProcessed.length} results`}
      </Typography>

      {!arePlaylistItemsRetrieved ? null : (
        <div style={styles.searchResultsContainer}>
          <InfiniteScrollList
            items={searchResultsProcessed}
            showMoreCount={50}
            renderItem={(item: FlattenedPlaylistItem | FlattenedPlaylist) =>
              isItemPlaylistItem(item) ? (
                <PlaylistItemSearchResultItem key={item.videoId} item={item} />
              ) : (
                <PlaylistSearchResultItem key={item.playlistId} item={item} />
              )
            }
          />
        </div>
      )}

      <ScrollToTopButton />
    </Stack>
  );
};
