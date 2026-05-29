from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    ActivityLogViewSet,
    AdminDashboardView,
    DashboardStatsView,
    HealthCheckView,
    DatasetViewSet,
    ModelComparisonView,
    PatientViewSet,
    PredictionViewSet,
    ReportViewSet,
    TrainModelsView,
    TrainedModelViewSet,
)

router = DefaultRouter()
router.register("patients", PatientViewSet, basename="patients")
router.register("datasets", DatasetViewSet, basename="datasets")
router.register("models", TrainedModelViewSet, basename="models")
router.register("predictions", PredictionViewSet, basename="predictions")
router.register("reports", ReportViewSet, basename="reports")
router.register("activity-logs", ActivityLogViewSet, basename="activity-logs")

urlpatterns = [
    path("health/", HealthCheckView.as_view(), name="health"),
    path("", include(router.urls)),
    path("train/", TrainModelsView.as_view(), name="train-models"),
    path("dashboard/stats/", DashboardStatsView.as_view(), name="dashboard-stats"),
    path("models/compare/", ModelComparisonView.as_view(), name="model-comparison"),
    path("admin/dashboard/", AdminDashboardView.as_view(), name="admin-dashboard"),
]
