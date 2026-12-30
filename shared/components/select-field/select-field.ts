import { ChangeDetectionStrategy, Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { Field } from '../field/field';

export interface SelectOption {
  value: string | number;
  label: string;
}

let nextId = 0;

/** Pick one from a list; long lists get a search box, and the choice can be cleared. */
@Component({
  selector: 'sp-select-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Field, FormsModule, SelectModule],
  template: `
    <sp-field [label]="label()" [controlId]="id" [disabled]="disabled()" [error]="error()">
      <p-select
        class="sp-bare"
        optionLabel="label"
        optionValue="value"
        appendTo="body"
        [inputId]="id"
        [ariaLabel]="label()"
        [options]="options()"
        [filter]="options().length > 5"
        [showClear]="clearable()"
        [disabled]="disabled()"
        [ngModel]="value()"
        (ngModelChange)="commit($event)"
        (onBlur)="onTouched()"
      />
    </sp-field>
  `,
  styles: ':host { display: block; }',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SelectField), multi: true }],
})
export class SelectField implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly options = input.required<SelectOption[]>();
  readonly error = input('');
  readonly clearable = input(true);

  protected readonly id = `sp-select-${nextId++}`;
  protected readonly value = signal<string | number | null>(null);
  protected readonly disabled = signal(false);

  private onChange: (value: string | number | null) => void = () => {};
  protected onTouched: () => void = () => {};

  protected commit(value: string | number | null): void {
    this.value.set(value);
    this.onChange(value);
  }

  writeValue(value: string | number | null): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: string | number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
}
