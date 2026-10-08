import { useEffect, useMemo, useState } from "react";
import { useChannelId } from "@/shared/api/channels";
import { useMessageTypes } from "@/shared/api/message-types";
import { useRcsBusiness } from "@/shared/api/rcs-business";
import { usePayloadKeyForProvider } from "@/shared/api/template-payload-providers";
import { useSharedRcsSender, type RcsSenderSelection } from "@/shared/slices";
import type { DropdownOption } from "@/shared/ui/reusablecomponent";
import {
  activeConfig,
  activeMessageTypeIds,
  activeProfiles,
  botIdOf,
  toMessageTypeName,
} from "./senderModel";

export type { RcsSenderSelection };

export interface RcsSenderOptions {
  /** Pick the first profile / message type when nothing is selected (list page). */
  autoSelectFirst?: boolean;
  /**
   * `true`: the selection lives in Redux, so it is the one other pages see (list page).
   * `false` (default): a local copy that starts from the shared one (editor); call `remember()` after saving.
   */
  shared?: boolean;
}

/** Sender profile → message type → (provider, bot id, payload key), from the RCS business config. */
export function useRcsSender(tucId: number, options: RcsSenderOptions = {}) {
  const channelId = useChannelId("RCS");
  const business = useRcsBusiness(tucId, channelId);
  const [stored, store] = useSharedRcsSender();
  const [local, setLocal] = useState<RcsSenderSelection>(stored);
  const picked = options.shared ? stored : local;
  const setPicked = options.shared ? store : setLocal;

  const profiles = useMemo(
    () => activeProfiles(business.data),
    [business.data],
  );
  const profileName =
    picked.profileName ??
    (options.autoSelectFirst ? (profiles[0]?.profile_name ?? null) : null);
  const profile = profiles.find((p) => p.profile_name === profileName);

  const typeIds = useMemo(() => activeMessageTypeIds(profile), [profile]);
  const messageTypeId =
    picked.messageTypeId !== null && typeIds.includes(picked.messageTypeId)
      ? picked.messageTypeId
      : options.autoSelectFirst
        ? (typeIds[0] ?? null)
        : null;

  const config = activeConfig(profile, messageTypeId ?? undefined);
  // Message type names come from the first provider of the profile (warcs used the first RCS provider).
  const anyProviderId = profile?.profile_config
    .flatMap((c) => c.msg_type_config)
    .find((c) => c.provider_id)?.provider_id;
  const messageTypes = useMessageTypes(config?.provider_id ?? anyProviderId);
  const providerKey = usePayloadKeyForProvider(config?.provider_id);

  // List page: keep Redux in step with what is shown, so the create page preselects the same sender.
  useEffect(() => {
    if (!options.shared || !profileName) return;
    if (
      stored.profileName !== profileName ||
      stored.messageTypeId !== messageTypeId
    )
      store({ profileName, messageTypeId });
  }, [options.shared, profileName, messageTypeId, stored, store]);

  const nameOf = (id: number) =>
    messageTypes.data?.find((m) => m.id === id)?.name ?? String(id);

  return {
    isLoading: channelId === undefined || business.isPending,
    isError: business.isError,
    hasProfiles: profiles.length > 0,
    profileOptions: profiles.map<DropdownOption>((p) => ({
      value: p.profile_name,
      label: p.profile_name,
    })),
    messageTypeOptions: typeIds.map<DropdownOption>((id) => ({
      value: String(id),
      label: nameOf(id),
    })),
    profileName,
    messageTypeId,
    messageTypeName:
      messageTypeId !== null
        ? toMessageTypeName(nameOf(messageTypeId))
        : undefined,
    providerId: config?.provider_id,
    providerKey,
    botId: botIdOf(config),
    business: business.data,
    selectProfile: (name: string | null) =>
      setPicked({ profileName: name, messageTypeId: null }),
    selectMessageType: (id: number | null) =>
      setPicked({
        profileName: picked.profileName ?? profileName,
        messageTypeId: id,
      }),
    /** Edit mode: preselect what the stored template uses. */
    setSelection: setPicked,
    /** Makes the current sender the shared one (after a template is saved with it). */
    remember: () => store({ profileName, messageTypeId }),
  };
}

export type RcsSenderState = ReturnType<typeof useRcsSender>;
