import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ACCENTS, AccentService } from '@shared/core/theme/accent.service';

/** Colour choice as a radio group, so arrows move between the colours. */
@Component({
  selector: 'app-accent-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  template: `
    <fieldset>
      <legend>{{ 'ACCENT.TITLE' | translate }}</legend>
      @for (id of accents; track id) {
        <label>
          <input
            type="radio"
            name="accent"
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
          {{ 'ACCENT.' + id.toUpperCase() | translate }}
        </label>
      }
    </fieldset>
  `,
  styleUrl: './accent-picker.scss',
})
export class AccentPicker {
  protected readonly service = inject(AccentService);
  protected readonly accents = ACCENTS;
}
