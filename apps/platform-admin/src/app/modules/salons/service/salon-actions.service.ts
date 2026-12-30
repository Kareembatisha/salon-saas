import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { LanguageService } from '@shared/core/i18n/language.service';
import { SalonListItem } from '../model/salon.model';
import { SalonsService } from './salons.service';

/** The actions that only need a yes: they ask, then do. True when something changed. */
@Injectable({ providedIn: 'root' })
export class SalonActions {
  private readonly salons = inject(SalonsService);
  private readonly feedback = inject(FeedbackService);
  private readonly translate = inject(TranslateService);
  private readonly languages = inject(LanguageService);

  approve(salon: SalonListItem) {
    return this.run('APPROVE', salon, () => this.salons.approve(salon.id));
  }

  suspend(salon: SalonListItem) {
    return this.run('SUSPEND', salon, () => this.salons.suspend(salon.id), true);
  }

  reactivate(salon: SalonListItem) {
    return this.run('REACTIVATE', salon, () => this.salons.reactivate(salon.id));
  }

  private async run(key: string, salon: SalonListItem, action: () => ReturnType<SalonsService['approve']>, danger = false) {
    const name = this.languages.language() === 'ar' ? salon.nameAr : salon.nameEn;
    const say = (part: string) => this.translate.instant(`SALONS.${key}_${part}`, { name });
    const yes = await this.feedback.confirm(say('TITLE'), say('BODY'), `SALONS.${key}_OK`, 'COMMON.CANCEL', danger);
    return yes && !!(await firstValueFrom(action()));
  }
}
