import { HttpErrorResponse } from '@angular/common/http';
import { Directive, computed, inject, signal, untracked } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, Subscription, catchError, map, of, tap } from 'rxjs';
import { ApiResponse, PaginationMeta } from '@shared/model/api-response.model';
import { FeedbackService } from '../feedback/feedback.service';

export interface PageQuery {
  pageNumber: number;
  pageSize: number;
  search?: string;
}

export const PAGE_SIZE = 10;

/**
 * State of one paged list. A module service extends it and says how to fetch.
 * A newer load cancels the one in flight; a failed reload keeps the old rows.
 * Asking for something else drops them, so the screen shows it is loading.
 */
@Directive()
export abstract class ListService<T, Q extends PageQuery> {
  private readonly feedback = inject(FeedbackService);
  private readonly translate = inject(TranslateService);
  private request?: Subscription;

  private readonly _rows = signal<T[]>([]);
  private readonly _meta = signal<PaginationMeta | null>(null);
  private readonly _loading = signal(false);
  private readonly _hasError = signal(false);
  private readonly _busy = signal(false);
  private readonly _query = signal<Q>({ pageNumber: 1, pageSize: PAGE_SIZE } as Q);

  readonly rows = this._rows.asReadonly();
  readonly meta = this._meta.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly hasError = this._hasError.asReadonly();
  /** True while a create, edit or delete is running. */
  readonly busy = this._busy.asReadonly();
  readonly query = this._query.asReadonly();
  readonly total = computed(() => this._meta()?.totalCount ?? 0);
  /** A number the list endpoint sends beside the page, e.g. how many are active. */
  extra(key: string): number {
    return Number(this._meta()?.additionalData?.[key] ?? 0);
  }

  protected abstract fetch(query: Q): Observable<ApiResponse<T[]>>;

  load(): void {
    this.request?.unsubscribe();
    this._loading.set(true);
    this._hasError.set(false);
    this.request = this.fetch(this._query()).subscribe({
      next: ({ data, meta }) => {
        this._rows.set(data ?? []);
        this._meta.set(meta);
        this._loading.set(false);
      },
      error: () => {
        this._hasError.set(true);
        this._loading.set(false);
      },
    });
  }

  /** A changed search or filter starts again at page 1. */
  setFilters(filters: Partial<Q>): void {
    this.ask({ ...filters, pageNumber: 1 });
  }

  setPage(pageNumber: number): void {
    this.ask({ pageNumber } as Partial<Q>);
  }

  private ask(change: Partial<Q>): void {
    // Untracked: pages call this from effects, which must not rerun on the query.
    const before = untracked(this._query);
    const after = { ...before, ...change };
    // The old rows would pass for the new ones until the answer arrives.
    if (JSON.stringify(after) !== JSON.stringify(before)) this._rows.set([]);
    this._query.set(after);
    this.load();
  }

  /**
   * Runs a write, says so with our own words, and reloads. Null when it failed
   * (the interceptor has already shown why; `failed` lets a form show its own field).
   */
  protected mutate<R>(
    request: Observable<ApiResponse<R>>,
    successKey: string,
    removed = false,
    failed?: (error: HttpErrorResponse) => void,
  ): Observable<{ data: R | null } | null> {
    this._busy.set(true);
    return request.pipe(
      tap(() => {
        this._busy.set(false);
        this.feedback.success(this.translate.instant(successKey));
        // Deleting the last row of a later page would leave it empty.
        const { pageNumber } = this._query();
        if (removed && this._rows().length === 1 && pageNumber > 1) this.setPage(pageNumber - 1);
        else this.load();
      }),
      map(({ data }) => ({ data })),
      catchError((error: HttpErrorResponse) => {
        this._busy.set(false);
        failed?.(error);
        return of(null);
      }),
    );
  }
}
