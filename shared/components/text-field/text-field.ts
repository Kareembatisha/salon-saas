import { ChangeDetectionStrategy, Component, ElementRef, forwardRef, input, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Field } from '../field/field';

let nextId = 0;

/** A line of text with a clear button once there is something to clear. */
@Component({
  selector: 'sp-text-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Field, TranslatePipe],
  templateUrl: './text-field.html',
  styleUrl: './text-field.scss',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TextField), multi: true }],
})
export class TextField implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly hint = input('');
  readonly error = input('');
  readonly icon = input('');

  protected readonly id = `sp-text-${nextId++}`;
  protected readonly value = signal('');
  protected readonly disabled = signal(false);
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');

  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  protected commit(value: string): void {
    this.value.set(value);
    this.onChange(value);
  }

  protected clear(): void {
    this.commit('');
    this.box().nativeElement.focus();
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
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
}
