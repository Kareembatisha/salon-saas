/** Field errors of a 400 / 422. Some validators send several messages for one field. */
export type ApiErrors = Record<string, string | string[]>;

export interface PaginationMeta {
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  additionalData?: Record<string, unknown> | null;
}

/** The envelope every endpoint answers with. */
export interface ApiResponse<T> {
  status: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  meta: PaginationMeta | null;
  errors: ApiErrors | null;
}
