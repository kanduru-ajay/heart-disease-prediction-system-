from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from ml.preprocessing.preprocessor import DataPreprocessor, FEATURE_COLUMNS


class HeartDiseasePredictor:
    def __init__(self, model_dir: Path):
        self.model_dir = Path(model_dir)
        self.model = joblib.load(self.model_dir / "model.joblib")
        self.preprocessor = DataPreprocessor()
        preproc_path = self.model_dir / "preprocessor"
        if preproc_path.exists():
            self.preprocessor.load_artifacts(preproc_path)

    def predict_single(self, input_data: dict) -> dict:
        row = {col: input_data.get(col) for col in FEATURE_COLUMNS}
        df = pd.DataFrame([row])
        X, _, _ = self.preprocessor.preprocess(df, fit=False)
        proba = (
            float(self.model.predict_proba(X)[0, 1])
            if hasattr(self.model, "predict_proba")
            else float(self.model.predict(X)[0])
        )
        prediction = int(proba >= 0.5)
        confidence = proba if prediction == 1 else 1 - proba
        risk_level = self._risk_level(proba)
        return {
            "has_heart_disease": bool(prediction),
            "confidence_score": round(confidence * 100, 2),
            "probability": round(proba * 100, 2),
            "risk_level": risk_level,
        }

    @staticmethod
    def _risk_level(probability: float) -> str:
        if probability < 0.35:
            return "low"
        if probability < 0.65:
            return "medium"
        return "high"
