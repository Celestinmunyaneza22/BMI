import axios from 'axios'
import type { HealthResponse, PredictionPayload, PredictionResponse } from '../types'

export const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

export const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
})

export async function getApiHealth() {
  const response = await api.get<HealthResponse>('/health')
  return response.data
}

export async function requestPrediction(payload: PredictionPayload) {
  const response = await api.post<PredictionResponse>('/predict', payload)
  return response.data
}

export function getApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail
    if (typeof detail === 'string') return detail
    if (error.code === 'ECONNABORTED') return 'The API request timed out. Please try again.'
    if (!error.response) return `Cannot reach the backend at ${API_URL}. Make sure FastAPI is running.`
    return `API request failed (${error.response.status}).`
  }
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
}