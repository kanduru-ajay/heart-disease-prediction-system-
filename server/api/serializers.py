from rest_framework import serializers

from .models import ActivityLog, Dataset, Patient, Prediction, Report, TrainedModel


class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = "__all__"
        read_only_fields = ("user", "created_at", "updated_at")


class DatasetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dataset
        fields = "__all__"
        read_only_fields = (
            "user",
            "row_count",
            "column_count",
            "missing_values",
            "preprocessing_summary",
            "status",
            "created_at",
        )


class TrainedModelSerializer(serializers.ModelSerializer):
    dataset_name = serializers.CharField(source="dataset.name", read_only=True)

    class Meta:
        model = TrainedModel
        fields = "__all__"
        read_only_fields = ("user", "artifact_path", "metrics", "trained_at")


class PredictionSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source="patient.full_name", read_only=True, allow_null=True)
    model_name = serializers.CharField(source="trained_model.name", read_only=True, allow_null=True)

    class Meta:
        model = Prediction
        fields = "__all__"
        read_only_fields = (
            "user",
            "has_heart_disease",
            "confidence_score",
            "risk_level",
            "insights",
            "recommendations",
            "created_at",
        )


class PredictionInputSerializer(serializers.Serializer):
    patient_id = serializers.IntegerField(required=False, allow_null=True)
    trained_model_id = serializers.IntegerField(required=False, allow_null=True)
    age = serializers.IntegerField(min_value=1, max_value=120)
    gender = serializers.ChoiceField(choices=["male", "female", "other"])
    blood_pressure = serializers.FloatField(min_value=50, max_value=250)
    cholesterol = serializers.FloatField(min_value=100, max_value=600)
    heart_rate = serializers.IntegerField(min_value=40, max_value=220)
    chest_pain_type = serializers.ChoiceField(
        choices=["typical_angina", "atypical_angina", "non_anginal", "asymptomatic"]
    )
    ecg_results = serializers.ChoiceField(
        choices=["normal", "st_t_abnormality", "lv_hypertrophy"]
    )
    blood_sugar = serializers.BooleanField()
    exercise_angina = serializers.BooleanField()


class TrainModelsSerializer(serializers.Serializer):
    dataset_id = serializers.IntegerField()
    algorithms = serializers.ListField(
        child=serializers.ChoiceField(
            choices=["logistic_regression", "random_forest", "xgboost", "decision_tree"]
        ),
        min_length=1,
    )
    test_size = serializers.FloatField(default=0.2, min_value=0.1, max_value=0.4)


class ReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = "__all__"
        read_only_fields = ("user", "file", "created_at")


class ActivityLogSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True, allow_null=True)

    class Meta:
        model = ActivityLog
        fields = "__all__"
