import { BookingItemType } from '../model/booking.model';
import { blocked, choicesOf, totalOf } from './booking-draft';
import { salonInstant, utcInstant } from './booking-time';

const name = (id: number) => ({ id, nameAr: `${id}`, nameEn: `${id}` });
const all = choicesOf({
  services: [{ ...name(1), price: 100 }, { ...name(2), price: 50 }, { ...name(3), price: 80 }],
  packages: [{ ...name(1), price: 130, originalPrice: 150, savings: 20, services: [name(1), name(2)] }],
  offers: [
    { ...name(1), price: 60, originalPrice: 80, savingPercent: 25, imageUrl: null, endsAt: null, services: [name(3)] },
    { ...name(2), price: 40, originalPrice: 50, savingPercent: 20, imageUrl: null, endsAt: null, services: [name(2)] },
  ],
});
const [haircut, beard, colour] = all[BookingItemType.Service];
const [pack] = all[BookingItemType.Package];
const [offer, secondOffer] = all[BookingItemType.Offer];

describe('booking draft', () => {
  it('never sells a service twice, whether alone or inside a bundle', () => {
    expect(blocked(haircut, [pack])).toBe('repeat');
    expect(blocked(pack, [beard])).toBe('repeat');
    expect(blocked(colour, [pack])).toBeNull();
  });

  it('takes one offer only, and leaves what is picked free to be removed', () => {
    expect(blocked(secondOffer, [offer])).toBe('offer');
    expect(blocked(offer, [offer])).toBeNull();
    expect(totalOf([pack, offer])).toBe(190);
  });

  it('stops at ten items', () => {
    const ten = Array.from({ length: 10 }, (_, index) => ({ ...colour, key: `x-${index}`, serviceIds: [100 + index] }));
    expect(blocked(haircut, ten)).toBe('max');
  });
});

describe('booking times', () => {
  it('reads a time without an offset as Cairo time, and an audit time as UTC', () => {
    expect(salonInstant('2026-01-15T16:00:00')).toBe('2026-01-15T14:00:00.000Z');
    expect(salonInstant('2026-01-15T16:00:00Z')).toBe('2026-01-15T16:00:00Z');
    expect(utcInstant('2026-01-15T13:41:22.498893')).toBe('2026-01-15T13:41:22.498893Z');
  });
});
