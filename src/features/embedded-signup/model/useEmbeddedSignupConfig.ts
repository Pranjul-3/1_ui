import { EMBEDDED_SIGNUP_TEXT } from "@/shared/config/constants";
import { useProviderDetail } from "@/shared/api/provider-detail";
import { findEmbeddedWhatsAppChannel, useTucDetail } from "@/shared/api/tuc-detail";
import type { EmbeddedSignupConfig } from "../lib/loginOptions";

const E = EMBEDDED_SIGNUP_TEXT.errors;

export type SignupConfigState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; config: EmbeddedSignupConfig };

/**
 * TUC → embedded WhatsApp channel → primary provider → Meta app settings.
 * Two dependent queries; no effects or copied state (warcs used three effects for this).
 */
export function useEmbeddedSignupConfig(tucId: number | undefined): SignupConfigState {
  const tuc = useTucDetail(tucId);
  const channel = tuc.data ? findEmbeddedWhatsAppChannel(tuc.data) : undefined;
  const providerId = channel?.is_primary_provider;
  const provider = useProviderDetail(providerId);

  if (tuc.isError) return { status: "error", message: E.tucFailed };
  if (tuc.isPending) return { status: "loading" };
  if (!providerId) return { status: "error", message: E.noEmbeddedChannel };
  if (provider.isError) return { status: "error", message: E.providerFailed };
  if (provider.isPending) return { status: "loading" };

  const data = provider.data.data;
  const isBsp = data.is_bsp ?? false;
  if (!data.app_id) return { status: "error", message: E.noAppId };
  if (!data.configuration_id) return { status: "error", message: E.noConfigId };
  if (!isBsp && !data.solution_id) return { status: "error", message: E.noSolutionId };

  return {
    status: "ready",
    config: { appId: data.app_id, configId: data.configuration_id, solutionId: data.solution_id, isBsp, providerId },
  };
}
