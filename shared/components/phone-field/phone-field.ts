import { ChangeDetectionStrategy, Component, computed, forwardRef, input, signal } from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { isEgyptianMobile, toLocalMobile } from '@shared/utils/egypt-phone';
import { Field } from '../field/field';

let nextId = 0;

/** Egyptian mobile. The form value is `+201XXXXXXXXX`, or an empty string. */
@Component({
  selector: 'sp-phone-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Field],
  templateUrl: './phone-field.html',
  styleUrl: './phone-field.scss',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PhoneField), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => PhoneField), multi: true },
  ],
})
export class PhoneField implements ControlValueAccessor, Validator {
  readonly label = input.required<string>();
  /** Shown beside the value once the number is complete. */
  readonly validText = input.required<string>();
  readonly hint = input('');
  readonly error = input('');

  protected readonly id = `sp-phone-${nextId++}`;
  protected readonly local = signal('');
  protected readonly disabled = signal(false);
  protected readonly complete = computed(() => isEgyptianMobile(this.local()));

  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  protected onInput(field: HTMLInputElement): void {
    const caret = field.selectionStart ?? field.value.length;
    const next = toLocalMobile(field.value);
    if (next !== field.value) {
      const position = toLocalMobile(field.value.slice(0, caret)).length;
      field.value = next;
      field.setSelectionRange(position, position);
    }
    this.local.set(next);
    this.onChange(next ? `+20${next}` : '');
  }

  writeValue(value: string | null): void {
    this.local.set(toLocalMobile(value ?? ''));
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  validate(control: AbstractControl): ValidationErrors | null {
    const value = String(control.value ?? '');
    return !value || isEgyptianMobile(toLocalMobile(value)) ? null : { egyptPhone: true };
  }
}
