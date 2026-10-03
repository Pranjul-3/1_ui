import { MOCK_USER } from "./constants";

// Logged-in user values used by API payloads. Replace MOCK_USER with real auth once it exists.

export const CURRENT_TUC_ID: number = MOCK_USER.accountId;

/** warcs getUpdateBy: "<ip>|<userId>". */
export const getUpdateBy = (): string => `${MOCK_USER.ip}|${MOCK_USER.userId}`;
