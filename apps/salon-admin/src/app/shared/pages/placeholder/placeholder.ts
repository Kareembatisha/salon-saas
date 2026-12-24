import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { PageHeader } from '@shared/components/page-header/page-header';
import { switchMap } from 'rxjs';
import { NAV_ITEMS } from '../../../layout/nav.config';

/** Stands in for a page that isn't built yet. `navId` and `path` come from the route's data. */
@Component({
  selector: 'app-placeholder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, TranslatePipe, PageHeader],
  templateUrl: './placeholder.html',
  styleUrl: './placeholder.scss',
})
export class Placeholder {
  private readonly translate = inject(TranslateService);

  readonly navId = input.required<string>();
  readonly path = input.required<string>();

  protected readonly entry = computed(() => NAV_ITEMS.find(({ item }) => item.id === this.navId()));
  private readonly tab = computed(() => this.entry()?.item.tabs?.find((t) => t.path === this.path()));
  private readonly keys = computed(() => {
    const entry = this.entry();
    const keys = [entry?.section.labelKey, entry?.item.labelKey ?? 'LAYOUT.PROFILE', this.tab()?.labelKey];
    return keys.filter((key): key is string => !!key);
  });
  private readonly labels = toSignal(
    toObservable(this.keys).pipe(switchMap((keys) => this.translate.stream(keys))),
    { initialValue: {} as Record<string, string> },
  );

  private readonly trail = computed(() => {
    const labels = this.labels();
    const keys = this.keys();
    const itemKey = this.entry()?.item.labelKey;
    return keys
      .map((key, index) => ({
        label: labels[key] ?? '',
        link: key === itemKey && index < keys.length - 1 ? `/${this.entry()!.item.path}` : undefined,
      }))
      .filter((crumb, index) => crumb.label !== labels[keys[index + 1]]);
  });
  protected readonly heading = computed(() => this.trail().at(-1)?.label ?? '');
  /** A trail of one would only repeat the title. */
  protected readonly crumbs = computed(() => (this.trail().length > 1 ? this.trail() : []));
}
