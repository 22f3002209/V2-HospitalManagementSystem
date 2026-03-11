Vue.component('doctor-dashboard', {

template: `
<div>

<doctor-navbar></doctor-navbar>

<div class="container mt-4">

  <h3 class="mt-3 mb-4">
    Welcome Dr. {{ doctor.name }}!
  </h3>

  <p>
    <strong>Department:</strong>
    {{ doctor.department || 'N/A' }}
  </p>

<!-- COUNTS -->
<div class="row mb-4">

<div class="col-md-4">
<div class="card text-center">
<div class="card-body">
<h5>Upcoming</h5>
<h3>{{ upcomingAppointments.length }}</h3>
</div>
</div>
</div>

<div class="col-md-4">
<div class="card text-center">
<div class="card-body">
<h5>Completed</h5>
<h3>{{ completedAppointments.length }}</h3>
</div>
</div>
</div>

<div class="col-md-4">
<div class="card text-center">
<div class="card-body">
<h5>Cancelled</h5>
<h3>{{ cancelledAppointments.length }}</h3>
</div>
</div>
</div>

</div>

  <!-- Upcoming Appointments -->
  <h5>Upcoming Appointments</h5>

  <div class="table-responsive mb-4">

    <table class="table table-sm table-bordered align-middle">

      <thead class="table-light">
        <tr>
          <th>Sr No.</th>
          <th>Patient Name</th>
          <th>Patient History</th>
          <th>Date</th>
          <th>Time</th>
          <th>Actions</th>
        </tr>
      </thead>

      <tbody>

        <tr v-for="(appt,index) in upcomingAppointments" :key="appt.id">

          <td>{{ index + 1 }}</td>

          <td>{{ appt.patient }}</td>

          <td>
            <router-link
              :to="'/doctor/patient-history/' + appt.patient_id"
              class="btn btn-outline-info btn-sm">
              view
            </router-link>
          </td>

          <td>{{ appt.date }}</td>

          <td>{{ appt.time }}</td>

          <td>

          <router-link
            :to="'/doctor/provide-diagnosis/' + appt.id"
            class="btn btn-primary btn-sm">
            Provide Diagnosis
          </router-link>

            <button
              class="btn btn-success btn-sm"
              :disabled="loading"
              @click="markCompleted(appt.id)">
              Mark as Completed
            </button>

            <button
              class="btn btn-danger btn-sm"
              :disabled="loading"
              @click="cancelAppointment(appt.id)">
              Cancel
            </button>

          </td>

        </tr>

        <tr v-if="!upcomingAppointments.length">
          <td colspan="6" class="text-center">
            No upcoming appointments.
          </td>
        </tr>

      </tbody>

    </table>

  </div>



  <!-- Assigned Patients -->
  <h5>Assigned Patients</h5>

  <div class="table-responsive mb-4">

    <table class="table table-bordered table-sm align-middle">

      <thead>
        <tr>
          <th>Patient Name</th>
          <th>Patient Email</th>
          <th>Patient Age</th>
        </tr>
      </thead>

      <tbody>

        <tr v-for="patient in assignedPatients" :key="patient.id">

          <td>{{ patient.fullname }}</td>

          <td>{{ patient.email }}</td>

          <td>{{ patient.age }}</td>

        </tr>

        <tr v-if="!assignedPatients.length">
          <td colspan="3" class="text-center">
            No assigned patients.
          </td>
        </tr>

      </tbody>

    </table>

  </div>

</div>

</div>
`,

data() {

  return {

    doctor: {},

    appointments : [],
    upcomingAppointments: [],
    completedAppointments: [],
    cancelledAppointments: [],

    assignedPatients: []

  }

},

computed: {

},

mounted() {

  this.loadDoctorDashboard()

},

methods: {

  async loadDoctorDashboard(){

    try{

      const response = await fetch("/api/doctor/dashboard")

      const data = await response.json()

      this.doctor = data.doctor || {}

      this.upcomingAppointments = data.upcoming_appointments || []
      this.completedAppointments = data.completed_appointments || []
      this.cancelledAppointments = data.cancelled_appointments || []

      this.assignedPatients = data.assigned_patients || []

    }
    catch(error){

      console.error("Failed to load doctor dashboard:", error)

    }

  },


async markCompleted(id){

  try{

    const res = await fetch("/api/doctor/appointments/" + id + "/complete", {
      method:"POST"
    })

    const data = await res.json()

    alert(data.message || data.error)

    this.loadDoctorDashboard()

  }
  catch(error){

    console.error("Failed to mark appointment completed:", error)

  }

},


async cancelAppointment(id){

  if(!confirm("Cancel this appointment?")) return


  try{

    const res = await fetch("/api/doctor/appointments/" + id + "/cancel", {
      method:"POST"
    })

    const data = await res.json()

    alert(data.message || data.error)

    this.loadDoctorDashboard()

  }
  catch(error){

    console.error("Failed to cancel appointment:", error)

  }

}

}
});