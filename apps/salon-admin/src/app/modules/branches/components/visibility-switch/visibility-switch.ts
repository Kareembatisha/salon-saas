import { ChangeDetectionStrategy, Component, input, linkedSignal, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ToggleSwitchModule } from 'primeng/toggleswitch';

/** «Shown in the app». A refused change snaps back once the branch is read again. */
@Component({
  selector: 'app-visibility-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, TranslatePipe, ToggleSwitchModule],
  template: `
    <p-toggleswitch [ariaLabel]="'BRANCHES.SHOWN_IN_APP' | translate" [ngModel]="shown()" [disabled]="disabled()" (onChange)="change($event.checked)" />
  `,
  styles: `
    :host {
      display: inline-flex;
    }
  `,
})
export class VisibilitySwitch {
  readonly branch = input.required<{ isVisible: boolean }>();
  readonly disabled = input(false);
  readonly toggled = output<void>();
  protected readonly shown = linkedSignal({ source: this.branch, computation: (branch) => branch.isVisible });

  protected change(checked: boolean): void {
    this.shown.set(checked);
    this.toggled.emit();
  }
}
