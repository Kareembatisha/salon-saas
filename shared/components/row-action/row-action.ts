import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';

/** An icon button on a table row; its words are its accessible name and tooltip. */
@Component({
  selector: 'button[spRowAction]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<i [class]="icon()" aria-hidden="true"></i><span>{{ label() }}</span>',
  host: {
    type: 'button',
    class: 'sp-icon-action',
    '[class.sp-icon-action--danger]': 'danger()',
    '[attr.title]': 'label()',
  },
})
export class RowAction {
  readonly icon = input.required<string>({ alias: 'spRowAction' });
  readonly label = input.required<string>();
  readonly danger = input(false, { transform: booleanAttribute });
}
