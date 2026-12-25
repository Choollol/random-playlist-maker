import { Search } from "@mui/icons-material";
import { MenuItem, Select } from "@mui/material";
import { ComponentProps } from "react";
import { useShallow } from "zustand/react/shallow";

import { SearchMode } from "@/features/search/searchTypes";
import { getSearchModeTitle } from "@/features/search/searchUtils";
import { useUserPreferencesStore } from "@/features/user-preferences/useUserPreferencesStore";

export function SearchModeSelect() {
  const [searchMode, setSearchMode] = useUserPreferencesStore(
    useShallow((state) => [state.searchMode, state.setSearchMode]),
  );

  const handleChange: ComponentProps<typeof Select>["onChange"] = (event) => {
    setSearchMode(event.target.value as SearchMode);
  };

  return (
    <Select
      value={searchMode}
      renderValue={getSearchModeTitle}
      onChange={handleChange}
      startAdornment={<Search />}
    >
      <MenuItem value={SearchMode.playlistItem}>
        {getSearchModeTitle(SearchMode.playlistItem)}
      </MenuItem>
      <MenuItem value={SearchMode.playlist}>{getSearchModeTitle(SearchMode.playlist)}</MenuItem>
    </Select>
  );
}
