Vue.component("admin-appointments",{

template:`

<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<h2 class="mb-4">Manage Appointments</h2>

<!-- Upcoming -->

<div class="card mb-4">

<div class="card-header">
<strong>Upcoming Appointments</strong>
</div>

<div class="card-body">

<table class="table table-bordered table-sm">

<thead>
<tr>
<th>ID</th>
<th>Patient</th>
<th>Doctor</th>
<th>Department</th>
<th>Date</th>
<th>Time</th>
<th>Status</th>
<th>Action</th>
</tr>
</thead>

<tbody>

<tr v-if="!upcoming.length">
<td colspan="8" class="text-center text-muted">
No upcoming appointments
</td>
</tr>

<tr v-for="a in upcoming" :key="a.id">

<td>{{a.id}}</td>
<td>{{a.patient}}</td>
<td>Dr. {{a.doctor}}</td>
<td>{{a.department}}</td>
<td>{{a.date}}</td>
<td>{{a.time}}</td>
<td>
<span
class="badge"
:class="{
'bg-warning': a.status === 'Scheduled',
'bg-success': a.status === 'Completed',
'bg-danger': a.status === 'Cancelled'
}">
{{a.status}}
</span>
</td>

<td>

<button
class="btn btn-sm btn-info"
@click="$router.push('/admin/patient-history/'+a.patient_id)">
History
</button>

</td>

</tr>

</tbody>

</table>

</div>

</div>


<!-- Past -->

<div class="card">

<div class="card-header">
<strong>Past Appointments</strong>
</div>

<div class="card-body">

<table class="table table-bordered table-sm">

<thead>
<tr>
<th>ID</th>
<th>Patient</th>
<th>Doctor</th>
<th>Date</th>
<th>Time</th>
<th>Status</th>
<th>View</th>
</tr>
</thead>

<tbody>

<tr v-if="!past.length">
<td colspan="7" class="text-center text-muted">
No past appointments
</td>
</tr>

<tr v-for="a in past" :key="a.id">

<td>{{a.id}}</td>
<td>{{a.patient}}</td>
<td>Dr. {{a.doctor}}</td>
<td>{{a.date}}</td>
<td>{{a.time}}</td>
<td>{{a.status}}</td>
<td>

<router-link
v-if="a.status === 'Completed'"
:to="'/admin/appointment-history/' + a.id"
class="btn btn-info btn-sm">
View
</router-link>

<span
v-else
class="badge bg-danger">
No History
</span>

</td>

</tr>

</tbody>

</table>

</div>

</div>

<a href="#/admin-dashboard"
class="btn btn-secondary mt-3">
Back to Dashboard
</a>

</div>

</div>

`,

data(){
return{

upcoming:[],
past:[]

}
},

mounted(){
this.loadAppointments()
},

methods:{

async loadAppointments(){

try{

const res = await fetch("/api/admin/appointments")

const data = await res.json()

this.upcoming = data.upcoming || []
this.past = data.past || []

}catch(err){

console.error("Failed to load appointments",err)

}

}

}

})