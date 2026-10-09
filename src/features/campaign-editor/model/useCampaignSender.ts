import { useMemo } from "react";
import { useChannelId } from "@/shared/api/channels";
import {
  useRcsCampaignTemplates,
  useWaCampaignTemplates,
  type CampaignTemplate,
} from "@/shared/api/campaign";
import { useMessageTypes } from "@/shared/api/message-types";
import { usePhoneNumbers } from "@/shared/api/phone-numbers";
import { useRcsBusiness } from "@/shared/api/rcs-business";
import { useWabaOptions } from "@/shared/api/waba-details";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import { useCampaignDraft } from "@/shared/slices";
import type { DropdownOption } from "@/shared/ui/reusablecomponent";
import {
  activeConfig,
  activeMessageTypeIds,
  activeProfiles,
  toMessageTypeName,
} from "@/features/rcs-sender";

const UNLIMITED_TIER = "TIER_UNLIMITED";

/** Options for the sender + template fields, read from the APIs for whatever the draft has picked. */
export function useCampaignSender() {
  const draft = useCampaignDraft();
  const { sender } = draft;
  const waChannelId = useChannelId(CURRENT_TUC_ID, "WHATSAPP");
  const rcsChannelId = useChannelId(CURRENT_TUC_ID, "RCS");
  const isWa = draft.channel === "whatsapp";
  const isRcs = draft.channel === "rcs";

  // WhatsApp
  const wabas = useWabaOptions(CURRENT_TUC_ID);
  const phones = usePhoneNumbers(
    isWa ? CURRENT_TUC_ID : undefined,
    isWa ? (sender.wabaId ?? undefined) : undefined,
  );
  const phoneOptions = useMemo<DropdownOption[]>(
    () =>
      (phones.data ?? []).map((p) => ({
        value: p.display_phone_number,
        label: p.display_phone_number,
        description: p.verified_name,
      })),
    [phones.data],
  );
  const unlimited = useMemo(
    () =>
      new Set(
        (phones.data ?? [])
          .filter((p) => p.messaging_limit_tier === UNLIMITED_TIER)
          .map((p) => p.display_phone_number),
      ),
    [phones.data],
  );

  // RCS
  const business = useRcsBusiness(
    isRcs ? CURRENT_TUC_ID : undefined,
    rcsChannelId,
  );
  const profiles = useMemo(
    () => activeProfiles(business.data),
    [business.data],
  );
  const profile = profiles.find((p) => p.profile_name === sender.profileName);
  const typeIds = useMemo(() => activeMessageTypeIds(profile), [profile]);
  const config = activeConfig(profile, sender.messageTypeId ?? undefined);
  const anyProviderId = profile?.profile_config
    .flatMap((c) => c.msg_type_config)
    .find((c) => c.provider_id)?.provider_id;
  const messageTypes = useMessageTypes(config?.provider_id ?? anyProviderId);
  const typeName = (id: number) =>
    messageTypes.data?.find((m) => m.id === id)?.name ?? String(id);
  const messageTypeName =
    sender.messageTypeId !== null
      ? toMessageTypeName(typeName(sender.messageTypeId))
      : undefined;

  // Templates of the chosen sender
  const waTemplates = useWaCampaignTemplates(
    isWa ? sender.wabaId : null,
    waChannelId,
  );
  const rcsTemplates = useRcsCampaignTemplates(
    CURRENT_TUC_ID,
    isRcs ? sender.profileName : null,
    messageTypeName,
  );
  const templateQuery = isWa ? waTemplates : rcsTemplates;
  const templates = useMemo<CampaignTemplate[]>(
    () =>
      (templateQuery.data?.template_details ?? [])
        .flatMap((d) => d.templates)
        .filter((t) => t.template_status.toUpperCase() === "APPROVED"),
    [templateQuery.data],
  );

  const senderReady = isWa
    ? !!sender.wabaId
    : isRcs
      ? !!sender.profileName && sender.messageTypeId !== null
      : false;

  return {
    channelId: isWa ? waChannelId : isRcs ? rcsChannelId : undefined,
    wabaOptions: wabas.options,
    wabasLoading: wabas.isPending,
    phoneOptions,
    phonesLoading: phones.isLoading,
    /** warcs: several numbers only when every one of them has unlimited messaging. */
    allowsMany: (numbers: string[]) => numbers.every((n) => unlimited.has(n)),
    profileOptions: profiles.map<DropdownOption>((p) => ({
      value: p.profile_name,
      label: p.profile_name,
    })),
    profilesLoading: business.isLoading,
    messageTypeOptions: typeIds.map<DropdownOption>((id) => ({
      value: String(id),
      label: typeName(id),
    })),
    senderReady,
    templates,
    templatesLoading: templateQuery.isLoading,
  };
}

export type CampaignSenderData = ReturnType<typeof useCampaignSender>;
