import { BOOKING_ITEMS_MAX, BookingItemRef, BookingItemType, BookingOptions, ItemName } from '../model/booking.model';

/** A service, package or offer as one thing to tick. */
export interface Choice extends ItemName {
  key: string;
  ref: BookingItemRef;
  price: number;
  /** The services it takes up; none may be sold twice in one booking. */
  serviceIds: number[];
}

/** Why a choice cannot be added to what is already picked. */
export type Blocked = 'max' | 'offer' | 'repeat';

export function choicesOf({ services, packages, offers }: BookingOptions): Record<BookingItemType, Choice[]> {
  const choice = (itemType: BookingItemType, { id, nameAr, nameEn, price }: ItemName & { id: number; price: number }, serviceIds: number[]): Choice => ({
    key: `${itemType}-${id}`,
    ref: { itemType, id },
    nameAr,
    nameEn,
    price,
    serviceIds,
  });
  return {
    [BookingItemType.Service]: services.map((item) => choice(BookingItemType.Service, item, [item.id])),
    [BookingItemType.Package]: packages.map((item) => choice(BookingItemType.Package, item, item.services.map(({ id }) => id))),
    [BookingItemType.Offer]: offers.map((item) => choice(BookingItemType.Offer, item, item.services.map(({ id }) => id))),
  };
}

export function blocked(choice: Choice, picked: readonly Choice[]): Blocked | null {
  if (picked.some(({ key }) => key === choice.key)) return null;
  if (picked.length >= BOOKING_ITEMS_MAX) return 'max';
  if (choice.ref.itemType === BookingItemType.Offer && picked.some(({ ref }) => ref.itemType === BookingItemType.Offer)) return 'offer';
  return picked.some((other) => other.serviceIds.some((id) => choice.serviceIds.includes(id))) ? 'repeat' : null;
}

export const totalOf = (picked: readonly Choice[]): number => picked.reduce((sum, { price }) => sum + price, 0);
