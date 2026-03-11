Vue.component("patient-dashboard", {
template:`

<div>

<patient-navbar></patient-navbar>

<div class="container">

<h3>Hi, {{ patient.fullname }}!</h3>

<!-- Quick Stats -->

<div class="row mb-4">

<div class="col-md-4">

<div class="card text-center">

<div class="card-body">

<h5>Total Appointments</h5>

<h3>{{ appointments.length }}</h3>

</div>

</div>

</div>

</div>


<!-- Search Doctor Button -->

<div class="my-3">

<button
class="btn btn-primary"
@click="$router.push('/patient/search-doctors')">

Search for your doctor

</button>

</div>


<!-- CSV Export -->

<div class="my-3">

<button
class="btn btn-success"
@click="exportCSV">

Export My Treatment Data (CSV)

</button>

</div>


<!-- Departments -->

<h5 class="mt-4">Departments</h5>

<div>

<div
class="d-flex mb-2 align-items-center"
v-for="dept in departments"
:key="dept.id">

<span class="me-2">{{ dept.name }}</span>

<button
class="btn btn-outline-primary btn-sm"
@click="$router.push('/patient/department/'+dept.id)">

View Details

</button>

</div>

</div>


<!-- Upcoming Appointments -->

<h5 class="mt-4">Upcoming Appointments</h5>

<div class="table-responsive mb-2">

<table class="table table-sm table-bordered align-middle">

<thead>

<tr>
<th>Sr No.</th>
<th>Doctor</th>
<th>Dept</th>
<th>Date</th>
<th>Time</th>
<th>Actions</th>
</tr>

</thead>

<tbody>

<tr
v-for="(appt,index) in upcomingAppointments"
:key="appt.id">

<td>{{index+1}}</td>

<td>{{appt.doctor_name}}</td>

<td>{{appt.department}}</td>

<td>{{appt.date}}</td>

<td>{{appt.time}}</td>

<td>

<button
class="btn btn-primary btn-sm me-2"
@click="$router.push('/patient/reschedule-appointment/'+appt.id)">
Reschedule
</button>

<button
class="btn btn-danger btn-sm"
@click="cancelAppointment(appt.id)">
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

</div>


<!-- Completed -->

<h5 class="mt-4">Completed Appointments</h5>

<div class="table-responsive mb-2">

<table class="table table-sm table-bordered">

<thead>

<tr>
<th>Sr No.</th>
<th>Doctor</th>
<th>Dept</th>
<th>Date</th>
<th>Time</th>
<th>Appointment History</th>
</tr>

</thead>

<tbody>

<tr
v-for="(appt,index) in completedAppointments"
:key="appt.id">

<td>{{index+1}}</td>
<td>{{appt.doctor_name}}</td>
<td>{{appt.department}}</td>
<td>{{appt.date}}</td>
<td>{{appt.time}}</td>

<td>

<router-link
:to="'/patient/appointment-history/' + appt.id"
class="btn btn-secondary btn-sm">

View History

</router-link>

</td>

</tr>

<tr v-if="!completedAppointments.length">

<td colspan="6" class="text-center">
No completed appointments
</td>

</tr>

</tbody>

</table>

</div>


<!-- Cancelled -->

<h5 class="mt-4">Cancelled Appointments</h5>

<div class="table-responsive mb-4">

<table class="table table-sm table-bordered">

<thead>

<tr>
<th>Sr No.</th>
<th>Doctor</th>
<th>Dept</th>
<th>Date</th>
<th>Time</th>
</tr>

</thead>

<tbody>

<tr
v-for="(appt,index) in cancelledAppointments"
:key="appt.id">

<td>{{index+1}}</td>
<td>{{appt.doctor_name}}</td>
<td>{{appt.department}}</td>
<td>{{appt.date}}</td>
<td>{{appt.time}}</td>

</tr>

<tr v-if="!cancelledAppointments.length">

<td colspan="5" class="text-center">
No cancelled appointments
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

patient:{},

departments:[],

appointments:[],

upcomingAppointments:[],
completedAppointments:[],
cancelledAppointments:[]

};
},

mounted(){
this.loadPatientDashboard();
},

methods:{

async loadPatientDashboard(){

try{

const res = await fetch("/api/patient/dashboard");

const data = await res.json();

this.patient = data.patient || {};

this.departments = data.departments || [];

this.upcomingAppointments = data.upcoming_appointments || [];
this.completedAppointments = data.completed_appointments || [];
this.cancelledAppointments = data.cancelled_appointments || [];

this.appointments = [
...this.upcomingAppointments,
...this.completedAppointments,
...this.cancelledAppointments
];

}catch(err){

console.error("Dashboard load failed",err);

}

},

async cancelAppointment(id){

if(!confirm("Cancel this appointment?")) return;

try{

const res = await fetch("/api/patient/appointments/"+id+"/cancel",{
method:"POST"
});

if(!res.ok){
throw new Error("Cancel failed");
}

this.loadPatientDashboard();

}catch(err){

console.error("Cancel failed",err);

}

},

exportCSV(){

fetch("/api/patient/export",{
method:"POST"
})
.then(res=>res.json())
.then(data=>{
alert(data.message)
})

}

}

});