import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { ItemName } from '../../../bookings/model/booking.model';
import { BarberState, BoardNext, BoardRow, BoardSession } from '../../utils/now-board';

const TONES: Record<BarberState, 'success' | 'neutral'> = { session: 'success', free: 'neutral', off: 'neutral' };

/** The card stays short; the rest are on the bookings page. */
const MAX_ROWS = 4;

/** What every barber is doing now: the running session and the next hour's bookings. */
@Component({
  selector: 'app-now-board',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe, ButtonModule, StatusBadge],
  templateUrl: './now-board.html',
  styleUrl: './now-board.scss',
})
export class NowBoard {
  readonly rows = input.required<BoardRow[]>();
  readonly off = input.required<string[]>();
  readonly canView = input(false);
  readonly canManage = input(false);
  readonly moneyHidden = input(false);
  readonly start = output<BoardNext>();
  readonly finish = output<BoardSession>();

  protected readonly shown = computed(() => this.rows().slice(0, MAX_ROWS));
  protected readonly hidden = computed(() => this.rows().length > MAX_ROWS);
  protected readonly when = dateLabels();
  private readonly name = localizedName();
  protected readonly tones = TONES;

  protected items(items: ItemName[]): string {
    return items.map((item) => this.name(item)).join(' + ');
  }
}
