from .extensions import db
from datetime import datetime


# Admin Model

class Admin(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password = db.Column(db.String(150), nullable=False)

# Association Table (Many-to-Many)
doctor_department = db.Table(
    'doctor_department',
    db.Column('doctor_id', db.Integer, db.ForeignKey('doctor.id', ondelete='CASCADE'), primary_key=True),
    db.Column('department_id', db.Integer, db.ForeignKey('department.id', ondelete='CASCADE'), primary_key=True)
)


# Doctor Model
class Doctor(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    contact = db.Column(db.String(15), nullable=False)
    experience = db.Column(db.Integer, nullable=False)
    password = db.Column(db.String(150), nullable=False)
    is_active = db.Column(db.Boolean, default=True)

    # Many-to-Many with Department
    departments = db.relationship('Department', secondary=doctor_department, back_populates='doctors')

    # One-to-Many relationships
    appointments = db.relationship('Appointment', backref='doctor', cascade='all, delete-orphan', passive_deletes=True)
    availabilities = db.relationship('Availability', backref='doctor', cascade='all, delete-orphan', passive_deletes=True)
    histories = db.relationship('History', backref='doctor', cascade='all, delete-orphan', passive_deletes=True)


# Patient Model
class Patient(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    fullname = db.Column(db.String(150), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    gender = db.Column(db.String(10), nullable=False)
    contact = db.Column(db.String(15), nullable=False)
    age = db.Column(db.Integer, nullable=False)
    password = db.Column(db.String(150), nullable=False)
    is_active = db.Column(db.Boolean, default=True)

    # One-to-Many relationships
    appointments = db.relationship('Appointment', backref='patient', cascade='all, delete-orphan', passive_deletes=True)
    histories = db.relationship('History', backref='patient', cascade='all, delete-orphan', passive_deletes=True)


# Department Model

class Department(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), unique=True, nullable=False)
    description = db.Column(db.Text, nullable=False)
    doctors = db.relationship('Doctor', secondary=doctor_department, back_populates='departments')


# Appointment Model

class Appointment(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    patient_id = db.Column(db.Integer, db.ForeignKey('patient.id', ondelete='CASCADE'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctor.id', ondelete='CASCADE'), nullable=False)

    date = db.Column(db.Date, nullable=False)
    time = db.Column(db.Time, nullable=False)

    status = db.Column(db.String(20), default='Scheduled')  # Booked, Completed, Cancelled

    # One-to-One with Treatment
    treatment = db.relationship('Treatment', backref='appointment', uselist=False, cascade='all, delete-orphan', passive_deletes=True)

    # One-to-Many with History
    histories = db.relationship('History', backref='appointment', cascade='all, delete-orphan', passive_deletes=True)


# Treatment Model (One-to-One with Appointment)

class Treatment(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    appointment_id = db.Column(
        db.Integer,
        db.ForeignKey('appointment.id', ondelete='CASCADE'),
        nullable=False,
        unique=True
    )

    diagnosis = db.Column(db.Text)
    prescription = db.Column(db.Text)
    notes = db.Column(db.Text)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)


# Availability Model

class Availability(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    doctor_id = db.Column(db.Integer, db.ForeignKey('doctor.id', ondelete='CASCADE'), nullable=False)
    date = db.Column(db.Date, nullable=False)

    morning_slot = db.Column(db.String(30))
    evening_slot = db.Column(db.String(30))

    __table_args__ = (db.UniqueConstraint('doctor_id', 'date', name='unique_doctor_date'),)


# History Model

class History(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    visit_no = db.Column(db.Integer, nullable=False)
    visit_date = db.Column(db.Date, default=datetime.utcnow)
    visit_type = db.Column(db.String(100), nullable=False)

    tests_done = db.Column(db.String(200))
    diagnosis = db.Column(db.String(200))
    prescription = db.Column(db.String(200))
    medicines = db.Column(db.String(200))

    patient_id = db.Column(db.Integer, db.ForeignKey('patient.id', ondelete='CASCADE'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctor.id', ondelete='CASCADE'), nullable=False)
    appointment_id = db.Column(db.Integer, db.ForeignKey('appointment.id', ondelete='CASCADE'), nullable=False)