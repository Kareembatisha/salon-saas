import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The frame every form control sits in: a capsule label on the border, then the control,
 * then a hint or an error. All text arrives already translated.
 */
@Component({
  selector: 'sp-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './field.html',
  styleUrl: './field.scss',
  host: {
    '[class.is-invalid]': '!!error()',
    '[class.is-disabled]': 'disabled()',
    '[class.is-multiline]': 'multiline()',
  },
})
export class Field {
  readonly label = input.required<string>();
  /** Id of the projected control, so the label focuses it. */
  readonly controlId = input.required<string>();
  readonly hint = input('');
  readonly error = input('');
  readonly disabled = input(false);
  /** Lets the box grow with a textarea. */
  readonly multiline = input(false);
}
