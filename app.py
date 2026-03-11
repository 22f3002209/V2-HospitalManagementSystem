import os
from flask import Flask, send_from_directory, jsonify, request

from backend.models import *
from backend.routes import routes_bp
from backend.config import LocalDevelopmentConfig
from backend.extensions import db, cache, mail
from backend.celery_app import celery

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

# ------------------------------------------------
# Create instance folder
# ------------------------------------------------

instance_path = os.path.join(BASE_DIR, "instance")
os.makedirs(instance_path, exist_ok=True)

# ------------------------------------------------
# Create Flask App
# ------------------------------------------------

app = Flask(
    __name__,
    static_folder="frontend",
    static_url_path="/static",
    instance_path=instance_path,
    instance_relative_config=True
)

# ------------------------------------------------
# Load Configuration
# ------------------------------------------------

app.config.from_object(LocalDevelopmentConfig)

app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{os.path.join(instance_path, 'database.sqlite3')}"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SECRET_KEY"] = "supersecretkey"

# Redis cache configuration
app.config.update({
    "CACHE_TYPE": "RedisCache",
    "CACHE_DEFAULT_TIMEOUT": 10,
    "CACHE_REDIS_URL": "redis://localhost:6379/2"
})

# ------------------------------------------------
# Initialize Extensions
# ------------------------------------------------

db.init_app(app)
cache.init_app(app)
mail.init_app(app)

# ------------------------------------------------
# Connect Celery with Flask Config
# ------------------------------------------------

celery.conf.update(app.config)

# ------------------------------------------------
# Celery Flask Context
# ------------------------------------------------

class ContextTask(celery.Task):

    def __call__(self, *args, **kwargs):
        with app.app_context():
            return self.run(*args, **kwargs)

celery.Task = ContextTask

# ------------------------------------------------
# Register API Routes
# ------------------------------------------------

app.register_blueprint(routes_bp)

# ------------------------------------------------
# Vue Frontend Entry
# ------------------------------------------------

@app.route("/")
def index():
    return app.send_static_file("index.html")

# ------------------------------------------------
# API Error Handling
# ------------------------------------------------

@app.errorhandler(404)
def not_found(e):

    if request.path.startswith("/api/"):
        return jsonify({"message": "Not found"}), 404

    return app.send_static_file("index.html")

@app.errorhandler(500)
def internal_error(e):

    if request.path.startswith("/api/"):
        return jsonify({"message": "Internal server error"}), 500

    return app.send_static_file("index.html")

# ------------------------------------------------
# Static File Handler
# ------------------------------------------------

@app.route("/<path:path>")
def static_proxy(path):

    static_file = os.path.join(app.static_folder, path)

    if os.path.exists(static_file):
        return send_from_directory(app.static_folder, path)

    return app.send_static_file("index.html")

# ------------------------------------------------
# Database Initialization
# ------------------------------------------------

def create_initial_data():

    db.create_all()

    if not Admin.query.first():

        admin = Admin(
            email="admin@gmail.com",
            password="123"
        )

        db.session.add(admin)
        db.session.commit()

# ------------------------------------------------
# Run Application
# ------------------------------------------------

if __name__ == "__main__":

    with app.app_context():
        create_initial_data()

    app.run(debug=True)