import { Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { PrimeNG } from 'primeng/config';
import { filter } from 'rxjs';

/** Day names, month names and empty messages of PrimeNG follow the app language. */
@Injectable({ providedIn: 'root' })
export class PrimeLocaleService {
  constructor() {
    const primeng = inject(PrimeNG);
    inject(TranslateService)
      .stream('PRIMENG')
      .pipe(
        filter((value) => typeof value === 'object'),
        takeUntilDestroyed(),
      )
      .subscribe((value) => primeng.setTranslation(value));
  }
}
