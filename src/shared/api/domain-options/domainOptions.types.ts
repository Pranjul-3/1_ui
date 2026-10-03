/** GET domain/tuc/{tucId} → link-tracking domains, e.g. ["https://ox.link"] */
export type DomainList = string[];

export interface DomainOptionsParams {
  tucId: number;
}
