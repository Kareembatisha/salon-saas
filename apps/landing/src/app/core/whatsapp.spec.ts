import { whatsappUrl } from './whatsapp';

describe('whatsappUrl', () => {
  it('keeps digits only in the number and encodes the message', () => {
    expect(whatsappUrl('a b&c', '+20 100')).toBe('https://wa.me/20100?text=a%20b%26c');
  });
});
