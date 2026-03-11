"""
Celery Configuration for Hospital Management System
This file can be used directly by Celery without import issues
"""
from celery.schedules import crontab

# Broker and Backend
broker_url = 'redis://localhost:6379/0'
result_backend = 'redis://localhost:6379/0'

# Serialization
task_serializer = 'json'
result_serializer = 'json'
accept_content = ['json']

# Timezone
timezone = 'UTC'
enable_utc = True

# Task settings
task_track_started = True
task_time_limit = 30 * 60  # 30 minutes

# Beat schedule
beat_schedule = {
    # Daily reminder job - runs every day at 8 AM
    'daily-appointment-reminders': {
        'task': 'backend.tasks.send_daily_reminders',
        'schedule': crontab(hour=8, minute=0),
    },
    # Monthly report job - runs on 1st of every month at 9 AM
    'monthly-doctor-reports': {
        'task': 'backend.tasks.send_monthly_reports',
        'schedule': crontab(day_of_month=1, hour=9, minute=0),
    },
}

