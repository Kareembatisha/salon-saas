import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, input, output, signal, viewChildren } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { digitsOf } from '../../utils/digits';

export const CODE_LENGTH = 6;

/**
 * One box per digit. Typing moves on, Backspace goes back, and a whole code (paste,
 * autofill from the message) is spread over the boxes. The row reads left to right.
 */
@Component({
  selector: 'app-code-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  templateUrl: './code-input.html',
  styleUrl: './code-input.scss',
})
export class CodeInput {
  readonly invalid = input(false);
  /** The digits typed so far, after every change. */
  readonly changed = output<string>();

  protected readonly digits = signal<string[]>(Array(CODE_LENGTH).fill(''));
  private readonly boxes = viewChildren<ElementRef<HTMLInputElement>>('box');

  constructor() {
    afterNextRender(() => this.focus(0));
  }

  protected onInput(index: number, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    const { inputType, data } = event as InputEvent;
    const typed = inputType === 'insertText' ? digitsOf(data ?? '') : '';
    // One character typed over a filled box leaves two in it: the typed one wins.
    if (typed.length === 1) return this.fill(index, typed);
    const digits = digitsOf(value);
    if (digits.length > 1) return this.fill(index, digits);
    // A letter: the box keeps what it had.
    if (value && !digits) return this.render();
    if (digits) return this.fill(index, digits);
    this.set(index, '');
  }

  protected onKeydown(index: number, event: KeyboardEvent): void {
    const to = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: CODE_LENGTH - 1 }[event.key];
    if (to !== undefined) {
      event.preventDefault();
      this.focus(to);
    } else if (event.key === 'Backspace' && !this.digits()[index] && index > 0) {
      event.preventDefault();
      this.set(index - 1, '');
      this.focus(index - 1);
    }
  }

  protected onPaste(index: number, event: ClipboardEvent): void {
    const pasted = digitsOf(event.clipboardData?.getData('text') ?? '');
    if (!pasted) return;
    event.preventDefault();
    this.fill(index, pasted);
  }

  protected select(event: Event): void {
    (event.target as HTMLInputElement).select();
  }

  /** A whole code always starts at the first box; it is announced once. */
  private fill(start: number, digits: string): void {
    const first = digits.length >= CODE_LENGTH ? 0 : start;
    const chars = digits.slice(0, CODE_LENGTH - first);
    this.digits.update((all) => all.map((digit, i) => chars[i - first] ?? digit));
    this.render();
    this.focus(first + chars.length);
    this.changed.emit(this.digits().join(''));
  }

  private set(index: number, digit: string): void {
    this.digits.update((all) => all.map((old, i) => (i === index ? digit : old)));
    this.render();
    this.changed.emit(this.digits().join(''));
  }

  /** Writes the boxes directly: a refused character leaves the signal as it was. */
  private render(): void {
    this.boxes().forEach((box, i) => (box.nativeElement.value = this.digits()[i]));
  }

  private focus(index: number): void {
    const box = this.boxes()[Math.max(0, Math.min(CODE_LENGTH - 1, index))]?.nativeElement;
    box?.focus();
    box?.select();
  }
}
