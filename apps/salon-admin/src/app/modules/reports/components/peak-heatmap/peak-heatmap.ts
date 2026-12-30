import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PeakHours } from '../../model/report.model';

/** Bookings by day and hour: the darker the cell, the busier. */
@Component({
  selector: 'app-peak-heatmap',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  templateUrl: './peak-heatmap.html',
  styleUrl: './peak-heatmap.scss',
})
export class PeakHeatmap {
  readonly data = input.required<PeakHours>();

  protected strength(count: number): number {
    return count ? Math.round(12 + (count / this.data().maxCount) * 88) : 0;
  }
}
