import { ChangeDetectionStrategy, Component, booleanAttribute, input, output, viewChild } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { ToggleSwitchModule } from 'primeng/toggleswitch';

/**
 * A row's or card's on/off switch with its word beside it. It moves as soon as it
 * is pressed; call `reset()` when the change is then not made.
 */
@Component({
  selector: 'sp-status-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, ToggleSwitchModule],
  template: `
    <p-toggleswitch [ariaLabel]="label()" [ngModel]="on()" [disabled]="disabled()" (onChange)="flipped.emit()" />
    <span>{{ text() }}</span>
  `,
  host: { class: 'sp-switch-row', '[attr.title]': 'hint() || null' },
})
export class StatusSwitch {
  readonly on = input.required<boolean>();
  /** The word beside the switch, already translated. */
  readonly text = input.required<string>();
  /** What the switch is for, already translated. */
  readonly label = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Why it cannot be pressed, as a tooltip. */
  readonly hint = input('');
  readonly flipped = output<void>();

  private readonly model = viewChild.required(NgModel);

  reset(): void {
    this.model().control.setValue(this.on());
  }
}
