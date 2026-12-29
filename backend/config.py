import os
from celery.schedules import crontab


class Config:
    DEBUG = False
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Celery Configuration
    CELERY_BROKER_URL = "redis://localhost:6379/0"
    CELERY_RESULT_BACKEND = "redis://localhost:6379/0"
    CELERY_TASK_SERIALIZER = "json"
    CELERY_RESULT_SERIALIZER = "json"
    CELERY_ACCEPT_CONTENT = ["json"]
    CELERY_TIMEZONE = "UTC"
    CELERY_ENABLE_UTC = True
    CELERY_TASK_TRACK_STARTED = True
    CELERY_TASK_TIME_LIMIT = 30 * 60

    # Redis Cache Configuration
    CACHE_TYPE = "RedisCache"
    CACHE_DEFAULT_TIMEOUT = 10
    CACHE_REDIS_URL = "redis://localhost:6379/2"


# Celery configuration used by celery_app.py
class CeleryConfig:

    broker_url = "redis://localhost:6379/0"
    result_backend = "redis://localhost:6379/0"

    task_serializer = "json"
    result_serializer = "json"
    accept_content = ["json"]

    timezone = "UTC"
    enable_utc = True

    task_track_started = True
    task_time_limit = 30 * 60

    # Scheduled background jobs
    beat_schedule = {

        "daily-appointment-reminders": {
            "task": "backend.tasks.send_daily_reminders",
            "schedule": crontab(hour=8, minute=0),
        },

        "monthly-doctor-reports": {
            "task": "backend.tasks.send_monthly_reports",
            "schedule": crontab(day_of_month=1, hour=9, minute=0),
        }
    }


class LocalDevelopmentConfig(Config):

    DEBUG = True
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-only-key")

    SQLALCHEMY_DATABASE_URI = "sqlite:///instance/database.sqlite3"

    # Mail Server Configuration
    MAIL_SERVER = "smtp.gmail.com"
    MAIL_PORT = 587
    MAIL_USE_TLS = True

    MAIL_USERNAME = "hmsprojectv2@gmail.com"
    MAIL_PASSWORD = os.environ.get("MAIL_PASSWORD")

    MAIL_DEFAULT_SENDER = "hmsprojectv2@gmail.com"
