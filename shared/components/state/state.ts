import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';

/** Empty or failed content: what happened, and (projected) what to do about it. */
@Component({
  selector: 'sp-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <i [class]="shownIcon()" aria-hidden="true"></i>
    <p class="title">{{ heading() }}</p>
    @if (text()) {
      <p class="text">{{ text() }}</p>
    }
    <ng-content />
  `,
  styleUrl: './state.scss',
  host: { '[class.sp-card]': 'card()', '[class.is-error]': "tone() === 'error'", '[attr.role]': "tone() === 'error' ? 'alert' : null" },
})
export class State {
  readonly heading = input.required<string>();
  readonly text = input('');
  /** Empty content only: a failure always shows the warning. */
  readonly icon = input('pi pi-inbox');
  readonly tone = input<'empty' | 'error'>('empty');
  /** On a white card, when nothing around it already is one. */
  readonly card = input(false, { transform: booleanAttribute });
  protected readonly shownIcon = computed(() => (this.tone() === 'error' ? 'pi pi-exclamation-triangle' : this.icon()));
}
