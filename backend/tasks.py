"""
Celery Tasks for Hospital Management System
"""

import os
import csv
import io
from datetime import date
from flask import Flask, render_template_string
from flask_mail import Message

from backend.celery_app import celery
from backend.extensions import db, mail, cache
from backend.models import Appointment, Patient, Doctor, History
from backend.config import LocalDevelopmentConfig


# ------------------------------------------------
# Create Flask App for Celery Tasks
# ------------------------------------------------

def create_app():

    BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

    app = Flask(__name__)
    app.config.from_object(LocalDevelopmentConfig)

    db_path = os.path.join(BASE_DIR, "instance", "database.sqlite3")
    app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{db_path}"

    db.init_app(app)
    mail.init_app(app)

    return app


# ------------------------------------------------
# HTML Template for Monthly Report
# ------------------------------------------------

MONTHLY_REPORT_TEMPLATE = """
<h2>Monthly Activity Report</h2>

<p><b>Doctor:</b> {{doctor_name}}</p>
<p><b>Month:</b> {{month}}/{{year}}</p>

<table border="1" cellpadding="5">
<tr>
<th>Date</th>
<th>Patient</th>
<th>Status</th>
<th>Diagnosis</th>
</tr>

{% for a in appointments %}
<tr>
<td>{{a.date}}</td>
<td>{{a.patient_name}}</td>
<td>{{a.status}}</td>
<td>{{a.diagnosis}}</td>
</tr>
{% endfor %}

</table>
"""


# ------------------------------------------------
# CSV EXPORT TASK
# ------------------------------------------------

@celery.task(bind=True)
def export_patient_csv(self, patient_id):

    app = create_app()

    with app.app_context():

        patient = db.session.get(Patient, patient_id)

        if not patient:
            return {"error": "Patient not found"}

        histories = History.query.filter_by(
            patient_id=patient_id
        ).order_by(History.visit_date.desc()).all()

        output = io.StringIO()
        writer = csv.writer(output)

        writer.writerow([
            "Patient ID",
            "Patient Name",
            "Doctor",
            "Visit Date",
            "Diagnosis",
            "Prescription"
        ])

        for h in histories:

            doctor_name = h.doctor.name if h.doctor else "N/A"

            writer.writerow([
                patient.id,
                patient.fullname,
                doctor_name,
                h.visit_date.strftime("%Y-%m-%d") if h.visit_date else "N/A",
                h.diagnosis or "N/A",
                h.prescription or "N/A"
            ])

        csv_content = output.getvalue()
        output.close()

        msg = Message(
            subject="Your Treatment History Export",
            recipients=[patient.email],
            body=f"Hello {patient.fullname},\n\nYour treatment history CSV is attached."
        )

        msg.attach(
            filename=f"patient_{patient_id}_history.csv",
            content_type="text/csv",
            data=csv_content
        )

        mail.send(msg)

        return {"status": "Email sent"}


# ------------------------------------------------
# DAILY REMINDER TASK
# ------------------------------------------------

@celery.task
def send_daily_reminders():

    app = create_app()

    with app.app_context():

        today = date.today()

        appointments = Appointment.query.filter(
            Appointment.date == today,
            Appointment.status == "Scheduled"
        ).all()

        for appt in appointments:

            patient = appt.patient
            doctor = appt.doctor

            if not patient or not patient.email:
                continue

            msg = Message(
                subject="Appointment Reminder",
                recipients=[patient.email],
                body=f"""
Hello {patient.fullname},

Reminder: You have an appointment today.

Doctor: {doctor.name}
Date: {appt.date}
Time: {appt.time}

Hospital Management System
"""
            )

            mail.send(msg)

        return "Daily reminders sent"


# ------------------------------------------------
# MONTHLY DOCTOR REPORT
# ------------------------------------------------

@celery.task
def send_monthly_reports():

    app = create_app()

    with app.app_context():

        today = date.today()

        if today.month == 1:
            month = 12
            year = today.year - 1
        else:
            month = today.month - 1
            year = today.year

        doctors = Doctor.query.filter_by(is_active=True).all()

        for doctor in doctors:

            appointments = Appointment.query.filter(
                Appointment.doctor_id == doctor.id,
                db.extract("month", Appointment.date) == month,
                db.extract("year", Appointment.date) == year
            ).all()

            report_data = []

            for a in appointments:

                history = History.query.filter_by(
                    appointment_id=a.id
                ).first()

                report_data.append({
                    "date": a.date.strftime("%Y-%m-%d"),
                    "patient_name": a.patient.fullname if a.patient else "N/A",
                    "status": a.status,
                    "diagnosis": history.diagnosis if history else "N/A"
                })

            html = render_template_string(
                MONTHLY_REPORT_TEMPLATE,
                doctor_name=doctor.name,
                month=month,
                year=year,
                appointments=report_data
            )

            msg = Message(
                subject=f"Monthly Activity Report {month}/{year}",
                recipients=[doctor.email],
                html=html
            )

            mail.send(msg)

        return "Reports sent"


# ------------------------------------------------
# CACHE CLEAR TASK
# ------------------------------------------------

@celery.task
def clear_cache_keys(pattern):

    try:
        cache.clear()
        return "Cache cleared"

    except Exception as e:
        return str(e)