# API Documentation

Base URL: `http://localhost:8000/api`

Authentication: Bearer JWT token in header: `Authorization: Bearer <access_token>`

---

## Authentication

### Register
`POST /auth/register/`

```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepass123",
  "password_confirm": "securepass123",
  "first_name": "John",
  "last_name": "Doe"
}
```

**Response:** `{ user, access, refresh }`

### Login
`POST /auth/login/`

```json
{ "username": "johndoe", "password": "securepass123" }
```

### Refresh Token
`POST /auth/refresh/`

```json
{ "refresh": "<refresh_token>" }
```

### Logout
`POST /auth/logout/` (authenticated)

### Profile
`GET /auth/profile/` | `PATCH /auth/profile/`

---

## Patients

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/patients/` | List patients |
| POST | `/patients/` | Create patient |
| GET | `/patients/{id}/` | Get patient |
| PUT/PATCH | `/patients/{id}/` | Update patient |
| DELETE | `/patients/{id}/` | Delete patient |

---

## Datasets

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/datasets/` | List datasets |
| POST | `/datasets/` | Upload CSV (multipart: `name`, `file`) |
| GET | `/datasets/{id}/` | Get dataset |
| GET | `/datasets/{id}/analysis/` | Full preprocessing analysis |

---

## ML Training

### Train Models
`POST /train/`

```json
{
  "dataset_id": 1,
  "algorithms": ["logistic_regression", "random_forest", "xgboost", "decision_tree"],
  "test_size": 0.2
}
```

### List Models
`GET /models/`

### Model Comparison
`GET /models/compare/`

### Activate Model
`POST /models/{id}/activate/`

---

## Predictions

### Create Prediction
`POST /predictions/`

```json
{
  "age": 63,
  "gender": "male",
  "blood_pressure": 145,
  "cholesterol": 233,
  "heart_rate": 150,
  "chest_pain_type": "typical_angina",
  "ecg_results": "lv_hypertrophy",
  "blood_sugar": true,
  "exercise_angina": false,
  "patient_id": null,
  "trained_model_id": null
}
```

**Response fields:** `has_heart_disease`, `confidence_score`, `risk_level`, `insights`, `recommendations`

### List Predictions
`GET /predictions/`

---

## Reports

### Generate Report
`POST /reports/generate/`

```json
{ "prediction_id": 1, "format": "pdf" }
```

Formats: `pdf` | `csv`

### Download Report
`GET /reports/{id}/download/`

---

## Dashboard

### User Stats
`GET /dashboard/stats/`

Returns: total predictions, patients, datasets, models, risk distribution, recent predictions.

### Admin Dashboard
`GET /admin/dashboard/` (staff only)

---

## Activity Logs

`GET /activity-logs/` — User logs (own); staff sees all.

---

## Error Responses

```json
{ "detail": "Error message" }
```

HTTP codes: `400` validation, `401` unauthorized, `403` forbidden, `404` not found.
