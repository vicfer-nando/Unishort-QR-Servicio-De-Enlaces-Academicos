/**
 * HTTP Service for UniShort QR API - Feature F01
 * Consumes POST /api/v1/links endpoint
 */

import axios, { type AxiosError, type AxiosInstance } from 'axios'
import type { CreateLinkRequest, LinkEnvelope, ErrorEnvelope, ApiResponse } from '../types/link'

/** Base URL for the backend API */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'
const API_PREFIX = '/api/v1'

/** Create configured Axios instance */
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: `${API_BASE_URL}${API_PREFIX}`,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  })

  // Request interceptor for logging
  client.interceptors.request.use(
    (config) => {
      console.debug('[API Request]', config.method?.toUpperCase(), config.url, config.data)
      return config
    },
    (error) => Promise.reject(error)
  )

  // Response interceptor for error handling
  client.interceptors.response.use(
    (response) => {
      console.debug('[API Response]', response.status, response.config.url, response.data)
      return response
    },
    (error: AxiosError) => {
      console.error('[API Error]', error.response?.status, error.config?.url, error.response?.data)
      return Promise.reject(error)
    }
  )

  return client
}

/** Singleton API client */
const apiClient = createApiClient()

/**
 * Creates a short link and QR code
 * POST /api/v1/links
 */
export const createLink = async (payload: CreateLinkRequest): Promise<ApiResponse> => {
  try {
    const response = await apiClient.post<LinkEnvelope>('/links', payload)
    return response.data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      // Return the error envelope from the backend
      return error.response.data as ErrorEnvelope
    }
    // Network or unexpected error
    return {
      success: false,
      message: 'Error de conexión con el servidor',
      data: null,
      errors: [{ code: 'network_error', message: 'No se pudo conectar con la API' }],
      meta: {
        request_id: '',
        api_version: '1.0.0',
        language: 'es',
      },
    }
  }
}

/**
 * Fetches the QR code image for a short code
 * GET /api/v1/links/{short_code}/qr
 */
export const getQrCode = async (shortCode: string): Promise<Blob> => {
  const response = await apiClient.get(`/links/${shortCode}/qr`, {
    responseType: 'blob',
  })
  return response.data
}

export default {
  createLink,
  getQrCode,
}