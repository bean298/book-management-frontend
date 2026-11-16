export interface AppBasePagingRes<T> {
  items: T[];
  total: number | null;
  is_full: boolean | null;
  page: number | null;
  page_size: number | null;
}

export interface AppBaseResponse<T> {
  data: T;
  success: boolean;
  message: string | null;
  status_code: number;
  error_code: number | null;
  timestamp: string;
  total: number | null;
}

export interface AppErrorBody {
  detail: string;
  error_code?: string | null;
}
