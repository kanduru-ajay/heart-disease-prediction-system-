from pathlib import Path

import joblib
import numpy as np
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from xgboost import XGBClassifier


ALGORITHMS = {
    "logistic_regression": lambda: LogisticRegression(max_iter=1000, random_state=42),
    "random_forest": lambda: RandomForestClassifier(n_estimators=100, random_state=42),
    "xgboost": lambda: XGBClassifier(
        n_estimators=100,
        max_depth=5,
        learning_rate=0.1,
        eval_metric="logloss",
        random_state=42,
    ),
    "decision_tree": lambda: DecisionTreeClassifier(max_depth=8, random_state=42),
}


class ModelTrainer:
    def __init__(self, artifacts_dir: Path):
        self.artifacts_dir = artifacts_dir
        self.artifacts_dir.mkdir(parents=True, exist_ok=True)

    def train_all(
        self,
        X: np.ndarray,
        y: np.ndarray,
        algorithms: list[str],
        test_size: float = 0.2,
        preprocessor_path: Path | None = None,
    ) -> list[dict]:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42, stratify=y
        )
        results = []
        for algo in algorithms:
            if algo not in ALGORITHMS:
                continue
            model = ALGORITHMS[algo]()
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            y_proba = (
                model.predict_proba(X_test)[:, 1]
                if hasattr(model, "predict_proba")
                else y_pred.astype(float)
            )
            metrics = {
                "accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
                "precision": round(float(precision_score(y_test, y_pred, zero_division=0)), 4),
                "recall": round(float(recall_score(y_test, y_pred, zero_division=0)), 4),
                "f1_score": round(float(f1_score(y_test, y_pred, zero_division=0)), 4),
                "roc_auc": round(float(roc_auc_score(y_test, y_proba)), 4),
                "train_samples": int(len(X_train)),
                "test_samples": int(len(X_test)),
            }
            model_dir = self.artifacts_dir / algo
            model_dir.mkdir(parents=True, exist_ok=True)
            joblib.dump(model, model_dir / "model.joblib")
            if preprocessor_path and preprocessor_path.exists():
                import shutil

                dest = model_dir / "preprocessor"
                if dest.exists():
                    shutil.rmtree(dest)
                shutil.copytree(preprocessor_path, dest)
            results.append({"algorithm": algo, "metrics": metrics, "artifact_path": str(model_dir)})
        return results
