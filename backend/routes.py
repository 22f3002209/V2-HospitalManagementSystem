from flask import Blueprint, request, jsonify, session, make_response
from functools import wraps
from backend.models import *
from backend.extensions import db
from datetime import datetime, timezone, timedelta
from sqlalchemy import or_

# Import cache from extensions
from backend.extensions import cache

# Import Celery tasks
from backend.tasks import export_patient_csv, send_daily_reminders, send_monthly_reports

routes_bp = Blueprint("routes", __name__)

# Helper function for role-based access control
def require_role(role):
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            if session.get("role") != role:
                return jsonify({"error": "Unauthorized"}), 403
            return f(*args, **kwargs)
        return wrapper
    return decorator

# Common Route to get current user info
@routes_bp.get("/api/me")
def get_me():
    return jsonify({
        "role": session.get("role"),
        "user_id": session.get("user_id")
    })


# =================================================
# ROUTES FOR ADMIN
# =================================================

# Admin Login
@routes_bp.post("/api/admin/login")
def admin_login():

    data = request.get_json()

    if not data.get("email") or not data.get("password"):
        return jsonify({"error":"Email and password required"}),400

    admin = Admin.query.filter_by(email=data["email"]).first()

    if not admin or admin.password != data["password"]:
        return jsonify({"message":"Invalid credentials"}),401

    session["user_id"] = admin.id
    session["role"] = "Admin"

    return jsonify({"message":"Login success"})

# Admin Dashboard
@routes_bp.get("/api/admin/dashboard")
@require_role("Admin")
@cache.cached(timeout=10)
def admin_dashboard():

    doctors = Doctor.query.all()
    patients = Patient.query.all()
    departments = Department.query.all()

    all_appointments = Appointment.query.all()

    today = datetime.now(timezone.utc).date()

    upcoming_appointments = Appointment.query.filter(
        Appointment.date >= today,
        Appointment.status == "Scheduled"
    ).all()

    return jsonify({

        # Counts
        "doctor_count": len(doctors),
        "patient_count": len(patients),
        "department_count": len(departments),
        "appointment_count": len(all_appointments),

        # Lists
        "doctors":[
            {
                "id": d.id,
                "name": d.name,
                "department": d.departments[0].name if d.departments else "N/A"
            }
            for d in doctors
        ],

        "patients":[
            {
                "id": p.id,
                "fullname": p.fullname,
                "email": p.email,
            }
            for p in patients
        ],

        "departments":[
            {
                "id": d.id,
                "name": d.name,
                "description": d.description
            }
            for d in departments
        ],

        "appointments":[
            {
                "id": a.id,
                "doctor": a.doctor.name if a.doctor else "N/A",
                "patient": a.patient.fullname if a.patient else "N/A",
                "date": str(a.date),
                "time": str(a.time),
                "status": a.status
            }
            for a in upcoming_appointments
        ]

    })

# Search functionality for Admin
@routes_bp.get("/api/admin/search")
@require_role("Admin")
def admin_search():

    query = request.args.get("q", "").strip()

    if not query:
        return jsonify({
            "doctors": [],
            "patients": [],
            "departments": []
        })

    # ------------------------
    # Doctor Search
    # ------------------------

    doctors = Doctor.query.filter(
        or_(
            Doctor.name.ilike(f"%{query}%"),
            Doctor.departments.any(Department.name.ilike(f"%{query}%")),
            Doctor.id == query if query.isdigit() else False
        )
    ).all()

    # ------------------------
    # Patient Search
    # ------------------------

    patients = Patient.query.filter(
        or_(
            Patient.fullname.ilike(f"%{query}%"),
            Patient.contact.ilike(f"%{query}%"),
            Patient.id == query if query.isdigit() else False
        )
    ).all()

    # ------------------------
    # Department Search
    # ------------------------

    departments = Department.query.filter(
        Department.name.ilike(f"%{query}%")
    ).all()

    return jsonify({

        "doctors": [
            {
                "id": d.id,
                "name": d.name,
                "email": d.email,
                "department": d.departments[0].name if d.departments else "N/A"
            }
            for d in doctors
        ],

        "patients": [
            {
                "id": p.id,
                "fullname": p.fullname,
                "email": p.email,
                "contact": p.contact
            }
            for p in patients
        ],

        "departments": [
            {
                "id": d.id,
                "name": d.name
            }
            for d in departments
        ]

    })

# ====For Department Management====

# Get Departments
@routes_bp.get("/api/departments")
@cache.cached(timeout=10)
def get_departments():

    departments = Department.query.all()

    return jsonify([
        {"id":d.id,"name":d.name,"description":d.description}
        for d in departments
    ])

# Add Department
@routes_bp.post("/api/admin/departments")
@require_role("Admin")
def add_department():

    data = request.get_json()

    if not data.get("name") or not data.get("description"):
        return jsonify({"error":"Name and description are required"}),400

    if Department.query.filter_by(name=data["name"]).first():
        return jsonify({"error":"Department with this name already exists"}),400

    dept = Department(
        name=data["name"],
        description=data["description"]
    )

    db.session.add(dept)
    db.session.commit()

    return jsonify({"message":"Department added successfully"})

# Get Department for edit
@routes_bp.get("/api/admin/departments/<int:id>")
@require_role("Admin")
def get_department(id):

    dept = db.session.get(Department, id)

    if not dept:
        return jsonify({"error":"Department not found"}),404

    return jsonify({
        "id": dept.id,
        "name": dept.name,
        "description": dept.description
    })

# Edit Department
@routes_bp.put("/api/admin/departments/<int:id>")
@require_role("Admin")
def edit_department(id):

    dept = db.session.get(Department, id)

    if not dept:
        return jsonify({"error":"Department not found"}),404

    data = request.get_json()

    dept.name = data.get("name", dept.name)
    dept.description = data.get("description", dept.description)

    db.session.commit()

    return jsonify({"message":"Department updated"})
    
# Delete Department
@routes_bp.delete("/api/admin/departments/<int:id>")
@require_role("Admin")
def delete_department(id):
    dept = db.session.get(Department, id)

    if not dept:
        return jsonify({"error":"Department not found"}),404

    # Check  if doctors are assigned
    if dept.doctors:
        return jsonify({"error":"Cannot delete department with assigned doctors"}),400

    db.session.delete(dept)
    db.session.commit()

    return jsonify({"message":"Department deleted"})

# ====For Doctor Management====

# Get Doctors
@routes_bp.get("/api/admin/doctors")
@require_role("Admin")
def get_admin_doctors():

    doctors = Doctor.query.all()

    return jsonify({
        "doctors":[
            {
                "id": d.id,
                "name": d.name,
                "email": d.email,
                "contact": d.contact,
                "experience": d.experience,
                "is_active": d.is_active
            }
            for d in doctors
        ]
    })

# Add Doctor
@routes_bp.post("/api/admin/doctors")
@require_role("Admin")
def add_doctor():

    data = request.get_json()

    if not all([data.get("name"), data.get("email"), data.get("contact"), data.get("experience"), data.get("password"), data.get("department_id")]):
        return jsonify({"error":"All fields are required"}),400

    if Doctor.query.filter_by(email=data["email"]).first(): 
        return jsonify({"error":"Doctor with this email already exists"}),400

    doctor = Doctor(
        name=data["name"],
        email=data["email"],
        contact=data["contact"],
        experience=data["experience"],
        password=data["password"]
    )

    department = db.session.get(Department, data["department_id"])

    if department:
        doctor.departments.append(department)

    db.session.add(doctor)
    db.session.commit()

    return jsonify({"message":"Doctor added"})

# Get Doctor for edit
@routes_bp.get("/api/admin/doctors/<int:id>")
@require_role("Admin")
def get_doctor(id):

    doctor = db.session.get(Doctor, id)

    if not doctor:
        return jsonify({"error":"Doctor not found"}),404

    return jsonify({
        "id": doctor.id,
        "name": doctor.name,
        "email": doctor.email,
        "contact": doctor.contact,
        "experience": doctor.experience
    })

# Edit Doctor
@routes_bp.put("/api/admin/doctors/<int:id>")
@require_role("Admin")
def update_doctor(id):

    doctor = db.session.get(Doctor, id)

    if not doctor:
        return jsonify({"error": "Doctor not found"}),404

    data = request.get_json()

    doctor.name = data.get("name", doctor.name)
    doctor.email = data.get("email", doctor.email)
    doctor.contact = data.get("contact", doctor.contact)
    doctor.experience = data.get("experience", doctor.experience)

    db.session.commit()

    return jsonify({"message":"Doctor updated successfully"})

# Admin View Doctor
@routes_bp.get("/api/admin/doctors/<int:id>/view")
@require_role("Admin")
def admin_view_doctor(id):

    doctor = db.session.get(Doctor, id)

    if not doctor:
        return jsonify({"error": "Doctor not found"}), 404

    return jsonify({

        "doctor": {
            "id": doctor.id,
            "name": doctor.name,
            "email": doctor.email,
            "contact": doctor.contact,
            "experience": doctor.experience,
            "is_active": doctor.is_active,
            "department": doctor.departments[0].name if doctor.departments else "N/A"
        }

    })

# Toggle Doctor Status (Activate/Blacklist)
@routes_bp.post("/api/admin/doctors/<int:id>/toggle-status")
@require_role("Admin")
def toggle_doctor_status(id):
    doctor = db.session.get(Doctor, id)

    if not doctor:
        return jsonify({"error": "Doctor not found"}), 404
    
    today = datetime.now(timezone.utc).date()

    # check for scheduled appointments
    has_future_appt = Appointment.query.filter(
        Appointment.doctor_id == doctor.id,
        Appointment.status == "Scheduled",
        Appointment.date >= today
    ).first()

    if has_future_appt:
        return jsonify({
            "error": "Cannot blacklist doctor with scheduled appointments."
        }), 400

    doctor.is_active = not doctor.is_active

    db.session.commit()

    status = "Activated" if doctor.is_active else "Blacklisted"

    return jsonify({
        "message": f"Doctor has been {status} successfully!"
    })

# Delete Doctor
@routes_bp.delete("/api/admin/doctors/<int:id>")
@require_role("Admin")
def delete_doctor(id):

    doctor = db.session.get(Doctor, id)

    if not doctor:
        return jsonify({"error": "Doctor not found"}), 404
    
    today = datetime.now(timezone.utc).date()

    # Prevent deleting doctor with scheduled appointments
    has_future_appt = Appointment.query.filter(
        Appointment.doctor_id == doctor.id,
        Appointment.status == "Scheduled",
        Appointment.date >= today
    ).first()

    if has_future_appt:
        return jsonify({
            "error": "Cannot delete doctor with scheduled appointments."
        }), 400

    db.session.delete(doctor)
    db.session.commit()

    return jsonify({"message": "Doctor deleted successfully"})

# ====For Patient Management====
# Get Patients
@routes_bp.get("/api/admin/patients")
@require_role("Admin")
def get_admin_patients():

    patients = Patient.query.all()

    return jsonify({
        "patients":[
            {
                "id": p.id,
                "fullname": p.fullname,
                "email": p.email,
                "gender": p.gender,
                "contact": p.contact,
                "age": p.age,
                "is_active": p.is_active
            }
            for p in patients
        ]
    })

# View Patient
@routes_bp.get("/api/admin/patients/<int:id>")
@require_role("Admin")
def get_patient(id):

    patient = db.session.get(Patient,id)

    if not patient:
        return jsonify({"error":"Patient not found"}),404

    return jsonify({
        "id":patient.id,
        "fullname":patient.fullname,
        "email":patient.email,
        "contact":patient.contact,
        "age":patient.age,
        "gender":patient.gender,
        "is_active":patient.is_active
    })

# Toggle Patient Status (Activate/Blacklist)
@routes_bp.post("/api/admin/patients/<int:id>/toggle-status")
@require_role("Admin")
def toggle_patient_status(id):
    
    patient = db.session.get(Patient, id)

    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    today = datetime.now(timezone.utc).date()

    # check for scheduled appointments
    has_future_appt = Appointment.query.filter(
        Appointment.patient_id == patient.id,
        Appointment.status == "Scheduled",
        Appointment.date >= today
    ).first()

    if has_future_appt:
        return jsonify({
            "error": "Cannot blacklist patient with scheduled appointments."
        }), 400

    patient.is_active = not patient.is_active

    db.session.commit()

    status = "Activated" if patient.is_active else "Blacklisted"

    return jsonify({
        "message": f"Patient has been {status} successfully!"
    })

# Delete Patient
@routes_bp.delete("/api/admin/patients/<int:id>")
@require_role("Admin")
def delete_patient(id):

    patient = db.session.get(Patient, id)

    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    today = datetime.now(timezone.utc).date()

    # Prevent deleting patient with scheduled appointments
    has_future_appt = Appointment.query.filter(
        Appointment.patient_id == patient.id,
        Appointment.status == "Scheduled",
        Appointment.date >= today
    ).first()

    if has_future_appt:
        return jsonify({
            "error": "Cannot delete patient with scheduled appointments."
        }), 400

    db.session.delete(patient)
    db.session.commit()

    return jsonify({"message": "Patient deleted successfully"})

# Admin View Patient's History
@routes_bp.get("/api/admin/patients/<int:id>/history")
@require_role("Admin")
def view_patient_history(id):

    patient = db.session.get(Patient, id)

    if not patient:
        return jsonify({"error": "Patient not found"}), 404
    
    histories = History.query.filter_by(
        patient_id=id
        ).order_by(History.visit_no.desc()).all()

    history_list = []

    for h in histories:

        doctor = h.doctor

        department = "N/A"
        if doctor and doctor.departments:
            department = doctor.departments[0].name

        history_list.append({
            "visit_no": h.visit_no,
            "visit_date": str(h.visit_date),
            "doctor_name": doctor.name if doctor else "N/A",
            "department": department if department else "N/A",
            "visit_type": h.visit_type,
            "tests_done": h.tests_done,
            "diagnosis": h.diagnosis,
            "prescription": h.prescription,
            "medicines": h.medicines,

        })

    return jsonify({
        "patient": {
            "id": patient.id,
            "fullname": patient.fullname,
            "email": patient.email,
            "contact": patient.contact,
            "age": patient.age,
            "gender": patient.gender
        },
        "histories": history_list
    })

# =====For Appointment Management====

@routes_bp.get("/api/admin/appointments")
@require_role("Admin")
def get_admin_appointments():

    today = datetime.now(timezone.utc).date()

    appointments = Appointment.query.order_by(
        Appointment.date,
        Appointment.time
    ).all()

    upcoming = []
    past = []

    for a in appointments:

        department = "N/A"
        if a.doctor and a.doctor.departments:
            department = a.doctor.departments[0].name

        data = {
            "id": a.id,
            "patient_id": a.patient.id if a.patient else None,
            "patient": a.patient.fullname if a.patient else "N/A",
            "doctor": a.doctor.name if a.doctor else "N/A",
            "department": department,
            "date": str(a.date),
            "time": str(a.time),
            "status": a.status
        }

        if a.date >= today and a.status == "Scheduled":
            upcoming.append(data)
        else:
            past.append(data)

    return jsonify({
        "upcoming": upcoming,
        "past": past
    })

# View appointment
@routes_bp.get("/api/admin/appointments/<int:id>")
@require_role("Admin")
def get_admin_appointment(id):

    appointment = db.session.get(Appointment,id)

    if not appointment:
        return jsonify({"error":"Appointment not found"}),404

    return jsonify({

        "id":appointment.id,
        "patient":appointment.patient.fullname if appointment.patient else "N/A",
        "patient_id":appointment.patient.id if appointment.patient else None,
        "doctor":appointment.doctor.name if appointment.doctor else "N/A",
        "department":appointment.doctor.departments[0].name if appointment.doctor and appointment.doctor.departments else "N/A",
        "date":str(appointment.date),
        "time":str(appointment.time),
        "status":appointment.status

    })

# Admin - Appointment History
@routes_bp.get("/api/admin/appointments/<int:id>/history")
@require_role("Admin")
def admin_appointment_history(id):

    appointment = db.session.get(Appointment, id)
    if not appointment:
        return jsonify({"error": "Appointment not found"}), 404

    histories = History.query.filter_by(
        appointment_id=id
    ).order_by(History.visit_no).all()

    history_list = []

    for h in histories:
        doctor = h.doctor

        department = "N/A"
        if doctor and doctor.departments:
            department = doctor.departments[0].name

        history_list.append({
            "visit_no": h.visit_no,
            "visit_date": h.visit_date.strftime("%Y-%m-%d") if h.visit_date else "N/A",
            "doctor": doctor.name if doctor else "N/A",
            "department": department,
            "visit_type": h.visit_type,
            "tests_done": h.tests_done,
            "diagnosis": h.diagnosis,
            "prescription": h.prescription,
            "medicines": h.medicines,
        })

    return jsonify({"histories": history_list})


# =================================================
# ROUTES FOR DOCTOR
# =================================================

# Doctor Login
@routes_bp.post("/api/doctor/login")
def doctor_login():

    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    doctor = Doctor.query.filter_by(email=email).first()

    # doctor does not exist
    if not doctor:
        return jsonify({"error":"Invalid email or password"}),401

    # doctor is blacklisted
    if not doctor.is_active:
        return jsonify({
            "error":"Your account has been blocked by admin"
        }),403

    # password check
    if doctor.password != password:
        return jsonify({"error":"Invalid email or password"}),401

    session["user_id"] = doctor.id
    session["role"] = "Doctor"

    return jsonify({
        "message":"Login successful",
        "role":"Doctor"
    })

# Doctor Dashboard
@routes_bp.get("/api/doctor/dashboard")
@require_role("Doctor")
def doctor_dashboard():

    doctor_id = session.get("user_id")

    doctor = db.session.get(Doctor, doctor_id)

    appointments = Appointment.query.filter_by(
        doctor_id=doctor_id
    ).order_by(Appointment.date).all()

    upcoming=[]
    completed=[]
    cancelled=[]

    assigned_patients = {}

    for a in appointments:

        # collect unique patients for doctor
        if a.patient_id not in assigned_patients:
            assigned_patients[a.patient_id] = {
                "id": a.patient.id,
                "fullname": a.patient.fullname,
                "email": a.patient.email,
                "age": a.patient.age
            }

        data={
            "id":a.id,
            "patient":a.patient.fullname,
            "patient_id":a.patient.id,
            "date":str(a.date),
            "time":str(a.time),
            "status":a.status
        }

        if a.status=="Scheduled":
            upcoming.append(data)

        elif a.status=="Completed":
            completed.append(data)

        elif a.status=="Cancelled":
            cancelled.append(data)

    return jsonify({
        "doctor":{
            "id":doctor.id,
            "name":doctor.name,
            "department":doctor.departments[0].name if doctor and doctor.departments else "N/A"
        },

        "upcoming_appointments":upcoming,
        "completed_appointments":completed,
        "cancelled_appointments":cancelled,

        "assigned_patients": list(assigned_patients.values())
    })

# Provide / Update Doctor Availability
@routes_bp.post("/api/doctor/availability")
@require_role("Doctor")
def provide_availability():

    doctor_id = session.get("user_id")

    if not doctor_id:
        return jsonify({"error": "Unauthorized"}),403

    data = request.get_json()
    availability_list = data.get("availability", [])

    if not availability_list:
        return jsonify({"error": "No availability provided"}), 400

    for item in availability_list:

        date_str = item.get("date")
        morning = item.get("morning_slot")
        evening = item.get("evening_slot")

        try:
            date_obj = datetime.strptime(date_str, "%Y-%m-%d").date()
        except:
            continue

        avail = Availability.query.filter_by(
            doctor_id=doctor_id,
            date=date_obj
        ).first()

        if not avail:
            avail = Availability(
                doctor_id=doctor_id,
                date=date_obj,
                morning_slot=morning,
                evening_slot=evening
            )
            db.session.add(avail)

        else:
            avail.morning_slot = morning
            avail.evening_slot = evening

    db.session.commit()

    return jsonify({"message": "Availability updated successfully"})

# Get Doctor Availability
@routes_bp.get("/api/doctor/availability")
@require_role("Doctor")
def get_doctor_availability():

    doctor_id = session.get("user_id")

    availability = Availability.query.filter_by(
        doctor_id=doctor_id
    ).all()

    return jsonify({

        "availability":[
            {
                "date": str(a.date),
                "morning_slot": a.morning_slot,
                "evening_slot": a.evening_slot
            }
            for a in availability
        ]

    })

# Doctor View Patient History
@routes_bp.get("/api/doctor/patients/<int:id>/history")
@require_role("Doctor")
def doctor_view_patient_history(id):

    patient = db.session.get(Patient, id)

    if not patient:
        return jsonify({"error": "Patient not found"}),404

    histories = History.query.filter_by(
        patient_id=id
    ).order_by(History.visit_no).all()

    history_list = []

    for h in histories:

        doctor = h.doctor

        department = None
        if doctor and doctor.departments:
            department = doctor.departments[0].name

        history_list.append({
            "visit_no": h.visit_no,
            "visit_date": str(h.visit_date),
            "doctor": doctor.name if doctor else "N/A",
            "department": department if department else "N/A",
            "visit_type": h.visit_type,
            "tests_done": h.tests_done,
            "diagnosis": h.diagnosis,
            "prescription": h.prescription,
            "medicines": h.medicines,

        })

    return jsonify({

        "patient":{
            "id": patient.id,
            "fullname": patient.fullname,
            "email": patient.email,
            "contact": patient.contact,
            "age": patient.age,
            "gender": patient.gender
        },

        "histories": history_list

    })

# Doctor Provide Diagnosis / Update Patient History
@routes_bp.post("/api/doctor/appointments/<int:id>/update")
@require_role("Doctor")
def update_appointment(id):

    appointment = db.session.get(Appointment, id)

    if not appointment:
        return jsonify({"error":"Appointment not found"}),404

    patient = appointment.patient
    doctor_id = session.get("user_id")

    data = request.get_json()

    # update date/time if provided
    date_str = data.get("date")
    time_str = data.get("time")

    if date_str:
        try:
            appointment.date = datetime.strptime(date_str,"%Y-%m-%d").date()
        except:
            return jsonify({"error":"Invalid date format"}),400

    if time_str:
        try:
            appointment.time = datetime.strptime(time_str,"%H:%M").time()
        except:
            return jsonify({"error":"Invalid time format"}),400


    visit_type = data.get("visit_type")
    tests_done = data.get("tests_done")
    diagnosis = data.get("diagnosis")
    prescription = data.get("prescription")
    medicines = data.get("medicines")

    visit_no = History.query.filter_by(patient_id=patient.id).count() + 1

    history = History(
        patient_id = patient.id,
        doctor_id = doctor_id,
        appointment_id = appointment.id,
        visit_no = visit_no,
        visit_type = visit_type,
        tests_done = tests_done,
        diagnosis = diagnosis,
        prescription = prescription,
        medicines = medicines,
        visit_date = datetime.now(timezone.utc)
    )

    db.session.add(history)
    db.session.commit()

    return jsonify({
        "message":"Patient history updated successfully"
    })

# Mark appointment as completed
@routes_bp.post("/api/doctor/appointments/<int:id>/complete")
@require_role("Doctor")
def complete_appointment(id):

    appointment = db.session.get(Appointment,id)

    if not appointment:
        return jsonify({"error":"Appointment not found"}),404

    history_exists = History.query.filter_by(
        appointment_id=appointment.id
    ).first()

    if not history_exists:
        return jsonify({
            "error":"Provide diagnosis before marking appointment as completed"
        }),400

    appointment.status = "Completed"

    db.session.commit()

    return jsonify({
        "message":"Appointment marked as completed"
    })

# Cancel appointment
@routes_bp.post("/api/doctor/appointments/<int:id>/cancel")
@require_role("Doctor")
def cancel_appointment(id):

    appointment = db.session.get(Appointment,id)

    if not appointment:
        return jsonify({"error":"Appointment not found"}),404

    appointment.status = "Cancelled"

    db.session.commit()

    return jsonify({
        "message":"Appointment cancelled successfully"
    })

# Doctor - Appointment History
@routes_bp.get("/api/doctor/appointments/<int:id>/history")
@require_role("Doctor")
def doctor_appointment_history(id):

    appointment = db.session.get(Appointment, id)
    if not appointment:
        return jsonify({"error": "Appointment not found"}), 404

    histories = History.query.filter_by(
        appointment_id=id
    ).order_by(History.visit_no).all()

    history_list = []

    for h in histories:
        doctor = h.doctor

        department = "N/A"
        if doctor and doctor.departments:
            department = doctor.departments[0].name

        history_list.append({
            "visit_no": h.visit_no,
            "doctor": doctor.name if doctor else "N/A",
            "department": department,
            "visit_type": h.visit_type,
            "tests_done": h.tests_done,
            "diagnosis": h.diagnosis,
            "prescription": h.prescription,
            "medicines": h.medicines,
            "visit_date": str(h.visit_date)
        })

    return jsonify({"histories": history_list})


# =================================================
# ROUTES FOR PATIENT
# =================================================

# Patient Register
@routes_bp.post("/api/patient/register")
def patient_register():

    data = request.get_json()

    if not all([data.get("fullname"), data.get("email"), data.get("gender"), data.get("contact"), data.get("age"), data.get("password")
                ]):
        return jsonify({"error":"All fields are required"}),400
    
    existing = Patient.query.filter_by(email=data["email"]).first()
    if existing:
        return jsonify({"error":"Patient with this email already exists"}),400

    patient = Patient(
        fullname=data["fullname"],
        email=data["email"],
        gender=data["gender"],
        contact=data["contact"],
        age=data["age"],
        password=data["password"]
    )

    db.session.add(patient)
    db.session.commit()

    return jsonify({"message":"Registered"})

# Patient Login
@routes_bp.post("/api/patient/login")
def patient_login():

    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    patient = Patient.query.filter_by(email=email).first()

    if not patient:
        return jsonify({"error":"Invalid email or password"}),401

    if not patient.is_active:
        return jsonify({
            "error":"Your account has been blocked by admin"
        }),403

    if patient.password != password:
        return jsonify({"error":"Invalid email or password"}),401

    session["user_id"] = patient.id
    session["role"] = "Patient"

    return jsonify({
        "message":"Login successful",
        "role":"Patient"
    })

# Patient Dashboard
@routes_bp.get("/api/patient/dashboard")
@require_role("Patient")
def patient_dashboard():

    patient_id=session.get("user_id")

    patient = Patient.query.get(patient_id)

    appointments=Appointment.query.filter_by(patient_id=patient_id).all()

    upcoming=[]
    completed=[]
    cancelled=[]

    for a in appointments:

        data={
            "id":a.id,
            "doctor_name":a.doctor.name if a.doctor else "N/A",
            "department":a.doctor.departments[0].name if a.doctor and a.doctor.departments else "N/A",
            "date":str(a.date),
            "time":str(a.time)
        }

        if a.status=="Scheduled":
            upcoming.append(data)

        elif a.status=="Completed":
            completed.append(data)

        elif a.status=="Cancelled":
            cancelled.append(data)

    return jsonify({
        "patient":{"id":patient_id,
                   "fullname": patient.fullname
                },

        "departments":[
            {"id":d.id,"name":d.name}
            for d in Department.query.all()
        ],

        "upcoming_appointments":upcoming,
        "completed_appointments":completed,
        "cancelled_appointments":cancelled
    })

# Get patient profile
@routes_bp.get("/api/patient/profile")
@require_role("Patient")
def get_patient_profile():

    patient_id = session.get("user_id")

    patient = db.session.get(Patient, patient_id)

    if not patient:
        return jsonify({"error":"Patient not found"}),404

    return jsonify({
        "id":patient.id,
        "fullname":patient.fullname,
        "email":patient.email,
        "gender":patient.gender,
        "contact":patient.contact,
        "age":patient.age
    })

# Update patient profile
@routes_bp.put("/api/patient/profile")
@require_role("Patient")
def update_patient_profile():

    patient_id = session.get("user_id")

    patient = db.session.get(Patient, patient_id)

    if not patient:
        return jsonify({"error":"Patient not found"}),404

    data = request.get_json()

    patient.fullname = data.get("fullname", patient.fullname)
    patient.email = data.get("email", patient.email)
    patient.contact = data.get("contact", patient.contact)
    patient.age = data.get("age", patient.age)

    if data.get("password"):
        patient.password = data["password"]

    db.session.commit()

    return jsonify({
        "message":"Profile updated successfully"
    })

# View own medical history
@routes_bp.get("/api/patient/history")
@require_role("Patient")
def patient_view_history():

    patient_id = session.get("user_id")

    patient = db.session.get(Patient,patient_id)

    if not patient:
        return jsonify({"error":"Patient not found"}),404

    histories = History.query.filter_by(
        patient_id=patient_id
    ).order_by(History.visit_no).all()

    history_list = []

    for h in histories:

        doctor = h.doctor

        department = None

        if doctor and doctor.departments:
            department = doctor.departments[0].name

        history_list.append({

            "visit_no":h.visit_no,
            "visit_date":str(h.visit_date),
            "doctor":doctor.name if doctor else "N/A",
            "department":department if department else "N/A",
            "visit_type":h.visit_type,
            "tests_done":h.tests_done,
            "diagnosis":h.diagnosis,
            "prescription":h.prescription,
            "medicines":h.medicines,

        })

    return jsonify({

        "patient":{
            "id":patient.id,
            "fullname":patient.fullname,
            "email":patient.email,
            "age":patient.age,
            "gender":patient.gender,
            "contact":patient.contact,
        },

        "histories":history_list

    })

# Search for Doctors
@routes_bp.get("/api/patient/doctors/search")
@require_role("Patient")
@cache.cached(timeout=10)
def search_doctors():

    query = request.args.get("query","").strip()

    if not query:

        doctors = Doctor.query.filter_by(is_active=True).all()

    else:

        doctors = Doctor.query.filter(
            or_(
                Doctor.name.ilike(f"%{query}%"),
                Doctor.departments.any(Department.name.ilike(f"%{query}%"))
            ),
            Doctor.is_active == True
        ).all()

    return jsonify({

        "doctors":[
            {
                "id":d.id,
                "name":d.name,
                "email":d.email,
                "contact":d.contact,
                "experience":d.experience,
                "department":d.departments[0].name if d.departments else "N/A"
            }
            for d in doctors
        ]

    })

# View Department Details
@routes_bp.get("/api/patient/departments/<int:id>")
@require_role("Patient")
@cache.cached(timeout=10)
def department_details(id):

    department = db.session.get(Department,id)

    if not department:
        return jsonify({"error":"Department not found"}),404

    return jsonify({

        "department":{
            "id":department.id,
            "name":department.name,
            "description":department.description
        },

        "doctors":[
            {
                "id":d.id,
                "name":d.name,
                "email":d.email,
                "contact":d.contact,
                "experience":d.experience
            }
            for d in department.doctors if d.is_active
        ]

    })

# View Doctor Details
@routes_bp.get("/api/patient/doctors/<int:id>")
@require_role("Patient")
def patient_view_doctor(id):

    doctor = db.session.get(Doctor, id)

    if not doctor or not doctor.is_active:
        return jsonify({"error":"Doctor not found"}),404

    return jsonify({

        "doctor":{
            "id":doctor.id,
            "name":doctor.name,
            "email":doctor.email,
            "contact":doctor.contact,
            "experience":doctor.experience,
            "department":doctor.departments[0].name if doctor.departments else "N/A"
        }

    })

# Get Doctor Availability
@routes_bp.get("/api/patient/doctors/<int:id>/availability")
@require_role("Patient")
def patient_get_doctor_availability(id):

    doctor = db.session.get(Doctor, id)

    if not doctor:
        return jsonify({"error":"Doctor not found"}),404

    today = datetime.now(timezone.utc).date()
    next7 = [today + timedelta(days=i) for i in range(7)]

    availabilities = Availability.query.filter(
        Availability.doctor_id == id,
        Availability.date.in_(next7)
    ).all()

    available_days = []

    for a in availabilities:

        available_days.append({
            "date":str(a.date),
            "morning_slot":a.morning_slot,
            "evening_slot":a.evening_slot
        })

    return jsonify({
        "doctor":doctor.name,
        "availability":available_days
    })

# Book Appointment
@routes_bp.post("/api/patient/appointments/book")
@require_role("Patient")
def book_appointment():

    patient_id = session.get("user_id")

    data = request.get_json()

    doctor_id = data.get("doctor_id")
    date_str = data.get("date")
    slot = data.get("slot")

    if not doctor_id or not date_str or not slot:
        return jsonify({"error":"Missing required fields"}),400

    doctor_id = int(doctor_id)

    doctor = db.session.get(Doctor, doctor_id)

    if not doctor or not doctor.is_active:
        return jsonify({"error":"Doctor not found"}),404

    try:
        appointment_date = datetime.strptime(date_str,"%Y-%m-%d").date()
    except:
        return jsonify({"error":"Invalid date"}),400


    availability = Availability.query.filter_by(
        doctor_id=doctor_id,
        date=appointment_date
    ).first()

    if not availability:
        return jsonify({"error":"No availability for this date"}),400


    if slot == "morning":
        time_range = availability.morning_slot

    elif slot == "evening":
        time_range = availability.evening_slot

    else:
        return jsonify({"error":"Invalid slot"}),400


    if time_range == "00:00 - 00:00":
        return jsonify({"error":"Slot not available"}),400


    start_time = time_range.split("-")[0].strip()

    appointment_time = datetime.strptime(start_time,"%H:%M").time()


    # Prevent doctor double booking
    doctor_conflict = Appointment.query.filter(
        Appointment.doctor_id == doctor_id,
        Appointment.date == appointment_date,
        Appointment.time == appointment_time,
        Appointment.status == "Scheduled"
    ).first()

    if doctor_conflict:
        return jsonify({"error":"Slot already booked"}),400


    # Prevent patient double booking
    patient_conflict = Appointment.query.filter(
        Appointment.patient_id == patient_id,
        Appointment.date == appointment_date,
        Appointment.time == appointment_time,
        Appointment.status == "Scheduled"
    ).first()

    if patient_conflict:
        return jsonify({"error":"You already have an appointment at this time"}),400


    appointment = Appointment(
        patient_id = patient_id,
        doctor_id = doctor_id,
        date = appointment_date,
        time = appointment_time,
        status = "Scheduled"
    )

    db.session.add(appointment)
    db.session.commit()

    return jsonify({
        "message":"Appointment booked successfully"
    })

# Get own appointments
@routes_bp.get("/api/patient/appointments")
@require_role("Patient")
def get_patient_appointments():

    patient_id = session.get("user_id")

    appointments = Appointment.query.filter_by(
        patient_id=patient_id
    ).order_by(Appointment.date).all()

    return jsonify({

        "appointments":[
            {
                "id":a.id,
                "doctor":a.doctor.name if a.doctor else "N/A",
                "doctor_id":a.doctor.id if a.doctor else None,
                "department":a.doctor.departments[0].name if a.doctor and a.doctor.departments else "N/A",
                "date":str(a.date),
                "time":str(a.time),
                "status":a.status
            }
            for a in appointments
        ]

    })

# Reschedule appointment
@routes_bp.put("/api/patient/appointments/<int:id>/reschedule")
@require_role("Patient")
def reschedule_appointment(id):

    patient_id = session.get("user_id")

    appointment = db.session.get(Appointment,id)

    if not appointment:
        return jsonify({"error":"Appointment not found"}),404

    if appointment.patient_id != patient_id:
        return jsonify({"error":"Unauthorized"}),403

    data = request.get_json()

    new_date_str = data.get("date")
    slot = data.get("slot")

    try:
        new_date = datetime.strptime(new_date_str,"%Y-%m-%d").date()
    except:
        return jsonify({"error":"Invalid date"}),400

    availability = Availability.query.filter_by(
        doctor_id=appointment.doctor_id,
        date=new_date
    ).first()

    if not availability:
        return jsonify({"error":"Doctor not available on this date"}),400

    if slot == "morning":
        time_range = availability.morning_slot
    elif slot == "evening":
        time_range = availability.evening_slot
    else:
        return jsonify({"error":"Invalid slot"}),400

    if time_range == "00:00 - 00:00":
        return jsonify({"error":"Slot not available"}),400

    start_time = time_range.split("-")[0].strip()

    new_time = datetime.strptime(start_time,"%H:%M").time()

    # Doctor conflict
    doctor_conflict = Appointment.query.filter(
        Appointment.doctor_id == appointment.doctor_id,
        Appointment.date == new_date,
        Appointment.time == new_time,
        Appointment.status == "Scheduled"
    ).first()

    if doctor_conflict and doctor_conflict.id != id:
        return jsonify({"error":"Slot already booked"}),400

    # Patient conflict
    patient_conflict = Appointment.query.filter(
        Appointment.patient_id == patient_id,
        Appointment.date == new_date,
        Appointment.time == new_time,
        Appointment.status == "Scheduled"
    ).first()

    if patient_conflict and patient_conflict.id != id:
        return jsonify({"error":"You already have an appointment at this time"}),400


    appointment.date = new_date
    appointment.time = new_time

    db.session.commit()

    return jsonify({
        "message":"Appointment rescheduled successfully"
    })

# Cancel appointment
@routes_bp.post("/api/patient/appointments/<int:id>/cancel")
@require_role("Patient")
def cancel_patient_appointment(id):

    patient_id = session.get("user_id")

    appointment = db.session.get(Appointment,id)

    if not appointment:
        return jsonify({"error":"Appointment not found"}),404

    if appointment.patient_id != patient_id:
        return jsonify({"error":"Unauthorized"}),403

    appointment.status = "Cancelled"

    db.session.commit()

    return jsonify({
        "message":"Appointment cancelled successfully"
    })

# Patient - Appointment History
@routes_bp.get("/api/patient/appointments/<int:id>/history")
@require_role("Patient")
def patient_appointment_history(id):

    appointment = db.session.get(Appointment, id)
    if not appointment:
        return jsonify({"error": "Appointment not found"}), 404

    histories = History.query.filter_by(
        appointment_id=id
    ).order_by(History.visit_no).all()

    history_list = []

    for h in histories:
        doctor = h.doctor

        department = "N/A"
        if doctor and doctor.departments:
            department = doctor.departments[0].name

        history_list.append({
            "visit_no": h.visit_no,
            "visit_date": h.visit_date.strftime("%Y-%m-%d") if h.visit_date else "N/A",
            "doctor": doctor.name if doctor else "N/A",
            "department": department,
            "visit_type": h.visit_type,
            "tests_done": h.tests_done,
            "diagnosis": h.diagnosis,
            "prescription": h.prescription,
            "medicines": h.medicines,
        })

    return jsonify({"histories": history_list})

# Logout
@routes_bp.get("/api/logout")
def logout():

    session.clear()

    response = make_response(jsonify({"message": "Logged out"}))

    response.delete_cookie("session")

    return response



# For CSV export
@routes_bp.post("/api/patient/export")
@require_role("Patient")
def export_data():

    patient_id = session.get("user_id")

    export_patient_csv.delay(patient_id)

    return jsonify({
        "message": "CSV export started. You will receive an email once it's ready."
    })


# =================================================
# ADMIN JOB TRIGGER ENDPOINTS (For Manual Testing)
# =================================================

# Manually trigger daily reminders (Admin only)
@routes_bp.post("/api/admin/jobs/send-daily-reminders")
@require_role("Admin")
def trigger_daily_reminders():
    """Manually trigger the daily reminder job"""
    task = send_daily_reminders.delay()
    return jsonify({
        "message": "Daily reminder job started",
        "task_id": task.id
    })


# Manually trigger monthly reports (Admin only)
@routes_bp.post("/api/admin/jobs/send-monthly-reports")
@require_role("Admin")
def trigger_monthly_reports():
    """Manually trigger the monthly report job"""
    task = send_monthly_reports.delay()
    return jsonify({
        "message": "Monthly report job started",
        "task_id": task.id
    })


# =================================================
# CACHE MANAGEMENT ENDPOINTS
# =================================================

# Clear all cache (Admin only)
@routes_bp.post("/api/admin/cache/clear")
@require_role("Admin")
def clear_cache():
    """Clear all cached data"""
    try:
        cache.clear()
        return jsonify({"message": "Cache cleared successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Health check endpoint
@routes_bp.get("/api/health")
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "message": "Hospital Management System is running"
    })


# Keep this function but move the import inside:
# @auth_bp.get('/celery')
# def celery():
#     from backend.app_celery.tasks import add  # Import inside function
#     task = add.delay(10, 20)
#     return {'task_id': task.id}
