Vue.component("admin-dashboard", {
template: `
<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<!-- Heading + search -->

<div class="d-flex justify-content-between align-items-center mb-3">

<h2>Welcome Admin!</h2>

<form class="d-flex" @submit.prevent="searchData">

<input v-model="searchQuery"
class="form-control me-2"
type="search"
placeholder="doctor, patient, department...">

<button class="btn btn-outline-light btn-sm" type="submit">
Search
</button>

</form>

</div>


<!-- Summary Cards -->

<div class="row mb-4">

<div class="col-sm-3">
<div class="card text-center">
<div class="card-body">
<h5 class="card-title">Departments</h5>
<p class="card-text fs-4">{{ department_count }}</p>
<a href="#/admin/departments" class="btn btn-sm btn-primary">
Manage
</a>
</div>
</div>
</div>

<div class="col-sm-3">
<div class="card text-center">
<div class="card-body">
<h5 class="card-title">Doctors</h5>
<p class="card-text fs-4">{{ doctor_count }}</p>
<a href="#/admin/doctors" class="btn btn-sm btn-primary">
Manage
</a>
</div>
</div>
</div>

<div class="col-sm-3">
<div class="card text-center">
<div class="card-body">
<h5 class="card-title">Patients</h5>
<p class="card-text fs-4">{{ patient_count }}</p>
<a href="#/admin/patients" class="btn btn-sm btn-primary">
Manage
</a>
</div>
</div>
</div>

<div class="col-sm-3">
<div class="card text-center">
<div class="card-body">
<h5 class="card-title">Appointments</h5>
<p class="card-text fs-4">{{ appointment_count }}</p>
<a href="#/admin/appointments" class="btn btn-sm btn-primary">
Manage
</a>
</div>
</div>
</div>

</div>


<!-- Registered Departments -->

<div class="card mb-3">

<div class="card-header">
<strong>Registered Departments</strong>
</div>

<div class="card-body">

<div v-if="hasDepartments">

<div class="list-group">

<div class="list-group-item"
v-for="d in departments"
:key="d.id">

<strong>{{ d.name }}</strong>

<br>

<small class="text-muted">
{{ d.description || 'No description' }}
</small>

</div>

</div>

</div>

<p v-else class="text-muted">
No departments created yet.
</p>

</div>

</div>


<!-- Registered Doctors -->

<div class="card mb-3">

<div class="card-header">
<strong>Registered Doctors</strong>
</div>

<div class="card-body">

<div v-if="hasDoctors">

<div class="list-group">

<div class="list-group-item d-flex justify-content-between align-items-center"
v-for="doc in doctors"
:key="doc.id">

<div>

<strong>Dr. {{ doc.name }}</strong><br>

<small class="text-muted">
{{ doc.department || 'N/A' }}
</small>

</div>

</div>

</div>

</div>

<p v-else class="text-muted">
No doctors registered yet.
</p>

</div>

</div>


<!-- Registered Patients -->

<div class="card mb-3">

<div class="card-header">
<strong>Registered Patients</strong>
</div>

<div class="card-body">

<div v-if="hasPatients">

<div class="list-group">

<div class="list-group-item"
v-for="p in patients"
:key="p.id">

<strong>{{ p.fullname }}</strong><br>

<small class="text-muted">
{{ p.email }}
</small>

</div>

</div>

</div>

<p v-else class="text-muted">
No patients registered yet.
</p>

</div>

</div>


<!-- Upcoming Appointments -->

<div class="card mb-3">

<div class="card-header">
<strong>Upcoming Appointments</strong>
</div>

<div class="card-body">

<div v-if="hasAppointments">

<div class="table-responsive">

<table class="table table-sm">

<thead>
<tr>
<th>#</th>
<th>Patient</th>
<th>Doctor</th>
<th>Date</th>
<th>Time</th>
</tr>
</thead>

<tbody>

<tr v-for="(a,index) in appointments" :key="a.id">

<td>{{ index + 1 }}</td>
<td>{{ a.patient }}</td>
<td>Dr. {{ a.doctor }}</td>
<td>{{ a.date }}</td>
<td>{{ a.time }}</td>

</tr>

</tbody>

</table>

</div>

</div>

<p v-else class="text-muted">
No upcoming appointments.
</p>

</div>

</div>

</div>

</div>
`,


data(){
  return {

    // search
    searchQuery: "",

    // dashboard counts
    department_count: 0,
    doctor_count: 0,
    patient_count: 0,
    appointment_count: 0,

    // lists
    departments: [],
    doctors: [],
    patients: [],
    appointments: []

  }
},

computed: {

  hasDepartments(){
    return this.departments.length > 0
  },

  hasDoctors(){
    return this.doctors.length > 0
  },

  hasPatients(){
    return this.patients.length > 0
  },

  hasAppointments(){
    return this.appointments.length > 0
  }

},

mounted() {

  // load dashboard when page opens
  this.loadDashboard()

},

methods: {

  async loadDashboard(){

    try{

      const res = await fetch("/api/admin/dashboard")

      const data = await res.json()

      // counts
      this.department_count = data.department_count || 0
      this.doctor_count = data.doctor_count || 0
      this.patient_count = data.patient_count || 0
      this.appointment_count = data.appointment_count || 0

      // lists
      this.departments = data.departments || []
      this.doctors = data.doctors || []
      this.patients = data.patients || []
      this.appointments = data.appointments || []

    }
    catch(error){

      console.error("Dashboard load failed:", error)

    }

  },

  searchData(){

    if(!this.searchQuery.trim()){
      return
    }

    window.router.push("/admin/search/" + this.searchQuery)

  } 

},

watch: {

  searchQuery(newVal){

    if(newVal.length > 50){
      alert("Search query too long")
      this.searchQuery = newVal.slice(0,50)
    }

  }

}
});