import { Sort } from "@mui/icons-material";
import { Select, MenuItem } from "@mui/material";
import { ComponentProps } from "react";

import { createStyleGroup } from "@/common/lib/styling/styling";
import { playlistItemSortOptions, playlistSortOptions } from "@/features/search/searchUtils";

const styles = createStyleGroup({
  icon: {
    marginRight: 1,
  },
});

type Props = Required<Pick<ComponentProps<typeof Select>, "onChange" | "value">> & {
  options: typeof playlistItemSortOptions | typeof playlistSortOptions;
};

export const SortSelect = ({ value, onChange, options }: Props) => {
  return (
    <Select onChange={onChange} value={value} startAdornment={<Sort sx={styles.icon} />}>
      {Object.entries(options).map(([id, option]) => (
        <MenuItem key={id} value={id}>
          {option.name}
        </MenuItem>
      ))}
    </Select>
  );
};
