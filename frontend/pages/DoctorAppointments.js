Vue.component("doctor-appointments",{

template:`

<div>

<doctor-navbar></doctor-navbar>

<div class="container mt-4">

<h2 class="mb-4">My Appointments</h2>

<!-- UPCOMING -->

<h5>Upcoming Appointments</h5>

<table class="table table-bordered mb-4">

<thead>
<tr>
<th>ID</th>
<th>Patient</th>
<th>Patient History</th>
<th>Date</th>
<th>Time</th>
<th>Status</th>
<th>Actions</th>
</tr>
</thead>

<tbody>

<tr v-for="a in upcomingAppointments" :key="a.id">

<td>{{a.id}}</td>
<td>{{a.patient}}</td>
<td>
<router-link
:to="'/doctor/patient-history/' + a.patient_id"
class="btn btn-outline-info btn-sm">
View
</router-link>
</td>
<td>{{a.date}}</td>
<td>{{a.time}}</td>

<td>
<span class="badge bg-warning">
{{a.status}}
</span>
</td>

<td>

<router-link
:to="'/doctor/provide-diagnosis/' + a.id"
class="btn btn-sm btn-primary me-2">
Add Diagnosis
</router-link>

<button
class="btn btn-sm btn-success me-2"
@click="completeAppointment(a.id)">
Complete
</button>

<button
class="btn btn-sm btn-danger"
@click="cancelAppointment(a.id)">
Cancel
</button>

</td>

</tr>

<tr v-if="!upcomingAppointments.length">
<td colspan="6" class="text-center">
No upcoming appointments
</td>
</tr>

</tbody>

</table>


<!-- COMPLETED -->

<h5>Completed Appointments</h5>

<table class="table table-bordered mb-4">

<thead>
<tr>
<th>ID</th>
<th>Patient</th>
<th>Date</th>
<th>Time</th>
<th>Status</th>
<th>Appointment History</th>
</tr>
</thead>

<tbody>

<tr v-for="a in completedAppointments" :key="a.id">

<td>{{a.id}}</td>
<td>{{a.patient}}</td>
<td>{{a.date}}</td>
<td>{{a.time}}</td>

<td>
<span class="badge bg-success">
{{a.status}}
</span>
</td>

<td>
<router-link
:to="'/doctor/appointment-history/' + a.id"
class="btn btn-info btn-sm">
View
</router-link>
</td>

</tr>

<tr v-if="!completedAppointments.length">
<td colspan="5" class="text-center">
No completed appointments
</td>
</tr>

</tbody>

</table>


<!-- CANCELLED -->

<h5>Cancelled Appointments</h5>

<table class="table table-bordered">

<thead>
<tr>
<th>ID</th>
<th>Patient</th>
<th>Date</th>
<th>Time</th>
<th>Status</th>
</tr>
</thead>

<tbody>

<tr v-for="a in cancelledAppointments" :key="a.id">

<td>{{a.id}}</td>
<td>{{a.patient}}</td>
<td>{{a.date}}</td>
<td>{{a.time}}</td>

<td>
<span class="badge bg-danger">
{{a.status}}
</span>
</td>

</tr>

<tr v-if="!cancelledAppointments.length">
<td colspan="5" class="text-center">
No cancelled appointments
</td>
</tr>

</tbody>

</table>

<router-link to="/doctor-dashboard" class="btn btn-secondary">
Back to Dashboard
</router-link>

</div>

</div>

`,

data(){
return{

upcomingAppointments:[],
completedAppointments:[],
cancelledAppointments:[]

}
},

mounted(){
this.loadAppointments()
},

methods:{

async loadAppointments(){

try{

const res = await fetch("/api/doctor/dashboard")
const data = await res.json()

this.upcomingAppointments = data.upcoming_appointments || []
this.completedAppointments = data.completed_appointments || []
this.cancelledAppointments = data.cancelled_appointments || []

}catch(err){

console.error("Failed to load appointments",err)

}

},

async completeAppointment(id){

const res = await fetch("/api/doctor/appointments/"+id+"/complete",{
method:"POST"
})

const data = await res.json()

alert(data.message || data.error)

this.loadAppointments()

},

async cancelAppointment(id){

if(!confirm("Cancel appointment?")) return

const res = await fetch("/api/doctor/appointments/"+id+"/cancel",{
method:"POST"
})

const data = await res.json()

alert(data.message || data.error)

this.loadAppointments()

}

}

})