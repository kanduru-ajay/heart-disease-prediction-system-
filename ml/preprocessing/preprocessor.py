import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import LabelEncoder, StandardScaler

FEATURE_COLUMNS = [
    "age",
    "gender",
    "blood_pressure",
    "cholesterol",
    "heart_rate",
    "chest_pain_type",
    "ecg_results",
    "blood_sugar",
    "exercise_angina",
]
TARGET_COLUMN = "heart_disease"


class DataPreprocessor:
    """Handles dataset loading, validation, and preprocessing."""

    def __init__(self, artifacts_dir: Path | None = None):
        self.artifacts_dir = artifacts_dir
        self.label_encoders: dict[str, LabelEncoder] = {}
        self.scaler = StandardScaler()
        self.imputer = SimpleImputer(strategy="median")
        self.feature_columns = FEATURE_COLUMNS.copy()

    def load_csv(self, file_path: str | Path) -> pd.DataFrame:
        df = pd.read_csv(file_path)
        df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]
        return df

    def analyze(self, df: pd.DataFrame) -> dict:
        missing = df.isnull().sum().to_dict()
        missing = {k: int(v) for k, v in missing.items() if v > 0}
        dtypes = {col: str(dtype) for col, dtype in df.dtypes.items()}
        numeric_summary = {}
        for col in df.select_dtypes(include=[np.number]).columns:
            numeric_summary[col] = {
                "mean": float(df[col].mean()) if not df[col].isna().all() else 0,
                "std": float(df[col].std()) if not df[col].isna().all() else 0,
                "min": float(df[col].min()) if not df[col].isna().all() else 0,
                "max": float(df[col].max()) if not df[col].isna().all() else 0,
            }
        suggestions = self._generate_suggestions(df, missing)
        return {
            "row_count": len(df),
            "column_count": len(df.columns),
            "columns": list(df.columns),
            "missing_values": missing,
            "dtypes": dtypes,
            "numeric_summary": numeric_summary,
            "suggestions": suggestions,
        }

    def _generate_suggestions(self, df: pd.DataFrame, missing: dict) -> list[str]:
        suggestions = []
        if missing:
            suggestions.append(
                f"Found missing values in {len(missing)} column(s). Median imputation will be applied during preprocessing."
            )
        if TARGET_COLUMN not in df.columns:
            suggestions.append(
                f"Target column '{TARGET_COLUMN}' not found. Ensure your dataset includes a binary target (0/1 or yes/no)."
            )
        for col in self.feature_columns:
            if col not in df.columns:
                suggestions.append(f"Missing feature column: {col}. Map or rename columns before training.")
        if "age" in df.columns and df["age"].max() > 120:
            suggestions.append("Some age values exceed 120. Review data quality before training.")
        if "cholesterol" in df.columns and df["cholesterol"].median() > 400:
            suggestions.append("Elevated cholesterol values detected. Consider outlier review.")
        if not suggestions:
            suggestions.append("Dataset looks well-structured for heart disease model training.")
        return suggestions

    def preprocess(self, df: pd.DataFrame, fit: bool = True) -> tuple[np.ndarray, np.ndarray | None, dict]:
        df = df.copy()
        summary = {"steps": [], "encoded_columns": []}

        if TARGET_COLUMN in df.columns:
            y = df[TARGET_COLUMN].apply(self._normalize_target).values
            X_df = df[self.feature_columns].copy()
        else:
            y = None
            X_df = df[[c for c in self.feature_columns if c in df.columns]].copy()

        for col in X_df.select_dtypes(include=["object", "bool"]).columns:
            # Avoid dtype-churn warnings (e.g. bool -> str) by widening first.
            X_df[col] = X_df[col].astype("object")
            X_df.loc[:, col] = X_df[col].astype(str).str.lower()
            if col == "blood_sugar" or col == "exercise_angina":
                X_df.loc[:, col] = X_df[col].map(
                    lambda x: 1 if x in ("1", "true", "yes", "high") else 0
                )
            else:
                if fit:
                    le = LabelEncoder()
                    X_df.loc[:, col] = le.fit_transform(X_df[col].astype(str))
                    self.label_encoders[col] = le
                    summary["encoded_columns"].append(col)
                elif col in self.label_encoders:
                    le = self.label_encoders[col]
                    X_df.loc[:, col] = X_df[col].apply(
                        lambda x: le.transform([x])[0] if x in le.classes_ else -1
                    )

        X_df = X_df.apply(pd.to_numeric, errors="coerce")
        X_arr = X_df.values.astype(float)

        if fit:
            X_arr = self.imputer.fit_transform(X_arr)
            X_arr = self.scaler.fit_transform(X_arr)
            summary["steps"].append("Fitted imputer and scaler")
        else:
            X_arr = self.imputer.transform(X_arr)
            X_arr = self.scaler.transform(X_arr)
            summary["steps"].append("Applied saved imputer and scaler")

        return X_arr, y, summary

    def _normalize_target(self, val):
        if isinstance(val, str):
            return 1 if val.lower() in ("1", "yes", "true", "disease", "positive") else 0
        return int(val) if float(val) >= 0.5 else 0

    def save_artifacts(self, path: Path):
        path.mkdir(parents=True, exist_ok=True)
        import joblib

        joblib.dump(self.scaler, path / "scaler.joblib")
        joblib.dump(self.imputer, path / "imputer.joblib")
        joblib.dump(self.label_encoders, path / "label_encoders.joblib")
        with open(path / "feature_columns.json", "w") as f:
            json.dump(self.feature_columns, f)

    def load_artifacts(self, path: Path):
        import joblib

        self.scaler = joblib.load(path / "scaler.joblib")
        self.imputer = joblib.load(path / "imputer.joblib")
        self.label_encoders = joblib.load(path / "label_encoders.joblib")
        with open(path / "feature_columns.json") as f:
            self.feature_columns = json.load(f)
