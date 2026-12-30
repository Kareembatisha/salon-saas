import { ChangeDetectionStrategy, Component, booleanAttribute, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DatePickerModule } from 'primeng/datepicker';
import { Field } from '../field/field';

let nextId = 0;

/** A day, or with timeOnly a time of day. */
@Component({
  selector: 'sp-date-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Field, FormsModule, DatePickerModule],
  template: `
    <sp-field [label]="label()" [controlId]="id" [disabled]="disabled()">
      <p-datepicker
        class="sp-bare"
        appendTo="body"
        dateFormat="dd/mm/yy"
        [firstDayOfWeek]="6"
        hourFormat="12"
        iconDisplay="input"
        [inputId]="id"
        [timeOnly]="timeOnly()"
        [icon]="timeOnly() ? 'pi pi-clock' : 'pi pi-calendar'"
        [showIcon]="true"
        [showClear]="true"
        [minDate]="min()"
        [maxDate]="max()"
        [disabled]="disabled()"
        [ngModel]="value()"
        (ngModelChange)="commit($event)"
        (onBlur)="onTouched()"
      />
    </sp-field>
  `,
  styles: ':host { display: block; }',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateField), multi: true }],
})
export class DateField implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly timeOnly = input(false, { transform: booleanAttribute });
  /** The earliest day the calendar lets through. */
  readonly min = input<Date | null>(null);
  /** The latest day the calendar lets through. */
  readonly max = input<Date | null>(null);

  protected readonly id = `sp-date-${nextId++}`;
  protected readonly value = signal<Date | null>(null);
  protected readonly disabled = signal(false);

  private onChange: (value: Date | null) => void = () => {};
  protected onTouched: () => void = () => {};

  protected commit(value: Date | null): void {
    this.value.set(value);
    this.onChange(value);
  }

  writeValue(value: Date | null): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: Date | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
}
