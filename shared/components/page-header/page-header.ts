import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Breadcrumb, Crumb } from '../breadcrumb/breadcrumb';

export type { Crumb };

/** Trail and title at the top of a page. Text arrives already translated. */
@Component({
  selector: 'sp-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Breadcrumb],
  templateUrl: './page-header.html',
  styleUrl: './page-header.scss',
})
export class PageHeader {
  readonly heading = input.required<string>();
  readonly crumbs = input<Crumb[]>([]);
  readonly crumbsLabel = input('');
  readonly description = input('');
  /** A page at the top of its section has no trail to show. */
  protected readonly nested = computed(() => this.crumbs().some((crumb) => crumb.link));

  constructor() {
    // The browser tab says which page it holds.
    const title = inject(Title);
    effect(() => title.setTitle(this.heading()));
  }
}
