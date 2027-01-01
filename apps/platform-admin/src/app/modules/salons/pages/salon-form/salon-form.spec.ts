import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideFeedback } from '@shared/core/feedback/provide-feedback';
import { provideTranslations } from '@shared/core/i18n/provide-translations';
import { DATA_PROVIDERS } from '../../../../app.providers';
import { SalonForm } from './salon-form';

describe('SalonForm', () => {
  afterEach(() => history.replaceState(null, ''));

  async function open() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideTranslations(), provideHttpClientTesting(), provideFeedback(), ...DATA_PROVIDERS],
    });
    const fixture = TestBed.createComponent(SalonForm);
    await fixture.whenStable();
    return fixture.componentInstance as unknown as {
      form: { getRawValue(): Record<string, string>; controls: Record<string, { setValue(v: string): void; markAsDirty(): void }> };
    };
  }

  it('starts from the join request it was opened with', async () => {
    history.replaceState({ request: { id: 7, salonName: 'Classic Salon', contactName: 'أحمد علي', phone: '01012345678', area: 'x', status: 0, createdAt: '2026-12-31T09:00:00' } }, '');
    const value = (await open()).form.getRawValue();
    expect(value).toMatchObject({ nameEn: 'Classic Salon', slug: 'classic-salon', nameAr: '', phone: '01012345678', ownerName: 'أحمد علي' });
  });

  it('stops suggesting a link once one is typed', async () => {
    const { form } = await open();
    form.controls['nameEn'].setValue('Royal Cuts');
    expect(form.getRawValue()['slug']).toBe('royal-cuts');
    form.controls['slug'].setValue('royal');
    form.controls['slug'].markAsDirty();
    form.controls['nameEn'].setValue('Royal Cuts 2');
    expect(form.getRawValue()['slug']).toBe('royal');
  });
});
