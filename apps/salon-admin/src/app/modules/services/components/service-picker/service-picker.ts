import { ChangeDetectionStrategy, Component, booleanAttribute, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { localizedName } from '@shared/core/i18n/localized-name';
import { ServiceListItem } from '../../model/service.model';
import { ServicesService } from '../../service/services.service';

/** Picks the active, priced services of one branch, and says what they cost apart. */
@Component({
  selector: 'app-service-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  templateUrl: './service-picker.html',
})
export class ServicePicker {
  private readonly services = inject(ServicesService);

  readonly branchId = input.required<number>();
  readonly hint = input('');
  readonly error = input('');
  /** Keeps a chosen service on the list after it was stopped, so it can be seen and unticked. */
  readonly showStopped = input(false, { transform: booleanAttribute });
  readonly selected = model<number[]>([]);

  protected readonly name = localizedName();
  private readonly priced = signal<ServiceListItem[]>([]);
  protected readonly options = computed(() =>
    this.priced().filter((row) => row.pricing.isActive || (this.showStopped() && this.selected().includes(row.id))),
  );
  /** What is chosen and on the list. */
  readonly available = computed(() => this.selected().filter((id) => this.options().some((option) => option.id === id)));
  /** Chosen, but stopped in this branch. */
  readonly stopped = computed(() => this.options().filter((row) => !row.pricing.isActive));
  /** The sum of the chosen services' own prices. */
  readonly total = computed(() =>
    this.options()
      .filter((option) => this.selected().includes(option.id))
      .reduce((sum, option) => sum + (option.pricing.price ?? 0), 0),
  );

  constructor() {
    effect(() => {
      const id = this.branchId();
      untracked(() => {
        if (!id) return;
        this.services.pricedIn(id).subscribe((rows) => this.priced.set(rows));
      });
    });
  }

  protected toggle(id: number, checked: boolean): void {
    this.selected.update((ids) => (checked ? [...ids, id] : ids.filter((item) => item !== id)));
  }
}
