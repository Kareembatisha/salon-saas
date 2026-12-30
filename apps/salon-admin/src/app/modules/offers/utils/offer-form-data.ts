import { OfferPayload } from '../model/offer.model';

/** Lists repeat their key; nothing is sent for what is empty. */
export function toOfferFormData(payload: OfferPayload): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    if (value === null || value === undefined) continue;
    if (Array.isArray(value)) value.forEach((item) => data.append(key, String(item)));
    else data.append(key, value instanceof Blob ? value : String(value));
  }
  return data;
}
