import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from 'primeng/datepicker';

let nextId = 0;

/** A day in the filter row, reading «من تاريخ: 27/12/2026». Forms use sp-date-field. */
@Component({
  selector: 'sp-filter-date',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DatePickerModule],
  template: `
    <label [for]="id">{{ label() }}{{ value() ? ':' : '' }}</label>
    <p-datepicker
      class="sp-bare"
      appendTo="body"
      dateFormat="dd/mm/yy"
      iconDisplay="input"
      icon="pi pi-calendar"
      [inputId]="id"
      [firstDayOfWeek]="6"
      [showIcon]="true"
      [showClear]="true"
      [ngModel]="value()"
      (ngModelChange)="changed.emit($event)"
    />
  `,
  styleUrl: './filter-date.scss',
  // A chosen day needs room for itself and its ✕.
  host: { '[class.is-set]': '!!value()' },
})
export class FilterDate {
  readonly label = input.required<string>();
  readonly value = input<Date | null>(null);
  readonly changed = output<Date | null>();
  protected readonly id = `sp-filter-date-${nextId++}`;
}
