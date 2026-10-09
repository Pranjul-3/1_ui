import {
  LayoutTemplate,
  Megaphone,
  MessageCircle,
  MessageSquareText,
  UserPlus,
} from "lucide-react";
import { NAV_LABELS } from "../constants";
import type { NavItem } from "./navigation.types";
import { ROUTE_PATHS } from "./routePaths";

/**
 * Single source of truth for the sidebar and navbar.
 * Order here = order on screen. `channels` / `embeddedSignup`: shown only when the TUC has them
 * (filterNavigation); an item whose tabs are all hidden is hidden too.
 */
export const NAVIGATION_TREE: NavItem[] = [
  {
    id: "embeddedSignup",
    label: NAV_LABELS.embeddedSignup,
    path: ROUTE_PATHS.embeddedSignup,
    icon: UserPlus,
    channels: ["WHATSAPP"],
    embeddedSignup: true,
  },
  {
    id: "template",
    label: NAV_LABELS.template,
    path: ROUTE_PATHS.template,
    icon: LayoutTemplate,
    tabs: [
      {
        id: "rcs",
        label: NAV_LABELS.templateRcs,
        path: ROUTE_PATHS.templateRcs,
        icon: MessageSquareText,
        channels: ["RCS"],
      },
      {
        id: "whatsapp",
        label: NAV_LABELS.templateWhatsapp,
        path: ROUTE_PATHS.templateWhatsapp,
        icon: MessageCircle,
        channels: ["WHATSAPP"],
      },
    ],
  },
  {
    id: "campaign",
    label: NAV_LABELS.campaign,
    path: ROUTE_PATHS.campaign,
    icon: Megaphone,
    channels: ["RCS", "WHATSAPP"],
  },
];
