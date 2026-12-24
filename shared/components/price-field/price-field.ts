import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { parsePrice, toPriceText } from '@shared/utils/price';
import { Field } from '../field/field';

let nextId = 0;

/** A money amount with step buttons. The form value is a number, or null when empty. */
@Component({
  selector: 'sp-price-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Field],
  templateUrl: './price-field.html',
  styleUrl: './price-field.scss',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PriceField), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => PriceField), multi: true },
  ],
})
export class PriceField implements ControlValueAccessor, Validator {
  readonly label = input.required<string>();
  readonly currency = input.required<string>();
  readonly decreaseLabel = input.required<string>();
  readonly increaseLabel = input.required<string>();
  readonly hint = input('');
  readonly error = input('');
  readonly step = input(10, { transform: numberAttribute });
  readonly max = input(100_000, { transform: numberAttribute });

  protected readonly id = `sp-price-${nextId++}`;
  protected readonly text = signal('');
  protected readonly disabled = signal(false);
  private readonly value = computed(() => parsePrice(this.text()));
  protected readonly atMin = computed(() => (this.value() ?? 0) <= 0);
  protected readonly atMax = computed(() => (this.value() ?? 0) >= this.max());

  private onChange: (value: number | null) => void = () => {};
  protected onTouched: () => void = () => {};

  protected onInput(field: HTMLInputElement): void {
    const next = toPriceText(field.value);
    if (next !== field.value) field.value = next;
    this.commit(next);
  }

  protected nudge(direction: 1 | -1): void {
    const raw = (this.value() ?? 0) + direction * this.step();
    const clamped = Math.min(this.max(), Math.max(0, raw));
    this.commit(String(Math.round(clamped * 100) / 100));
    this.onTouched();
  }

  private commit(text: string): void {
    this.text.set(text);
    this.onChange(parsePrice(text));
  }

  writeValue(value: number | null): void {
    this.text.set(value == null ? '' : String(value));
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  validate(control: AbstractControl): ValidationErrors | null {
    const value = control.value as number | null;
    return value != null && value > this.max() ? { max: { max: this.max(), actual: value } } : null;
  }
}
