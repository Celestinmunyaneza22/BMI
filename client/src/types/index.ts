export type BmiCategory = 'Underweight' | 'Healthy' | 'Overweight' | 'Obese'

export interface PredictionPayload {
  weight: number
  height: number // Existing FastAPI expects metres, not centimetres.
  age: number
  calories: number
  exercise: number
  sleep: number
  stress: number
}

export interface PredictionResponse {
  bmi: number
  current_category: BmiCategory
  future_bmi: number
  risk_category: BmiCategory
  prediction_horizon: string
  disclaimer: string
}

export interface Assessment {
  id: string
  date: string
  bmi: number
  category: BmiCategory
  predicted?: number
  predictedCategory?: BmiCategory
  source: 'calculated' | 'ml'
}

export interface HealthResponse {
  status: string
  service: string
  model_loaded: boolean
}