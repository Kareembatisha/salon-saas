import { ChangeDetectionStrategy, Component, DestroyRef, booleanAttribute, forwardRef, inject, input, numberAttribute, signal, output} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

/** One picture: preview, replace, remove. The form value is the File; uploading is the caller's job. */
@Component({
  selector: 'sp-image-upload',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  templateUrl: './image-upload.html',
  styleUrl: './image-upload.scss',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ImageUpload), multi: true }],
})
export class ImageUpload implements ControlValueAccessor {
  readonly label = input.required<string>();
  /** A round picture with a button beside it, for people rather than banners. */
  readonly avatar = input(false, { transform: booleanAttribute });
  /** Shown in the circle while there is no picture. */
  readonly fallback = input('');
  /** An extra line about the best picture, under the rules. */
  readonly hint = input('');
  readonly maxMb = input(2, { transform: numberAttribute });
  /** The picture already saved, shown until another is picked or it is removed. */
  readonly currentUrl = input('');
  /** The user removed the saved picture. */
  readonly cleared = output<void>();

  protected readonly preview = signal('');
  protected readonly tooBig = signal(false);
  protected readonly disabled = signal(false);

  private onChange: (value: File | null) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    inject(DestroyRef).onDestroy(() => this.show(null));
  }

  protected pick(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = ''; // so choosing the same file again still fires
    if (!file) return;
    this.tooBig.set(file.size > this.maxMb() * 1024 * 1024);
    if (this.tooBig()) return;
    this.show(file);
    this.onChange(file);
    this.onTouched();
  }

  protected remove(): void {
    if (!this.preview()) this.cleared.emit();
    this.show(null);
    this.onChange(null);
  }

  private show(file: File | null): void {
    if (this.preview()) URL.revokeObjectURL(this.preview());
    this.preview.set(file ? URL.createObjectURL(file) : '');
  }

  writeValue(value: File | null): void {
    this.show(value);
  }

  registerOnChange(fn: (value: File | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
}
