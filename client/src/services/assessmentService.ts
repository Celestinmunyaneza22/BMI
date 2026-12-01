import type { Assessment } from '../types'

const STORAGE_KEY = 'wellnest-assessments-v1'

export function loadAssessments(): Assessment[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed as Assessment[] : []
  } catch {
    return []
  }
}

export function saveAssessments(items: Assessment[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 100)))
}

export function clearAssessments() {
  localStorage.removeItem(STORAGE_KEY)
}