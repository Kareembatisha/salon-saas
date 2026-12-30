import { ChangeDetectionStrategy, Component, ElementRef, SecurityContext, effect, inject, input, output, viewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { TranslatePipe } from '@ngx-translate/core';

const COMMANDS = [
  { key: 'HEADING', label: 'H', command: 'formatBlock', value: 'h2' },
  { key: 'PARAGRAPH', label: '¶', command: 'formatBlock', value: 'p' },
  { key: 'BOLD', label: 'B', command: 'bold', value: '' },
  { key: 'ITALIC', label: 'I', command: 'italic', value: '' },
  { key: 'UNDERLINE', label: 'U', command: 'underline', value: '' },
  { key: 'BULLETS', label: '•', command: 'insertUnorderedList', value: '' },
  { key: 'NUMBERS', label: '1.', command: 'insertOrderedList', value: '' },
  { key: 'LINK', label: '🔗', command: 'createLink', value: '' },
] as const;

/** Simple formatted text, in and out as HTML. Pasting keeps the words only. */
@Component({
  selector: 'sp-rich-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  templateUrl: './rich-editor.html',
  styleUrl: './rich-editor.scss',
})
export class RichEditor {
  private readonly sanitizer = inject(DomSanitizer);

  readonly label = input.required<string>();
  readonly value = input<string | null>(null);
  readonly dir = input<'rtl' | 'ltr'>('rtl');
  readonly valueChange = output<string>();

  protected readonly commands = COMMANDS;
  private readonly area = viewChild.required<ElementRef<HTMLElement>>('area');

  constructor() {
    effect(() => {
      const element = this.area().nativeElement;
      const html = this.sanitizer.sanitize(SecurityContext.HTML, this.value() ?? '') ?? '';
      // Rewriting what was just typed would move the caret.
      if (element.innerHTML !== html && document.activeElement !== element) element.innerHTML = html;
    });
  }

  protected run(command: string, value: string): void {
    this.area().nativeElement.focus();
    if (command === 'createLink') {
      value = window.prompt('URL', 'https://')?.trim() ?? '';
      // Only addresses that open a page, an email or a call.
      if (!/^(https?:\/\/|mailto:|tel:)\S+$/i.test(value)) return;
    }
    document.execCommand(command, false, value);
    this.emit();
  }

  protected paste(event: ClipboardEvent): void {
    event.preventDefault();
    document.execCommand('insertText', false, event.clipboardData?.getData('text/plain') ?? '');
  }

  protected emit(): void {
    this.valueChange.emit(this.area().nativeElement.innerHTML);
  }
}
