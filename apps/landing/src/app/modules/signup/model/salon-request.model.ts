/** A salon asking to join. The platform team calls it back. */
export interface SalonRequest {
  salonName: string;
  contactName: string;
  /** As typed, in digits: `01012345678` or `+201012345678`. */
  phone: string;
  area: string;
}

/** The body fields the form shows errors under, as the API names them. */
export type SalonRequestField = 'SalonName' | 'ContactName' | 'Phone' | 'Area';

export const NAME_MAX_LENGTH = 100;
