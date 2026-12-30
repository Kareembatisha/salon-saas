import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoadError } from '../load-error/load-error';
import { State } from '../state/state';

/** Why a page about one record has nothing to show: it does not exist, or it could not be read. */
export type PageFailure = 'missing' | 'error';

/**
 * A details page before it has its record: the projected skeleton while loading,
 * or what went wrong and the way out.
 */
@Component({
  selector: 'sp-page-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LoadError, State],
  template: `
    @if (failed() === 'error') {
      <sp-load-error (retry)="retry.emit()">
        @if (backOnError()) {
          <a class="sp-action back" [routerLink]="backLink()">{{ backLabel() }}</a>
        }
      </sp-load-error>
    } @else if (failed() === 'missing') {
      <sp-state tone="error" [heading]="missingTitle()" [text]="missingText()">
        <a class="sp-action back" [routerLink]="backLink()">{{ backLabel() }}</a>
      </sp-state>
    } @else {
      <ng-content />
    }
  `,
  styles: `
    @use 'variables' as v;

    :host {
      display: contents;
    }

    .back {
      flex: none;
      padding-inline: v.$space-4;
    }
  `,
})
export class PageState {
  readonly failed = input.required<PageFailure | null>();
  readonly missingTitle = input.required<string>();
  readonly missingText = input('');
  readonly backLink = input.required<string>();
  readonly backLabel = input.required<string>();
  readonly backOnError = input(false);
  readonly retry = output<void>();
}
