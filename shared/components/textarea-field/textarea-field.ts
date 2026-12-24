import { ChangeDetectionStrategy, Component, forwardRef, input, numberAttribute, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Field } from '../field/field';

let nextId = 0;

/** Longer text, with a character counter. */
@Component({
  selector: 'sp-textarea-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Field],
  template: `
    <sp-field [label]="label()" [controlId]="id" [disabled]="disabled()" [multiline]="true">
      <textarea
        #box
        class="sp-control"
        rows="3"
        [id]="id"
        [maxLength]="maxLength()"
        [value]="value()"
        [disabled]="disabled()"
        (input)="commit(box.value)"
        (blur)="onTouched()"
      ></textarea>
    </sp-field>
    <p class="count" dir="ltr">{{ value().length }}/{{ maxLength() }}</p>
  `,
  styleUrl: './textarea-field.scss',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TextareaField), multi: true }],
})
export class TextareaField implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly maxLength = input(200, { transform: numberAttribute });

  protected readonly id = `sp-textarea-${nextId++}`;
  protected readonly value = signal('');
  protected readonly disabled = signal(false);

  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  protected commit(value: string): void {
    this.value.set(value);
    this.onChange(value);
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
