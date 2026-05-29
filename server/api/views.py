import os
from pathlib import Path

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.db.models import Avg, Count
from django.http import FileResponse
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ActivityLog, Dataset, Patient, Prediction, Report, TrainedModel
from .serializers import (
    ActivityLogSerializer,
    DatasetSerializer,
    PatientSerializer,
    PredictionInputSerializer,
    PredictionSerializer,
    ReportSerializer,
    TrainModelsSerializer,
    TrainedModelSerializer,
)
from .services import analyze_dataset, generate_csv_report, generate_pdf_report, run_prediction, train_models
from .utils import log_activity

User = get_user_model()


class PatientViewSet(viewsets.ModelViewSet):
    serializer_class = PatientSerializer

    def get_queryset(self):
        return Patient.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        patient = serializer.save(user=self.request.user)
        log_activity(self.request.user, "patient", f"Created patient: {patient.full_name}", self.request)


class DatasetViewSet(viewsets.ModelViewSet):
    serializer_class = DatasetSerializer
    parser_classes = (MultiPartParser, FormParser)

    def get_queryset(self):
        return Dataset.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        dataset = serializer.save(user=self.request.user, status="processing")
        try:
            analysis = analyze_dataset(dataset.file.path)
            dataset.row_count = analysis["row_count"]
            dataset.column_count = analysis["column_count"]
            dataset.missing_values = analysis.get("missing_values", {})
            dataset.preprocessing_summary = {
                "suggestions": analysis.get("suggestions", []),
                "numeric_summary": analysis.get("numeric_summary", {}),
                "columns": analysis.get("columns", []),
            }
            dataset.status = "ready"
            dataset.save()
            log_activity(
                self.request.user,
                "dataset",
                f"Uploaded dataset: {dataset.name}",
                self.request,
                {"rows": dataset.row_count},
            )
        except Exception as e:
            dataset.status = "failed"
            dataset.preprocessing_summary = {"error": str(e)}
            dataset.save()
            raise

    @action(detail=True, methods=["get"])
    def analysis(self, request, pk=None):
        dataset = self.get_object()
        if dataset.status != "ready":
            return Response({"detail": "Dataset not ready."}, status=400)
        analysis = analyze_dataset(dataset.file.path)
        return Response(
            {
                **analysis,
                "preprocessing_summary": dataset.preprocessing_summary,
            }
        )


class TrainedModelViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = TrainedModelSerializer

    def get_queryset(self):
        return TrainedModel.objects.filter(user=self.request.user)

    @action(detail=True, methods=["post"])
    def activate(self, request, pk=None):
        model = self.get_object()
        TrainedModel.objects.filter(user=request.user).update(is_active=False)
        model.is_active = True
        model.save(update_fields=["is_active"])
        return Response(TrainedModelSerializer(model).data)


class TrainModelsView(APIView):
    def post(self, request):
        serializer = TrainModelsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        try:
            trained = train_models(
                data["dataset_id"],
                request.user,
                data["algorithms"],
                data.get("test_size", 0.2),
            )
            log_activity(
                request.user,
                "training",
                f"Trained {len(trained)} model(s)",
                request,
                {"algorithms": data["algorithms"]},
            )
            return Response(
                TrainedModelSerializer(trained, many=True).data,
                status=status.HTTP_201_CREATED,
            )
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class PredictionViewSet(viewsets.ModelViewSet):
    serializer_class = PredictionSerializer
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        return Prediction.objects.filter(user=self.request.user).select_related(
            "patient", "trained_model"
        )

    def create(self, request, *args, **kwargs):
        serializer = PredictionInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            prediction = run_prediction(request.user, serializer.validated_data)
            log_activity(
                request.user,
                "prediction",
                f"New prediction - risk: {prediction.risk_level}",
                request,
            )
            return Response(
                PredictionSerializer(prediction).data,
                status=status.HTTP_201_CREATED,
            )
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class ReportViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ReportSerializer

    def get_queryset(self):
        return Report.objects.filter(user=self.request.user)

    @action(detail=False, methods=["post"])
    def generate(self, request):
        prediction_id = request.data.get("prediction_id")
        fmt = request.data.get("format", "pdf")
        try:
            prediction = Prediction.objects.get(pk=prediction_id, user=request.user)
        except Prediction.DoesNotExist:
            return Response({"detail": "Prediction not found."}, status=404)

        if fmt == "pdf":
            buffer = generate_pdf_report(prediction)
            filename = f"prediction_{prediction.id}.pdf"
            content = ContentFile(buffer.read())
        else:
            buffer = generate_csv_report(prediction)
            filename = f"prediction_{prediction.id}.csv"
            content = ContentFile(buffer.read())

        report = Report(user=request.user, prediction=prediction, format=fmt)
        report.file.save(filename, content)
        report.save()
        log_activity(request.user, "report", f"Generated {fmt.upper()} report", request)
        return Response(ReportSerializer(report).data, status=201)

    @action(detail=True, methods=["get"])
    def download(self, request, pk=None):
        report = self.get_object()
        return FileResponse(report.file.open("rb"), as_attachment=True, filename=os.path.basename(report.file.name))


class HealthCheckView(APIView):
    permission_classes = (permissions.AllowAny,)

    def get(self, request):
        return Response({"status": "ok", "service": "heart-disease-api"})


class DashboardStatsView(APIView):
    def get(self, request):
        user = request.user
        predictions = Prediction.objects.filter(user=user)
        return Response(
            {
                "total_predictions": predictions.count(),
                "total_patients": Patient.objects.filter(user=user).count(),
                "total_datasets": Dataset.objects.filter(user=user).count(),
                "total_models": TrainedModel.objects.filter(user=user).count(),
                "risk_distribution": {
                    level: predictions.filter(risk_level=level).count()
                    for level in ["low", "medium", "high"]
                },
                "disease_positive": predictions.filter(has_heart_disease=True).count(),
                "disease_negative": predictions.filter(has_heart_disease=False).count(),
                "avg_confidence": predictions.aggregate(avg=Avg("confidence_score"))["avg"] or 0,
                "recent_predictions": PredictionSerializer(
                    predictions[:5], many=True
                ).data,
            }
        )


class ModelComparisonView(APIView):
    def get(self, request):
        models = TrainedModel.objects.filter(user=request.user)
        comparison = [
            {
                "id": m.id,
                "name": m.name,
                "algorithm": m.algorithm,
                "metrics": m.metrics,
                "is_active": m.is_active,
                "trained_at": m.trained_at,
            }
            for m in models
        ]
        return Response(comparison)


class AdminDashboardView(APIView):
    permission_classes = (permissions.IsAdminUser,)

    def get(self, request):
        return Response(
            {
                "total_users": User.objects.count(),
                "total_predictions": Prediction.objects.count(),
                "total_datasets": Dataset.objects.count(),
                "total_models": TrainedModel.objects.count(),
                "predictions_by_risk": {
                    level: Prediction.objects.filter(risk_level=level).count()
                    for level in ["low", "medium", "high"]
                },
                "recent_activity": ActivityLogSerializer(
                    ActivityLog.objects.all()[:20], many=True
                ).data,
                "users_overview": list(
                    User.objects.annotate(
                        prediction_count=Count("predictions"),
                        dataset_count=Count("datasets"),
                    ).values(
                        "id",
                        "username",
                        "email",
                        "is_staff",
                        "date_joined",
                        "prediction_count",
                        "dataset_count",
                    )[:50]
                ),
            }
        )


class ActivityLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ActivityLogSerializer

    def get_queryset(self):
        qs = ActivityLog.objects.all()
        if not self.request.user.is_staff:
            qs = qs.filter(user=self.request.user)
        return qs
