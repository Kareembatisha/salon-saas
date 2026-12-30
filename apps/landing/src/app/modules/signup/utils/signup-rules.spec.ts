import { FormControl } from '@angular/forms';
import { egyptianMobile, notBlank, toSalonRequest } from './signup-rules';

const text = (value: string) => new FormControl(value, { nonNullable: true });

describe('signup rules', () => {
  it('refuses a name that is only spaces', () => {
    expect(notBlank(text('   '))).not.toBeNull();
  });

  it('accepts an Egyptian mobile written any common way', () => {
    for (const value of ['01012345678', '+20 101 234 5678', '٠١٠١٢٣٤٥٦٧٨']) expect(egyptianMobile(text(value))).toBeNull();
    for (const value of ['0100123456', '0221234567', '']) expect(egyptianMobile(text(value))).not.toBeNull();
  });

  it('sends trimmed names and the number without its zero', () => {
    expect(toSalonRequest({ salonName: ' صالون ', ownerName: ' كريم ', phone: '01012345678', agree: true })).toEqual({
      salonName: 'صالون',
      ownerName: 'كريم',
      countryCode: '+20',
      phoneNumber: '1012345678',
      acceptTerms: true,
    });
  });
});
