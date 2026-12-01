"""FastAPI service for the Wellnest BMI demonstration application.

IMPORTANT: The bundled Random Forest was trained on synthetic demonstration data.
Its output is not clinically validated and must not be used for diagnosis or treatment.
"""
from pathlib import Path
import os
from typing import Literal

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "model.pkl"

if not MODEL_PATH.exists():
    raise RuntimeError(f"Machine-learning model not found at {MODEL_PATH}")

model = joblib.load(MODEL_PATH)

app = FastAPI(
    title="Wellnest BMI Prediction API",
    description="BMI calculation and experimental lifestyle-based ML estimate.",
    version="1.0.0",
)

origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


class UserData(BaseModel):
    weight: float = Field(gt=20, le=350, description="Weight in kilograms")
    height: float = Field(gt=0.8, le=2.5, description="Height in metres")
    age: int = Field(ge=16, le=100)
    calories: float = Field(ge=500, le=7000, description="Estimated daily calories")
    exercise: float = Field(ge=0, le=40, description="Weekly exercise hours")
    sleep: float = Field(ge=1, le=18, description="Daily sleep hours")
    stress: float = Field(ge=1, le=10, description="Self-reported stress on a 1–10 scale")


def bmi_category(value: float) -> str:
    if value < 18.5:
        return "Underweight"
    if value < 25:
        return "Healthy"
    if value < 30:
        return "Overweight"
    return "Obese"


@app.get("/")
def root():
    return {"name": "Wellnest BMI Prediction API", "docs": "/docs", "health": "/health"}


@app.get("/health")
def health():
    return {"status": "ok", "service": "wellnest-bmi-api", "model_loaded": model is not None}


@app.post("/predict")
def predict(data: UserData):
    current_bmi = data.weight / (data.height ** 2)
    features = pd.DataFrame([[
        data.weight,
        data.height,
        data.age,
        data.calories,
        data.exercise,
        data.sleep,
        data.stress,
    ]], columns=["weight", "height", "age", "calories", "exercise", "sleep", "stress"])

    try:
        estimate = float(model.predict(features)[0])
    except Exception as exc:  # surface a safe API error; details remain in server logs
        raise HTTPException(status_code=500, detail="The prediction model could not process this request.") from exc

    # BMI cannot be negative; this guard only protects the API from malformed model output.
    estimate = max(0.0, estimate)
    return {
        "bmi": round(current_bmi, 2),
        "current_category": bmi_category(current_bmi),
        "future_bmi": round(estimate, 2),
        "risk_category": bmi_category(estimate),
        "prediction_horizon": "Experimental estimate; the original project labels this as 1 year",
        "disclaimer": (
            "This is an experimental estimate from a Random Forest trained on synthetic demonstration data. "
            "It is not a clinically validated forecast, diagnosis, or medical recommendation."
        ),
    }
