import { SLUG_PATTERN, slugFrom } from './salon';

describe('salon link', () => {
  it('suggests a link the API accepts from the English name', () => {
    expect(slugFrom('  Elegance  Salon! ')).toBe('elegance-salon');
    expect(slugFrom('صالون')).toBe('');
    const long = slugFrom(`${'a'.repeat(59)} b`);
    expect(long.length).toBeLessThanOrEqual(60);
    expect(SLUG_PATTERN.test(long)).toBe(true);
  });

  it('refuses capitals, spaces and doubled or outer dashes', () => {
    for (const slug of ['Elegance', 'a b', 'a--b', '-a', 'a-']) expect(SLUG_PATTERN.test(slug)).toBe(false);
    expect(SLUG_PATTERN.test('salon-2')).toBe(true);
  });
});
