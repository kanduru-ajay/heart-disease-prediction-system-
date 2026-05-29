# Server ML Bridge

Runtime ML logic lives in the project-root `ml/` package. The Django `api.services` module adds the project root to `PYTHONPATH` and imports:

- `ml.preprocessing.preprocessor`
- `ml.training.trainer`
- `ml.prediction.predictor`
- `ml.prediction.insights`

Trained artifacts are stored under `ml/artifacts/` (configurable via `ML_ARTIFACTS_DIR`).
