/** GET providers/{providerId} */
export interface ProviderData {
  app_id: string;
  spbm_id: string;
  app_secret: string;
  solution_id: string;
  bearer_token: string;
  system_user_id: string[];
  configuration_id: string;
  is_bsp?: boolean;
}

export interface ProviderDetail {
  id: number;
  provider_name: string;
  channel_id: number;
  data: ProviderData;
  status: number;
  is_direct_meta: boolean;
  connectivity_id: number;
}

export interface ProviderDetailParams {
  providerId: number;
}
