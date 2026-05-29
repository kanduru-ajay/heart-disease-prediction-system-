from .models import ActivityLog


def get_client_ip(request):
    x_forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded:
        return x_forwarded.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


def log_activity(user, action_type, description, request=None, metadata=None):
    ActivityLog.objects.create(
        user=user if user and user.is_authenticated else None,
        action_type=action_type,
        description=description,
        ip_address=get_client_ip(request) if request else None,
        metadata=metadata or {},
    )
