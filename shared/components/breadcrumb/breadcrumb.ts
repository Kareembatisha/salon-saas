import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

export interface Crumb {
  label: string;
  link?: string;
}

/** Where the page sits, with a button back to the page above it. Text arrives already translated. */
@Component({
  selector: 'sp-breadcrumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './breadcrumb.html',
  styleUrl: './breadcrumb.scss',
})
export class Breadcrumb {
  readonly crumbs = input.required<Crumb[]>();
  readonly label = input('');
  /** The nearest page above this one. */
  protected readonly parent = computed(() => [...this.crumbs()].reverse().find((crumb) => crumb.link));
}
