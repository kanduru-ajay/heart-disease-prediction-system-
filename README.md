# Efficient Heart Disease Prediction System

A production-ready full-stack web application that predicts cardiovascular disease risk using machine learning. Built for AI & Data Science capstone projects, portfolios, and clinical decision-support demonstrations.

![Stack](https://img.shields.io/badge/React-18-blue) ![Django](https://img.shields.io/badge/Django-5-green) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue) ![Docker](https://img.shields.io/badge/Docker-Ready-2496ED)

## Features

- **JWT Authentication** — Sign up, login, logout, profile management
- **CSV Dataset Upload** — Import heart disease datasets with automatic analysis
- **Preprocessing Dashboard** — Missing values, statistics, AI preprocessing suggestions
- **ML Training** — Logistic Regression, Random Forest, XGBoost, Decision Tree
- **Model Metrics** — Accuracy, Precision, Recall, F1 Score, ROC-AUC
- **Real-time Prediction** — Patient risk assessment with confidence scores
- **AI Insights** — Medical insights and personalized recommendations
- **Analytics** — Interactive Chart.js dashboards
- **Admin Panel** — System-wide stats, users, activity logs
- **Reports** — Download predictions as PDF or CSV
- **Dark/Light Mode** — Modern responsive medical UI

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, TailwindCSS, Chart.js, Framer Motion |
| Backend | Django REST Framework |
| Database | PostgreSQL |
| ML | Scikit-learn, XGBoost, Pandas, NumPy |
| Auth | JWT (SimpleJWT) |
| Deploy | Docker, Render, Vercel |

## Project Structure

```
heart-disease-prediction-system/
├── client/                 # React frontend
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── charts/
├── server/                 # Django REST API
│   ├── api/
│   ├── authentication/
│   └── config/
├── ml/
│   ├── preprocessing/
│   ├── training/
│   └── prediction/
├── sample_data/
├── docker-compose.yml
└── README.md
```

## Quick Start (Docker)

```bash
git clone <repo-url>
cd heart-disease-prediction-system
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000/api |
| Django Admin | http://localhost:8000/admin |

**Demo admin:** `admin` / `admin12345`

## Local Development

### Backend

```bash
cd server
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env
# Set USE_SQLITE=true for quick local dev without PostgreSQL
set USE_SQLITE=true   # Windows CMD
export USE_SQLITE=true  # bash
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Set `PYTHONPATH` to project root (parent of `server/`):

```bash
# From project root
set PYTHONPATH=%CD%        # Windows
export PYTHONPATH=$(pwd)   # Linux/macOS
```

### Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

## Usage Workflow

1. **Register/Login** at http://localhost:5173
2. **Upload dataset** — Use `sample_data/heart_disease_dataset.csv`
3. **Review preprocessing** — Check AI suggestions on the Preprocessing page
4. **Train models** — Select algorithms and run training on the ML Training page
5. **Predict** — Enter patient vitals on the Predict page
6. **Download reports** — Export PDF/CSV from Predict or Reports pages

## Sample Dataset Columns

| Column | Description |
|--------|-------------|
| age | Patient age |
| gender | male / female |
| blood_pressure | Resting BP (mmHg) |
| cholesterol | Serum cholesterol (mg/dl) |
| heart_rate | Max heart rate |
| chest_pain_type | typical_angina, atypical_angina, non_anginal, asymptomatic |
| ecg_results | normal, st_t_abnormality, lv_hypertrophy |
| blood_sugar | true/false (>120 mg/dl) |
| exercise_angina | true/false |
| heart_disease | Target: 0/1 |

## API Documentation

See [API.md](./API.md) for full endpoint reference.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Render (backend) and Vercel (frontend) guides.

## Database Schema

- **Users** — Django auth users
- **Patients** — Patient records linked to users
- **Datasets** — Uploaded CSV files and analysis metadata
- **TrainedModel** — ML model artifacts and metrics
- **Predictions** — Risk assessments with insights
- **Reports** — Generated PDF/CSV files
- **ActivityLogs** — Audit trail of user actions

## Security Notes

- Change `DJANGO_SECRET_KEY` in production
- Use HTTPS and secure CORS origins
- This system is for **educational/decision-support** purposes only — not a substitute for clinical diagnosis

## License

MIT — Free for academic and portfolio use.

## Author

Built as a final-year AI & DS capstone-quality project demonstrating full-stack ML engineering.
