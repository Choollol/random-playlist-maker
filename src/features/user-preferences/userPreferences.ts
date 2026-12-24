"use client";

import { UserId } from "@/common/lib/auth/authTypes";
import { CollectionKey, loadFromDatabase, saveToDatabase } from "@/common/lib/db/dbClient";
import { PickNonFunctions } from "@/common/lib/types/utilTypes";
import { SearchFilters, SearchMode } from "@/features/search/searchTypes";
import { PlaylistItemSortOptionId, PlaylistSortOptionId } from "@/features/search/searchUtils";
import { FormData } from "@/features/user-preferences/useUserPreferencesStore";

export type SearchSortId = PlaylistItemSortOptionId | PlaylistSortOptionId;

export interface UserPreferences {
  formData: Partial<PickNonFunctions<FormData>>;
  searchMode: SearchMode;
  playlistItemSearchOptions: {
    searchSortId: PlaylistItemSortOptionId;
  };
  playlistSearchOptions: {
    searchSortId: PlaylistSortOptionId;
  };
  searchFilters: SearchFilters;
}

export async function getUserPreferencesFromDb(userId: UserId): Promise<UserPreferences> {
  const response = await loadFromDatabase(CollectionKey.userData, userId);
  return response.data()?.preferences || { formData: {} };
}

/**
 * @throws
 */
export async function saveUserPreferencesToDb(userId: UserId, data: UserPreferences) {
  await saveToDatabase(CollectionKey.userData, userId, { preferences: data });
}
