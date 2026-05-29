#!/bin/sh
set -e

echo "Waiting for database..."
python -c "
import os, time
import psycopg2
for i in range(30):
    try:
        psycopg2.connect(
            dbname=os.environ.get('POSTGRES_DB', 'heart_disease_db'),
            user=os.environ.get('POSTGRES_USER', 'postgres'),
            password=os.environ.get('POSTGRES_PASSWORD', 'postgres'),
            host=os.environ.get('POSTGRES_HOST', 'db'),
            port=os.environ.get('POSTGRES_PORT', '5432'),
        ).close()
        break
    except Exception:
        time.sleep(1)
else:
    raise SystemExit('Database not available')
"

python manage.py makemigrations --noinput api authentication 2>/dev/null || true
python manage.py migrate --noinput
python manage.py collectstatic --noinput 2>/dev/null || true

echo "Creating demo superuser if missing..."
python manage.py shell -c "
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@heartai.com', 'admin12345')
    print('Superuser created: admin / admin12345')
"

exec gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 2 --timeout 120
