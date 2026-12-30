import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { SelectModule } from 'primeng/select';
import { SelectOption } from '../select-field/select-field';

/** One filter in the row, reading «الحالة: الكل». `undefined` means all. */
@Component({
  selector: 'sp-filter-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, SelectModule, TranslatePipe],
  template: `
    <p-select
      appendTo="body"
      optionLabel="label"
      optionValue="value"
      [ariaLabel]="label()"
      [options]="choices()"
      [filter]="options().length > 7"
      [ngModel]="value() ?? ALL"
      (ngModelChange)="changed.emit($event === ALL ? undefined : $event)"
    >
      <ng-template #selectedItem let-option>{{ label() }}: {{ option.label || ('COMMON.ALL' | translate) }}</ng-template>
      <ng-template #item let-option>{{ option.label || ('COMMON.ALL' | translate) }}</ng-template>
    </p-select>
  `,
  styleUrl: './filter-select.scss',
})
export class FilterSelect {
  protected readonly ALL = '__all__';
  readonly label = input.required<string>();
  readonly options = input.required<SelectOption[]>();
  readonly value = input<string | number | undefined>();
  readonly changed = output<string | number | undefined>();
  protected readonly choices = computed(() => [{ value: this.ALL, label: '' }, ...this.options()]);
}
