import csv
import sys
from io import BytesIO
from pathlib import Path

from django.conf import settings
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

# Add project root for ml package imports
PROJECT_ROOT = settings.BASE_DIR.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from ml.preprocessing.preprocessor import DataPreprocessor
from ml.prediction.insights import generate_insights
from ml.prediction.predictor import HeartDiseasePredictor
from ml.training.trainer import ModelTrainer


def get_preprocessor():
    return DataPreprocessor()


def analyze_dataset(file_path: str) -> dict:
    preprocessor = get_preprocessor()
    df = preprocessor.load_csv(file_path)
    return preprocessor.analyze(df)


def preprocess_dataset(file_path: str, artifacts_path: Path) -> tuple:
    preprocessor = get_preprocessor()
    df = preprocessor.load_csv(file_path)
    analysis = preprocessor.analyze(df)
    X, y, summary = preprocessor.preprocess(df, fit=True)
    if y is None:
        raise ValueError("Dataset must contain 'heart_disease' target column.")
    preprocessor.save_artifacts(artifacts_path)
    return X, y, {**analysis, "preprocessing": summary}


def train_models(dataset_id: int, user, algorithms: list, test_size: float) -> list:
    from .models import Dataset, TrainedModel

    dataset = Dataset.objects.get(pk=dataset_id, user=user)
    artifacts_base = Path(settings.ML_ARTIFACTS_DIR) / f"dataset_{dataset_id}"
    preproc_path = artifacts_base / "preprocessor"
    X, y, _ = preprocess_dataset(dataset.file.path, preproc_path)

    trainer = ModelTrainer(artifacts_base / "models")
    results = trainer.train_all(
        X, y, algorithms, test_size=test_size, preprocessor_path=preproc_path
    )

    trained = []
    for r in results:
        tm = TrainedModel.objects.create(
            user=user,
            dataset=dataset,
            name=f"{r['algorithm'].replace('_', ' ').title()} - {dataset.name}",
            algorithm=r["algorithm"],
            artifact_path=r["artifact_path"],
            metrics=r["metrics"],
            is_active=False,
        )
        trained.append(tm)
    if trained:
        best = max(trained, key=lambda m: m.metrics.get("f1_score", 0))
        TrainedModel.objects.filter(dataset=dataset, user=user).update(is_active=False)
        best.is_active = True
        best.save(update_fields=["is_active"])
    return trained


def run_prediction(user, validated_data: dict):
    from .models import Patient, Prediction, TrainedModel

    patient = None
    if validated_data.get("patient_id"):
        patient = Patient.objects.get(pk=validated_data["patient_id"], user=user)

    model_id = validated_data.get("trained_model_id")
    if model_id:
        trained_model = TrainedModel.objects.get(pk=model_id, user=user)
    else:
        trained_model = TrainedModel.objects.filter(user=user, is_active=True).first()
        if not trained_model:
            raise ValueError("No trained model available. Train models first.")

    input_data = {
        k: validated_data[k]
        for k in [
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
    }

    predictor = HeartDiseasePredictor(Path(trained_model.artifact_path))
    result = predictor.predict_single(input_data)
    insights, recommendations = generate_insights(input_data, result)

    prediction = Prediction.objects.create(
        user=user,
        patient=patient,
        trained_model=trained_model,
        input_data=input_data,
        has_heart_disease=result["has_heart_disease"],
        confidence_score=result["confidence_score"],
        risk_level=result["risk_level"],
        insights=insights,
        recommendations=recommendations,
    )
    return prediction


def generate_pdf_report(prediction) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph("Heart Disease Risk Assessment Report", styles["Title"]))
    story.append(Spacer(1, 12))
    story.append(
        Paragraph(
            f"<b>Prediction ID:</b> {prediction.id} | "
            f"<b>Date:</b> {prediction.created_at.strftime('%Y-%m-%d %H:%M')}",
            styles["Normal"],
        )
    )
    story.append(Spacer(1, 12))

    data = [
        ["Field", "Value"],
        ["Heart Disease Risk", "Yes" if prediction.has_heart_disease else "No"],
        ["Confidence Score", f"{prediction.confidence_score}%"],
        ["Risk Level", prediction.risk_level.upper()],
    ]
    for k, v in prediction.input_data.items():
        data.append([k.replace("_", " ").title(), str(v)])

    table = Table(data, colWidths=[200, 300])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e40af")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.whitesmoke),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f1f5f9")]),
            ]
        )
    )
    story.append(table)
    story.append(Spacer(1, 16))
    story.append(Paragraph("<b>Clinical Insights</b>", styles["Heading2"]))
    story.append(Paragraph(prediction.insights, styles["Normal"]))
    story.append(Spacer(1, 12))
    story.append(Paragraph("<b>Recommendations</b>", styles["Heading2"]))
    for rec in prediction.recommendations:
        story.append(Paragraph(f"• {rec}", styles["Normal"]))

    story.append(Spacer(1, 20))
    story.append(
        Paragraph(
            "<i>Disclaimer: This report is AI-assisted and not a substitute for professional medical diagnosis.</i>",
            styles["Italic"],
        )
    )
    doc.build(story)
    buffer.seek(0)
    return buffer


def generate_csv_report(prediction) -> BytesIO:
    buffer = BytesIO()
    import io

    text_buffer = io.StringIO()
    writer = csv.writer(text_buffer)
    writer.writerow(["Heart Disease Prediction Report"])
    writer.writerow(["Prediction ID", prediction.id])
    writer.writerow(["Date", prediction.created_at.isoformat()])
    writer.writerow(["Heart Disease Risk", prediction.has_heart_disease])
    writer.writerow(["Confidence Score", prediction.confidence_score])
    writer.writerow(["Risk Level", prediction.risk_level])
    writer.writerow([])
    writer.writerow(["Input Features"])
    for k, v in prediction.input_data.items():
        writer.writerow([k, v])
    writer.writerow([])
    writer.writerow(["Insights", prediction.insights])
    writer.writerow([])
    writer.writerow(["Recommendations"])
    for rec in prediction.recommendations:
        writer.writerow([rec])
    buffer.write(text_buffer.getvalue().encode("utf-8"))
    buffer.seek(0)
    return buffer
