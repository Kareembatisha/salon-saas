import { toOfferFormData } from './offer-form-data';

describe('offer form data', () => {
  it('repeats lists and leaves empty fields out', () => {
    const data = toOfferFormData({
      nameAr: 'ع', nameEn: 'o', serviceIds: [1, 2], price: 100, startDate: '2026-01-01',
      endDate: null, maxBookings: null, image: null, removeImage: false,
    });
    expect(data.getAll('serviceIds')).toEqual(['1', '2']);
    expect([data.has('endDate'), data.has('image'), data.get('removeImage')]).toEqual([false, false, 'false']);
  });
});
