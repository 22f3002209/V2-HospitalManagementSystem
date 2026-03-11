"""
Celery Application Configuration
"""

from celery import Celery
from backend.extensions import db, mail, cache


def make_celery(app):
    
    celery = Celery(
        app.import_name,
        broker=app.config["CELERY_BROKER_URL"],
        backend=app.config["CELERY_RESULT_BACKEND"]
    )

    celery.conf.update(app.config)

    class ContextTask(celery.Task):
        def __call__(self, *args, **kwargs):
            with app.app_context():
                return self.run(*args, **kwargs)

    celery.Task = ContextTask

    return celery


# Create celery instance (will attach Flask later)
celery = Celery(
    "hospital_management",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/0"
)

# Auto discover tasks
celery.autodiscover_tasks(["backend"])