import { EMBEDDED_SIGNUP_TEXT } from "@/shared/config/constants";
import { Chip, type TableColumn } from "@/shared/ui/reusablecomponent";
import type { WhatsAppPhoneNumber } from "@/shared/api/phone-numbers";
import { phoneQualityTone, phoneStatusTone } from "@/entities/phone-number";

const C = EMBEDDED_SIGNUP_TEXT.columns;

/** Same columns as the warcs-ui phone number (asset) table. */
export const PHONE_NUMBER_COLUMNS: TableColumn<WhatsAppPhoneNumber>[] = [
  { id: "display_phone_number", header: C.phoneNumber, filterType: "name" },
  { id: "phone_number_id", header: C.phoneNumberId },
  { id: "verified_name", header: C.displayName, filterType: "name" },
  {
    id: "region_code",
    header: C.region,
    filterType: "name",
    filterConfig: { filterMode: "dropdown" },
  },
  {
    id: "messaging_limit_tier",
    header: C.tier,
    filterType: "name",
    filterConfig: { filterMode: "dropdown" },
  },
  {
    id: "quality_rating",
    header: C.quality,
    filterType: "name",
    filterConfig: { filterMode: "dropdown" },
    cell: ({ value }) => (
      <Chip
        label={String(value)}
        tone={phoneQualityTone(String(value))}
        size="sm"
      />
    ),
  },
  {
    id: "is_official_business_account",
    header: C.blueTick,
    // The API sends "true"/"false" strings; warcs showed Enabled/Disabled.
    accessorFn: (row) =>
      row.is_official_business_account === "true"
        ? C.blueTickEnabled
        : C.blueTickDisabled,
    filterType: "name",
    filterConfig: { filterMode: "dropdown" },
  },
  {
    id: "status",
    header: C.status,
    filterType: "name",
    filterConfig: { filterMode: "dropdown" },
    cell: ({ value }) => (
      <Chip
        label={String(value)}
        tone={phoneStatusTone(String(value))}
        size="sm"
      />
    ),
  },
];
