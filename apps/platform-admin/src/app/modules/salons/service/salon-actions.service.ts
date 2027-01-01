import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { localizedName } from '@shared/core/i18n/localized-name';
import { SalonListItem, SalonStatus } from '../model/salon.model';
import { SalonsService } from './salons.service';

/** Suspending and reactivating, asked for first. Used by the list and the salon's page. */
@Injectable({ providedIn: 'root' })
export class SalonActions {
  private readonly salons = inject(SalonsService);
  private readonly feedback = inject(FeedbackService);
  private readonly translate = inject(TranslateService);
  private readonly name = localizedName();

  /** True when the salon changed. */
  async toggle(salon: Pick<SalonListItem, 'id' | 'nameAr' | 'nameEn' | 'status'>): Promise<boolean> {
    const suspending = salon.status === SalonStatus.Active;
    const key = suspending ? 'SALONS.SUSPEND' : 'SALONS.REACTIVATE';
    const t = (suffix: string) => this.translate.instant(`${key}_${suffix}`, { name: this.name(salon) });
    if (!(await this.feedback.confirm(t('TITLE'), t('BODY'), `${key}_OK`, 'COMMON.BACK', suspending))) return false;
    const status = suspending ? SalonStatus.Suspended : SalonStatus.Active;
    return !!(await firstValueFrom(this.salons.setStatus(salon.id, status)));
  }
}
