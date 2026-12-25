import { debounce, Stack, TextField, Typography } from "@mui/material";
import Fuse from "fuse.js";
import { ComponentProps, useEffect, useMemo, useState } from "react";
import { useShallow } from "zustand/react/shallow";

import { InfiniteScrollList } from "@/common/components/InfiniteScrollList";
import { ScrollToTopButton } from "@/common/components/ScrollToTopButton";
import { createStyleGroup } from "@/common/lib/styling/styling";
import { usePlaylistDataStore } from "@/common/store/usePlaylistDataStore";
import { PlaylistItemSearchResultItem } from "@/features/search/PlaylistItemSearchResultItem";
import { PlaylistSearchResultItem } from "@/features/search/PlaylistSearchResultItem";
import { SearchFiltersDropdown } from "@/features/search/SearchFiltersSelect";
import { SearchInput } from "@/features/search/SearchInput";
import { SearchModeSelect } from "@/features/search/SearchModeSelect";
import { SortSelect } from "@/features/search/SearchSortSelect";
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
  flattenPlaylistItems,
  flattenPlaylists,
  getPlaylistItemSortCallback,
  getPlaylistSortCallback,
  PlaylistItemSortOptionId,
  playlistItemSortOptions,
  PlaylistSortOptionId,
  playlistSortOptions,
} from "@/features/search/searchUtils";
import { useUserPreferencesStore } from "@/features/user-preferences/useUserPreferencesStore";

const styles = createStyleGroup({
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
  },
  options: {
    width: "100%",
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  subOptions: {
    flexWrap: "wrap",
  },
  searchResultsContainer: {
    width: "100%",
  },
  loadingSpinner: {
    marginTop: 10,
  },
  emptyResultsSpacer: {
    height: 600,
  },
});

const FUZZY_SEARCH_THRESHOLD = 0.3;
const EXACT_SEARCH_THRESHOLD = 0.0;

function areResultsPlaylistItems(
  searchMode: SearchMode,
  _: SearchResults,
): _ is FlattenedPlaylistItem[] {
  return searchMode === SearchMode.playlistItem;
}

function areResultsPlaylists(searchMode: SearchMode, _: SearchResults): _ is FlattenedPlaylist[] {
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

  const {
    searchMode,
    formData,
    playlistItemSearchOptions,
    setPlaylistItemSearchOptions,
    playlistSearchOptions,
    setPlaylistSearchOptions,
    searchFilters,
    setSearchFilters,
  } = useUserPreferencesStore(
    useShallow(
      ({
        searchMode,
        formData,
        playlistItemSearchOptions,
        setPlaylistItemSearchOptions,
        playlistSearchOptions,
        setPlaylistSearchOptions,
        searchFilters,
        setSearchFilters,
      }) => ({
        searchMode,
        formData,
        playlistItemSearchOptions,
        setPlaylistItemSearchOptions,
        playlistSearchOptions,
        setPlaylistSearchOptions,
        searchFilters,
        setSearchFilters,
      }),
    ),
  );

  const searchWithQuery = (query: string) => {
    setIsLoading(true);
    setSearchQuery(query);
  };

  const [prevSearchMode, setPrevSearchMode] = useState(searchMode);
  const didSearchModeChange = useMemo(
    () => prevSearchMode !== searchMode,
    [prevSearchMode, searchMode],
  );
  if (didSearchModeChange) {
    setSearchResults([]);
    searchWithQuery("");
    setPrevSearchMode(searchMode);
  }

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
    searchWithQuery(query);
  };

  const handleSortChange: ComponentProps<typeof SortSelect>["onChange"] = (event) => {
    if (searchMode === SearchMode.playlistItem) {
      setPlaylistItemSearchOptions({
        ...playlistItemSearchOptions,
        searchSortId: event.target.value as PlaylistItemSortOptionId,
      });
    } else {
      setPlaylistSearchOptions({
        ...playlistSearchOptions,
        searchSortId: event.target.value as PlaylistSortOptionId,
      });
    }
  };

  const searchResultsProcessed = useMemo(() => {
    if (didSearchModeChange) {
      return [];
    }
    if (areResultsPlaylistItems(searchMode, searchResults)) {
      let result = searchResults;
      const sortCallback = getPlaylistItemSortCallback(playlistItemSearchOptions.searchSortId);
      if (sortCallback !== null) {
        result = result.toSorted(sortCallback);
      }
      if (searchFilters.doUseExcludedPlaylists && formData.excludedPlaylistNames) {
        result = filterExcludedPlaylistsFromItems(result, formData.excludedPlaylistNames);
      }
      return result;
    } else if (areResultsPlaylists(searchMode, searchResults)) {
      let result = searchResults;
      const sortCallback = getPlaylistSortCallback(playlistSearchOptions.searchSortId);
      if (sortCallback !== null) {
        result = result.toSorted(sortCallback);
      }
      if (searchFilters.doUseExcludedPlaylists && formData.excludedPlaylistNames) {
        result = filterExcludedPlaylistsFromPlaylists(result, formData.excludedPlaylistNames);
      }
      return result;
    }
    throw new Error("Unrecognized search mode");
  }, [
    searchMode,
    didSearchModeChange,
    searchResults,
    searchFilters,
    formData.excludedPlaylistNames,
    playlistItemSearchOptions,
    playlistSearchOptions,
  ]);

  const searchSortId =
    searchMode === SearchMode.playlistItem
      ? playlistItemSearchOptions.searchSortId
      : playlistSearchOptions.searchSortId;

  const searchSortOptions =
    searchMode === SearchMode.playlistItem ? playlistItemSortOptions : playlistSortOptions;

  return (
    <Stack sx={styles.container} spacing={1}>
      <SearchInput
        value={searchQuery}
        onChange={handleInputChange}
        disabled={!arePlaylistItemsRetrieved}
      />

      <Stack direction="row" sx={styles.options}>
        <SearchModeSelect />
        <Stack direction="row" sx={styles.subOptions}>
          <SortSelect
            value={searchSortId}
            onChange={handleSortChange}
            options={searchSortOptions}
          />
          <SearchFiltersDropdown
            searchFilters={searchFilters}
            updateSearchFilter={updateSearchFilter}
          />
        </Stack>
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

      {searchResults.length === 0 ? <div style={styles.emptyResultsSpacer} /> : null}
    </Stack>
  );
};
