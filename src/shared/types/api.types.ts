// Standard API response wrapper (matches your backend)
export interface ApiResponse<T = any> {
  succeeded: boolean;
  message: string | null;
  data: T;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export type ApiError = {
  message?: string;
  statusCode?: number;
  errors?: Record<string, string[]>;
};
