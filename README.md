# Wellnest — BMI & Health Insights

A full-stack BMI education and prediction demo based on the uploaded project. It uses React + TypeScript + Vite for the frontend and FastAPI + a bundled Scikit-learn Random Forest model for the API.

## What is included

- Responsive dashboard with overview, BMI assessment, insights, nutrition and activity sections.
- BMI calculator using weight (kg) and height (cm).
- Optional lifestyle inputs and a FastAPI endpoint for the bundled Random Forest estimate.
- Input validation, API health status, CORS configuration and user-friendly error handling.
- Recent assessments stored in the browser's `localStorage` (no account or database required).
- Deployment configuration for a static frontend and Python API.

## Important machine-learning limitation

The original `train_model.py` creates a **synthetic random dataset** and uses a simplified formula to generate its target values. The bundled `server/model.pkl` is retained from the supplied project. It is not a model trained or validated on representative clinical data. Therefore the AI output is a software demonstration only, not a clinically reliable one-year prediction, diagnosis, or treatment recommendation. Do not use it for health decisions. A real-world health product would require ethically sourced, representative data, clinical validation, bias assessment, privacy/security review and qualified clinical oversight.

The dashboard uses adult BMI reference categories as a general screening guide. BMI is not a diagnosis and has limitations, especially for children/teens, pregnancy, athletes and some older adults.

## Requirements

- Node.js 20.19+ or 22.12+ and npm
- Python 3.11
- Git (for deployment)

## Run locally

Open two terminals from the project root.

### 1. Start the FastAPI backend

```bash
cd server
python -m venv .venv
```

Windows PowerShell:
```powershell
.venv\Scripts\Activate.ps1
```

Windows CMD:
```cmd
.venv\Scripts\activate.bat
```

macOS/Linux:
```bash
source .venv/bin/activate
```

Install and start:
```bash
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Check the API:
- Health: http://127.0.0.1:8000/health
- Interactive API docs: http://127.0.0.1:8000/docs

### 2. Start the React frontend

In a second terminal:
```bash
cd client
npm install
```

Copy `.env.example` to `.env` (optional; the default is already the local API URL), then run:
```bash
npm run dev
```

Open the URL printed by Vite, usually http://localhost:5173.

### 3. Build the frontend for production

```bash
cd client
npm run build
npm run preview
```

The production files are created in `client/dist`.

## API contract

`POST /predict` accepts JSON:

```json
{
  "weight": 70,
  "height": 1.7,
  "age": 25,
  "calories": 2200,
  "exercise": 3,
  "sleep": 7,
  "stress": 4
}
```

Weight is kilograms, height is metres, exercise is hours per week, sleep is hours per day and stress is a self-reported 1–10 scale. The frontend converts entered height in centimetres to metres before sending it.

## Free deployment

Recommended split deployment:

1. Push this project to a GitHub repository.
2. Deploy the API on Render as a Python Web Service. Use `server` as the Root Directory, `pip install -r requirements.txt` as Build Command and `uvicorn main:app --host 0.0.0.0 --port $PORT` as Start Command. Add `CORS_ORIGINS` with your deployed frontend origin, e.g. `https://your-app.vercel.app`.
3. Deploy `client` on Vercel as a Vite project (or use Netlify). Set the Root Directory to `client`, Build Command to `npm run build`, Output Directory to `dist`. Add environment variable `VITE_API_URL` with your Render API URL, e.g. `https://your-api.onrender.com`.
4. Redeploy the frontend after setting `VITE_API_URL`. Then verify `https://your-api.onrender.com/health` and test an AI estimate from the website.

Render's free web services sleep after 15 minutes without inbound traffic and may take around a minute to wake up. They have an ephemeral filesystem, so do not store permanent user data on the API instance. The app's current assessment history is stored in each visitor's browser, not on the server. Free-tier terms and limits can change; check the provider's current pricing before deployment.

## Deployment environment variables

Backend (Render):
```env
CORS_ORIGINS=https://your-app.vercel.app,http://localhost:5173
```

Frontend (Vercel/Netlify):
```env
VITE_API_URL=https://your-api.onrender.com
```

Do not include a trailing slash in `VITE_API_URL` (the app safely removes one if present).

## Project structure

```text
BMI-Prediction-Advices-MachineLearningFastAPIReact/
├── client/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── server/
│   ├── main.py
│   ├── model.pkl
│   ├── requirements.txt
│   └── .python-version
├── render.yaml
├── .gitignore
└── README.md
```

## Troubleshooting

- **AI service offline:** make sure the backend is running and `/health` responds. Confirm `VITE_API_URL` is correct, then restart/redeploy the frontend.
- **CORS error:** set backend `CORS_ORIGINS` to the exact deployed frontend origin (scheme + hostname, no path), then redeploy the backend.
- **Model file not found:** keep `model.pkl` inside the `server` directory; the API loads it relative to `main.py`.
- **First hosted prediction is slow:** a free Render service may be waking from sleep.
- **Frontend build fails:** use a supported Node.js version (20.19+ or 22.12+) and run `npm install` again.
