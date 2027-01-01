import { HttpErrorResponse } from '@angular/common/http';
import { FormControl } from '@angular/forms';
import { egyptianMobile, failureMessage, fieldFailures, notBlank, toSalonRequest } from './signup-rules';

const text = (value: string) => new FormControl(value, { nonNullable: true });

describe('signup rules', () => {
  it('refuses a name that is only spaces', () => {
    expect(notBlank(text('   '))).not.toBeNull();
  });

  it('accepts an Egyptian mobile written any common way', () => {
    for (const value of ['01012345678', '+20 101 234 5678', '٠١٠١٢٣٤٥٦٧٨']) expect(egyptianMobile(text(value))).toBeNull();
    for (const value of ['0100123456', '0221234567', '']) expect(egyptianMobile(text(value))).not.toBeNull();
  });

  it('sends the trimmed fields the API asks for', () => {
    const value = { salonName: ' صالون ', contactName: ' كريم ', phone: '+20 101 234 5678', area: ' المعادي ', agree: true };
    expect(toSalonRequest(value)).toEqual({ salonName: 'صالون', contactName: 'كريم', phone: '01012345678', area: 'المعادي' });
  });

  it('reads the server’s field errors and its rate limit message', () => {
    const refused = new HttpErrorResponse({ status: 400, error: { errors: { Area: ['طويلة'], phone: 'غلط', Other: 'x' } } });
    expect(fieldFailures(refused)).toEqual({ Area: 'طويلة', Phone: 'غلط' });
    expect(failureMessage(new HttpErrorResponse({ status: 429, error: { message: 'استنى' } }))).toBe('استنى');
  });
});
