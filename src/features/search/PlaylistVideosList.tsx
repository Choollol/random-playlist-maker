import { List, ListItem } from "@mui/material";

import { createStyleGroup } from "@/common/lib/styling/styling";

const styles = createStyleGroup({
  list: {
    marginLeft: 2,
  },
  listItem: {
    paddingTop: 0.5,
    paddingBottom: 0.5,
  },
});

interface Props {
  videoTitles: string[];
}

export function PlaylistVideosList({ videoTitles }: Props) {
  return (
    <List sx={styles.list}>
      {videoTitles.map((title) => {
        return (
          <ListItem key={title} sx={styles.listItem}>
            {title}
          </ListItem>
        );
      })}
    </List>
  );
}
