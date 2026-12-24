import { toLatinDigits } from './digits';
import { isEgyptianMobile, toLocalMobile } from './egypt-phone';
import { parsePrice, toPriceText } from './price';

describe('field value helpers', () => {
  it('converts Arabic and Persian digits', () => {
    expect(toLatinDigits('٠١٢۳۴')).toBe('01234');
  });

  it('reads every common way of writing a mobile', () => {
    for (const raw of ['01012345678', '+20 101 234 5678', '00201012345678', '٠١٠١٢٣٤٥٦٧٨']) {
      expect(toLocalMobile(raw)).toBe('1012345678');
    }
  });

  it('rejects numbers that are not Egyptian mobiles', () => {
    expect(isEgyptianMobile('1012345678')).toBe(true);
    expect(isEgyptianMobile('1312345678')).toBe(false);
    expect(isEgyptianMobile('101234567')).toBe(false);
  });

  it('cleans a price', () => {
    expect(toPriceText('١٥٠٫٥')).toBe('150.5');
    expect(toPriceText('12abc.3456')).toBe('12.34');
    expect(parsePrice('')).toBeNull();
    expect(parsePrice('150.')).toBe(150);
  });
});
