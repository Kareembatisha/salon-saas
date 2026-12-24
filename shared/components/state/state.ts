import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Empty or failed content: what happened, and (projected) what to do about it. */
@Component({
  selector: 'sp-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <i [class]="icon()" aria-hidden="true"></i>
    <p class="title">{{ heading() }}</p>
    @if (text()) {
      <p class="text">{{ text() }}</p>
    }
    <ng-content />
  `,
  styleUrl: './state.scss',
  host: { '[class.is-error]': "tone() === 'error'", '[attr.role]': "tone() === 'error' ? 'alert' : null" },
})
export class State {
  readonly heading = input.required<string>();
  readonly text = input('');
  readonly icon = input('pi pi-inbox');
  readonly tone = input<'empty' | 'error'>('empty');
}
