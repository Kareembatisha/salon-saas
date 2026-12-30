import { ChangeDetectionStrategy, Component, booleanAttribute, computed, contentChildren, effect, input, linkedSignal, numberAttribute, output, signal, untracked } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { SkeletonModule } from 'primeng/skeleton';
import { PaginationMeta } from '@shared/model/api-response.model';
import { NoResults } from '../no-results/no-results';
import { LoadError } from '../load-error/load-error';
import { State } from '../state/state';
import { TableCell } from './cell.directive';
import { fromControl } from '@shared/utils/from-control';

export interface Column {
  key: string;
  /** Already translated; empty for the actions column. */
  label: string;
  /**
   * How the column sits on a phone card: `title` heads it, `badge` sits beside the
   * title, `actions` closes it. `plain` is a line without its label and `meta` shares a
   * line with the next `meta`. Others become «label: value» lines.
   */
  role?: 'title' | 'badge' | 'actions' | 'plain' | 'meta';
  /** An icon class: the cell leads with it in a tile. */
  icon?: string;
}

/**
 * A table on wide screens and cards on phones, with its loading, empty and
 * error states and the page numbers.
 */
@Component({
  selector: 'sp-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, TranslatePipe, PaginatorModule, SkeletonModule, LoadError, State, NoResults],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss',
})
export class DataTable<T extends { id: number | string }> {
  /** What the rows are, already translated; follows the count under the table. */
  readonly noun = input('');
  readonly columns = input.required<Column[]>();
  readonly rows = input.required<readonly T[]>();
  readonly loading = input(false, { transform: booleanAttribute });
  readonly error = input(false, { transform: booleanAttribute });
  readonly emptyHeading = input.required<string>();
  readonly emptyText = input('');
  readonly meta = input<PaginationMeta | null>(null);
  readonly pageSize = input(10, { transform: numberAttribute });
  /** A heading above each run of rows that share it, e.g. their day. */
  readonly group = input<(row: T) => string>();
  /** Rows can be opened: they take focus and emit `opened`. */
  readonly clickable = input(false, { transform: booleanAttribute });
  /** A search or filter is on, so no rows means no match rather than no data. */
  readonly filtered = input(false, { transform: booleanAttribute });
  /** Rows that are switched off read muted. */
  readonly dimmed = input<(row: T) => boolean>(() => false);
  readonly cleared = output<void>();
  readonly retry = output<void>();
  readonly pageChange = output<number>();
  readonly opened = output<T>();

  /** Rows get a box each; the chosen ids feed the actions given with `bulk`. */
  readonly selectable = input(false, { transform: booleanAttribute });
  readonly canSelect = input<(row: T) => boolean>(() => true);
  readonly selected = signal<number[]>([]);
  protected readonly choosable = computed(() => this.rows().filter((row) => this.canSelect()(row)).map((row) => Number(row.id)));
  protected readonly allSelected = computed(() => !!this.choosable().length && this.selected().length === this.choosable().length);

  /** Where the page's rows sit among all of them. */
  protected readonly range = computed(() => {
    const page = this.meta();
    if (!page) return null;
    const from = (page.currentPage - 1) * this.pageSize() + 1;
    return { from, to: from + this.rows().length - 1, total: page.totalCount };
  });

  private readonly cells = contentChildren(TableCell);
  private readonly templates = computed(() => new Map(this.cells().map((cell) => [cell.spCell(), cell.template])));
  /** As many rows as were last shown, so changing page or tab does not jump. */
  private readonly height = linkedSignal<number, number>({
    source: () => this.rows().length,
    computation: (count, previous) => count || previous?.value || 5,
  });
  protected readonly skeletons = computed(() => Array.from({ length: this.height() }, (_, index) => index));

  constructor() {
    // A new page, search or save: what was chosen may no longer be on screen.
    effect(() => {
      // Read while there are rows, or there is nothing to remember once they go.
      this.height();
      this.rows();
      untracked(() => this.selected.set([]));
    });
  }

  protected select(id: number | string, on: boolean): void {
    this.selected.update((ids) => (on ? [...ids, Number(id)] : ids.filter((item) => item !== Number(id))));
  }

  protected selectAll(on: boolean): void {
    this.selected.set(on ? this.choosable() : []);
  }

  protected template(key: string) {
    return this.templates().get(key) ?? null;
  }

  protected value(row: T, key: string): unknown {
    return (row as Record<string, unknown>)[key] ?? '—';
  }

  protected open(row: T, event: Event): void {
    // A click on a switch or a link inside the row is not a click on the row.
    if (this.clickable() && !fromControl(event)) this.opened.emit(row);
  }

  protected turn(state: PaginatorState): void {
    this.pageChange.emit((state.page ?? 0) + 1);
  }
}
