import { toDraft, toSupportInfo, contactError } from './support-info';

describe('support info', () => {
  it('goes to the form and back, sending empty fields as null', () => {
    const info = {
      phone: '0100', whatsapp: null, email: null, addressAr: null, addressEn: null, mapUrl: null,
      social: { facebook: 'fb', instagram: null, tiktok: null, x: null, youtube: null, snapchat: null },
    };
    expect(toSupportInfo(toDraft(info))).toEqual(info);
  });
});

describe('contact details check', () => {
  it('accepts an empty field and rejects what customers could not use', () => {
    expect(contactError('email', '  ')).toBeNull();
    expect(contactError('email', 'help@example')).toEqual({ key: 'EMAIL' });
    expect(contactError('whatsapp', '+20 100 000-0040')).toBeNull();
    expect(contactError('phone', 'call me')).toEqual({ key: 'PHONE' });
    expect(contactError('mapUrl', 'maps.google.com')).toEqual({ key: 'URL' });
    expect(contactError('facebook', 'https://facebook.com/salon')).toBeNull();
    expect(contactError('addressAr', 'x'.repeat(301))).toEqual({ key: 'LONG', max: 300 });
  });
});
