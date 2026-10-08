import { useEffect, useMemo, useRef, useState } from "react";
import { API_CONFIG } from "@/shared/api";
import { MOCK_USER, WA_LIST_TEXT } from "@/shared/config/constants";
import { useToast } from "@/shared/slices";
import type { DropdownOption } from "@/shared/ui/reusablecomponent";
import { usePhoneNumbers } from "@/shared/api/phone-numbers";
import { useWabaIds } from "@/shared/api/waba-ids";
import { useWabaDetails } from "@/shared/api/waba-details";
import { useEmbeddedSignup } from "@/features/embedded-signup";

export function useEmbeddedSignupPage() {
  // No auth yet: the dummy user stands in for the logged-in TUC.
  const tucId = MOCK_USER.accountId;
  const signup = useEmbeddedSignup(tucId);
  const wabas = useWabaIds(tucId);
  const wabaDetails = useWabaDetails(tucId);
  const toast = useToast();

  // Results (failure / success) are shown as toasts; progress stays inline.
  // Toast each error once: refetches briefly clear and restore the same error, which must not re-toast it.
  const lastError = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!signup.error || signup.error === lastError.current) return;
    lastError.current = signup.error;
    toast.error(signup.error);
  }, [signup.error, toast]);
  const { status, statusMessage } = signup;
  useEffect(() => {
    if (status === "completed" && statusMessage) toast.success(statusMessage);
  }, [status, statusMessage, toast]);

  const [pickedWabaId, setPickedWabaId] = useState<string | null>(null);
  const wabaIds = wabas.data ?? [];
  // Priority: the user's pick, then the WABA just connected, then the first one.
  const candidate = pickedWabaId ?? signup.connectedWabaId ?? null;
  const selectedWabaId =
    candidate && wabaIds.includes(candidate) ? candidate : (wabaIds[0] ?? null);

  const phoneNumbers = usePhoneNumbers(tucId, selectedWabaId ?? undefined);

  // "WABA Name (WABA Id)" like warcs; the id alone until names arrive.
  const wabaOptions = useMemo<DropdownOption[]>(() => {
    const names = new Map(
      (wabaDetails.data ?? []).map((d) => [d.waba_bot_id, d.waba_name]),
    );
    return wabaIds.map((id) => {
      const name = names.get(id);
      return {
        value: id,
        label: name ? WA_LIST_TEXT.wabaOption(name, id) : id,
      };
    });
  }, [wabaIds, wabaDetails.data]);

  return {
    signup,
    isMockMode: API_CONFIG.useMocks,
    wabaOptions,
    selectedWabaId,
    selectWaba: setPickedWabaId,
    hasNoWabas: wabas.isSuccess && wabaIds.length === 0,
    phoneNumbers: phoneNumbers.data ?? [],
    isLoadingNumbers:
      wabas.isPending || (!!selectedWabaId && phoneNumbers.isPending),
    isRefreshing: wabas.isFetching || phoneNumbers.isFetching,
    refresh: () => {
      void wabas.refetch();
      void wabaDetails.refetch();
      if (selectedWabaId) void phoneNumbers.refetch();
    },
  };
}
