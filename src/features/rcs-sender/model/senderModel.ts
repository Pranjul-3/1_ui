import type {
  RcsBusinessResponse,
  RcsMsgTypeConfig,
  RcsSenderProfile,
} from "@/shared/api/rcs-business";
import type { RcsMessageTypeName } from "@/shared/api/rcs-template";

const isActive = (config: RcsMsgTypeConfig) => config.status === 1;

/** Profiles that have at least one active message type (warcs profileOptions). */
export const activeProfiles = (
  business: RcsBusinessResponse | undefined,
): RcsSenderProfile[] =>
  business?.sender_profile_name.filter((p) =>
    p.profile_config.some((c) => c.msg_type_config.some(isActive)),
  ) ?? [];

/** Active message type ids for a profile. */
export const activeMessageTypeIds = (
  profile: RcsSenderProfile | undefined,
): number[] =>
  profile?.profile_config
    .filter((c) => c.msg_type_config.some(isActive))
    .map((c) => c.msg_type_id) ?? [];

/** The active configuration for profile + message type: gives provider and bot id. */
export function activeConfig(
  profile: RcsSenderProfile | undefined,
  messageTypeId: number | undefined,
): RcsMsgTypeConfig | undefined {
  return profile?.profile_config
    .find((c) => c.msg_type_id === messageTypeId)
    ?.msg_type_config.find(isActive);
}

/** Bot id sent as `bot_id` (warcs: waba_bot_id, falling back to cust_id). */
export const botIdOf = (config: RcsMsgTypeConfig | undefined) =>
  config?.data.waba_bot_id || config?.data.cust_id || undefined;

/** Edit mode: which profile + message type a stored bot id belongs to. */
export function findSelectionForBot(
  business: RcsBusinessResponse | undefined,
  botId: string,
) {
  for (const profile of business?.sender_profile_name ?? []) {
    for (const config of profile.profile_config) {
      if (
        config.msg_type_config.some(
          (c) =>
            isActive(c) &&
            (c.data.waba_bot_id === botId || c.data.cust_id === botId),
        )
      ) {
        return {
          profileName: profile.profile_name,
          messageTypeId: config.msg_type_id,
        };
      }
    }
  }
  return null;
}

/** List API wants the lower-case name: "transactional" | "promotional" | "otp". */
export function toMessageTypeName(
  name: string | undefined,
): RcsMessageTypeName | undefined {
  const normalized = name?.trim().toLowerCase();
  return normalized === "transactional" ||
    normalized === "promotional" ||
    normalized === "otp"
    ? normalized
    : undefined;
}
