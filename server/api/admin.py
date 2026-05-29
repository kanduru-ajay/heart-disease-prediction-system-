from django.contrib import admin

from .models import ActivityLog, Dataset, Patient, Prediction, Report, TrainedModel


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ("full_name", "age", "gender", "user", "created_at")
    search_fields = ("full_name", "user__username")


@admin.register(Dataset)
class DatasetAdmin(admin.ModelAdmin):
    list_display = ("name", "user", "status", "row_count", "created_at")
    list_filter = ("status",)


@admin.register(TrainedModel)
class TrainedModelAdmin(admin.ModelAdmin):
    list_display = ("name", "algorithm", "user", "is_active", "trained_at")
    list_filter = ("algorithm", "is_active")


@admin.register(Prediction)
class PredictionAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "risk_level", "has_heart_disease", "confidence_score", "created_at")
    list_filter = ("risk_level", "has_heart_disease")


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "format", "prediction", "created_at")


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ("action_type", "user", "description", "created_at")
    list_filter = ("action_type",)
