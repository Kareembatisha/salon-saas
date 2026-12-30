import { contactPreview } from './contact-preview';
import { toDraft } from './support-info';

describe('contact preview', () => {
  const draft = { ...toDraft({ phone: '010', whatsapp: null, email: null, addressAr: 'شارع ٩', addressEn: null, mapUrl: null, social: {} } as never), x: 'x.com/salon' };

  it('shows only what is filled and names the rest', () => {
    const preview = contactPreview(draft, 'ar');
    expect(preview.rows).toEqual([{ key: 'phone', value: '010' }]);
    expect(preview.socials).toEqual(['x']);
    expect(preview.hidden).toContain('whatsapp');
    expect(preview.missingAddress).toBe('en');
    expect(contactPreview(draft, 'en').address).toBe('');
  });
});
