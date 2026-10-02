import type { AppBarUser } from "../AppBar.types";

export interface UserMenuProps {
  user: AppBarUser;
  onSettings?: () => void;
  onLogout?: () => void;
}
