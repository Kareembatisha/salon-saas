import { ChangeDetectionStrategy, Component, DestroyRef, booleanAttribute, inject, input, linkedSignal, numberAttribute, output, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

const DEBOUNCE_MS = 300;

/**
 * Search box, and a «فلترة» button that opens a row of filters under it.
 * Project the filters; «مسح الكل» shows once any is set.
 */
@Component({
  selector: 'sp-list-toolbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  templateUrl: './list-toolbar.html',
  styleUrl: './list-toolbar.scss',
})
export class ListToolbar {
  readonly searchLabel = input('');
  readonly search = input<string | undefined>('');
  readonly hasFilters = input(false, { transform: booleanAttribute });
  readonly activeCount = input(0, { transform: numberAttribute });
  readonly searched = output<string>();
  readonly cleared = output<void>();

  protected readonly text = linkedSignal(() => this.search() ?? '');
  protected readonly open = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected type(value: string): void {
    this.text.set(value);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.searched.emit(value.trim()), DEBOUNCE_MS);
  }
}
