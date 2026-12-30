import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { BarberAvailability, BookableBarber } from '../../model/booking.model';

/** Step 3: who is free at the chosen time, with the best rated one a click away. */
@Component({
  selector: 'app-barber-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ButtonModule, StatusBadge],
  templateUrl: './barber-picker.html',
  styleUrl: './barber-picker.scss',
})
export class BarberPicker {
  readonly barbers = input.required<BookableBarber[]>();
  /** The chosen time, already written out. */
  readonly time = input.required<string>();
  readonly selected = input<number | null>(null);
  readonly picked = output<number>();

  protected readonly Status = BarberAvailability;
  protected readonly showOff = signal(false);
  protected readonly free = computed(() => this.barbers().filter((b) => b.status === BarberAvailability.Available));
  protected readonly off = computed(() => this.barbers().filter((b) => b.status === BarberAvailability.NotWorking));
  protected readonly shown = computed(() => (this.showOff() ? this.barbers() : this.barbers().filter((b) => b.status !== BarberAvailability.NotWorking)));
  protected readonly best = computed(() => [...this.free()].sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0))[0] ?? null);
}
