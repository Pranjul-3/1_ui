export interface AppBarUser {
  name: string;
  role: string;
  accountId: number;
}

export interface AppBarProps {
  user?: AppBarUser;
  credits?: number;
  hasUnreadNotifications?: boolean;
}
