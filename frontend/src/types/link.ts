/**
 * TypeScript types for the UniShort QR API (APE 6 - Feature F01)
 * Corresponds to the Pydantic schemas in backend/app/api/schemas.py
 */

/** Request payload for POST /api/v1/links */
export interface CreateLinkRequest {
  /** URL de destino (obligatoria) */
  url: string
  /** Fecha opcional de caducidad en formato ISO 8601 */
  expires_at?: string
}

/** Individual error item in the envelope */
export interface ErrorItem {
  code: string
  message: string
  field?: string | null
}

/** Metadata included in every response */
export interface ResponseMeta {
  request_id: string
  api_version: string
  language: string
}

/** Public representation of a short link */
export interface LinkData {
  short_code: string
  short_url: string
  original_url: string
  qr_url: string
  created_at?: string | null
  expires_at?: string | null
  is_active: boolean
  click_count: number
  status: string
}

/** Successful response envelope for link operations */
export interface LinkEnvelope {
  success: boolean
  message: string
  data: LinkData | null
  errors: ErrorItem[]
  meta: ResponseMeta
}

/** Error response envelope */
export interface ErrorEnvelope {
  success: false
  message: string
  data: null
  errors: ErrorItem[]
  meta: ResponseMeta
}

/** Union type for API responses */
export type ApiResponse = LinkEnvelope | ErrorEnvelope

/** Type guard to check if response is successful */
export function isSuccessResponse(response: ApiResponse): response is LinkEnvelope {
  return response.success === true && response.data !== null
}

/** Type guard to check if response is an error */
export function isErrorResponse(response: ApiResponse): response is ErrorEnvelope {
  return response.success === false
}