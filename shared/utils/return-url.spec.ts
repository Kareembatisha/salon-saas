import { safeReturnUrl } from './return-url';

describe('safeReturnUrl', () => {
  it('keeps a path inside the app', () => {
    expect(safeReturnUrl('/bookings?tab=today')).toBe('/bookings?tab=today');
  });

  it.each(['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', '/login', '', null])(
    'refuses %s',
    (candidate) => expect(safeReturnUrl(candidate)).toBe('/'),
  );
});
