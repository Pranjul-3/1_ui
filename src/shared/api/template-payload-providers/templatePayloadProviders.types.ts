/** GET providers/template_payload_type — maps a provider id to the key used in the template payload. */
export interface TemplatePayloadProvider {
  id: number;
  provider_name: string;
  is_tenant_approve: boolean;
  /** Key of the provider block in the template payload, e.g. "jio". */
  template_payload_type: string;
  channel_id: number;
  data: Record<string, unknown>;
  status: number;
  is_direct_meta: boolean;
  connectivity_id: number;
}
