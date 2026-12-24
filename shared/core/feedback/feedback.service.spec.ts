import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { Confirmation, ConfirmationService } from 'primeng/api';
import { FeedbackService } from './feedback.service';
import { provideFeedback } from './provide-feedback';

describe('FeedbackService', () => {
  const ask = (answer: 'accept' | 'reject') => {
    TestBed.configureTestingModule({ providers: [provideTranslateService(), provideFeedback()] });
    const confirmations = TestBed.inject(ConfirmationService);
    vi.spyOn(confirmations, 'confirm').mockImplementation((options: Confirmation) => {
      (options[answer] as () => void)();
      return confirmations;
    });
    return TestBed.inject(FeedbackService).confirmDelete('x');
  };

  it('resolves true only on accept', async () => {
    expect(await ask('accept')).toBe(true);
  });

  it('resolves false on reject', async () => {
    expect(await ask('reject')).toBe(false);
  });
});
