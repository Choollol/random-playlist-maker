import { ExpandLess, ExpandMore } from "@mui/icons-material";
import { Collapse, Divider, List, ListItemButton, ListItemText } from "@mui/material";
import { ReactNode, useState } from "react";

import { createStyleGroup } from "@/common/lib/styling/styling";

const styles = createStyleGroup({
  rowButtonText: {
    textOverflow: "ellipsis",
    overflow: "hidden",
    whiteSpace: "nowrap",
    maxWidth: "100%",
  },
});

interface Props {
  title: string;
  children: ReactNode;
}

export const SearchResultItem = ({ title, children }: Props) => {
  const [open, setOpen] = useState(false);

  const handleClick = () => {
    setOpen(!open);
  };

  return (
    <>
      <ListItemButton onClick={handleClick}>
        <ListItemText slotProps={{ primary: { sx: styles.rowButtonText } }}>{title}</ListItemText>
        {open ? <ExpandLess /> : <ExpandMore />}
      </ListItemButton>
      <Collapse in={open}>
        <List sx={{ paddingLeft: 2 }}>{children}</List>
      </Collapse>
      <Divider />
    </>
  );
};
