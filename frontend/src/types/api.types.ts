export interface ApiSuccessResponse<T> {
  success: true
  data: T
  message: string
}

export interface ApiErrorResponse {
  success: false
  error: string
  details: string[]
}

export interface Pagination {
  page: number
  limit: number
  total: number
}
