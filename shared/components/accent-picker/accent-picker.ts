import { ChangeDetectionStrategy, Component, booleanAttribute, inject, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ACCENTS, AccentService } from '@shared/core/theme/accent.service';

let nextId = 0;

/** Colour choice as a radio group, so arrows move between the colours. */
@Component({
  selector: 'app-accent-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  template: `
    <fieldset [class.is-compact]="compact()">
      <legend>{{ 'ACCENT.TITLE' | translate }}</legend>
      @for (id of accents; track id) {
        <label [title]="compact() ? ('ACCENT.' + id.toUpperCase() | translate) : ''">
          <input
            type="radio"
            [name]="group"
            class="sp-sr-only"
            [value]="id"
            [checked]="service.accent() === id"
            (change)="service.use(id)"
          />
          <span class="swatch" [attr.data-accent]="id" aria-hidden="true">
            @if (service.accent() === id) {
              <i class="pi pi-check"></i>
            }
          </span>
          <span [class.sp-sr-only]="compact()">{{ 'ACCENT.' + id.toUpperCase() | translate }}</span>
        </label>
      }
    </fieldset>
  `,
  styleUrl: './accent-picker.scss',
})
export class AccentPicker {
  /** Dots only, for a popover or a menu; the names stay for screen readers. */
  readonly compact = input(false, { transform: booleanAttribute });
  /** Radios sharing a name act as one group, so each picker on screen needs its own. */
  protected readonly group = `accent-${nextId++}`;
  protected readonly service = inject(AccentService);
  protected readonly accents = ACCENTS;
}
