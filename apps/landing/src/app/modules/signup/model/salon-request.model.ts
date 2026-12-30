/** A salon asking to join. The platform team reviews it in its dashboard. */
export interface SalonRequest {
  salonName: string;
  ownerName: string;
  countryCode: string;
  /** Without the leading zero: `1012345678`. */
  phoneNumber: string;
  acceptTerms: boolean;
}

export const NAME_MAX_LENGTH = 100;
