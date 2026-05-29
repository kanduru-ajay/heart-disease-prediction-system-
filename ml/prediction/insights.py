def generate_insights(input_data: dict, result: dict) -> tuple[str, list[str]]:
    """Generate medical-style insights and recommendations from prediction."""
    risk = result["risk_level"]
    has_disease = result["has_heart_disease"]
    confidence = result["confidence_score"]
    age = input_data.get("age", 0)
    bp = input_data.get("blood_pressure", 0)
    chol = input_data.get("cholesterol", 0)
    hr = input_data.get("heart_rate", 0)
    exercise_angina = input_data.get("exercise_angina", False)

    insights_parts = [
        f"Model assessment indicates {'elevated' if has_disease else 'reduced'} cardiovascular risk "
        f"with {confidence}% confidence ({risk.upper()} risk tier)."
    ]

    if age >= 55:
        insights_parts.append("Age is a significant cardiovascular risk factor in this profile.")
    if bp >= 140:
        insights_parts.append("Blood pressure readings suggest hypertension-range values.")
    if chol >= 240:
        insights_parts.append("Cholesterol levels are in a range associated with increased arterial plaque risk.")
    if hr > 100:
        insights_parts.append("Resting heart rate is elevated; consider clinical correlation.")
    if exercise_angina:
        insights_parts.append("Exercise-induced angina is present—a key indicator for further cardiac evaluation.")

    insights = " ".join(insights_parts)

    recommendations = [
        "Consult a licensed cardiologist for clinical confirmation—this tool supports decision support only.",
        "Maintain a heart-healthy diet low in saturated fats and sodium.",
        "Engage in moderate aerobic activity as approved by your physician.",
        "Monitor blood pressure and cholesterol at regular intervals.",
    ]

    if risk == "high":
        recommendations.insert(
            0,
            "URGENT: Schedule comprehensive cardiac evaluation (ECG, stress test) within 1–2 weeks.",
        )
    elif risk == "medium":
        recommendations.insert(
            0,
            "Schedule a preventive cardiology check-up within the next 3 months.",
        )
    else:
        recommendations.insert(
            0,
            "Continue annual wellness visits and preventive screening per age guidelines.",
        )

    if bp >= 140:
        recommendations.append("Consider DASH diet and physician-guided antihypertensive therapy if indicated.")
    if chol >= 240:
        recommendations.append("Discuss lipid panel follow-up and statin therapy eligibility with your provider.")

    return insights, recommendations
