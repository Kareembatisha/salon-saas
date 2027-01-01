import { TestBed } from '@angular/core/testing';
import { provideTranslations } from '@shared/core/i18n/provide-translations';
import { provideFeedback } from '@shared/core/feedback/provide-feedback';
import { provideHttpClient } from '@angular/common/http';
import { DATA_PROVIDERS } from '../../../app.providers';
import { PlatformBadges } from './platform-badges.service';

describe('PlatformBadges', () => {
  it('counts the waiting requests and the new messages', async () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideTranslations(), provideFeedback(), ...DATA_PROVIDERS] });
    const badges = TestBed.inject(PlatformBadges);

    badges.start();
    await vi.advanceTimersByTimeAsync(2000);

    expect(badges.counts()).toEqual({ requests: 2, support: 2 });
    badges.stop();
    vi.useRealTimers();
  });
});
