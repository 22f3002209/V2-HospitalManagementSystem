Vue.component("patient-appointments",{

template:`
<div>

<patient-navbar></patient-navbar>

<div class="container mt-4">

<h2>My Appointments</h2>

<table class="table table-bordered">

<thead>

<tr>
<th>Doctor</th>
<th>Department</th>
<th>Date</th>
<th>Time</th>
<th>Status</th>
<th>Actions</th>
</tr>

</thead>

<tbody>

<tr v-for="a in appointments" :key="a.id">

<td>{{a.doctor}}</td>
<td>{{a.department}}</td>
<td>{{ formatDate(a.date) }}</td>
<td>{{ formatTime(a.time) }}</td>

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
v-if="a.status === 'Scheduled'"
class="btn btn-sm btn-warning me-2"
@click="reschedule(a.id)">
Reschedule
</button>

<button
v-if="a.status === 'Scheduled'"
class="btn btn-sm btn-danger"
@click="cancel(a.id)">
Cancel
</button>

</td>

</tr>

<tr v-if="appointments.length === 0">
<td colspan="6" class="text-center">
No appointments found
</td>
</tr>

</tbody>

</table>

<a href="#/patient-dashboard" class="btn btn-secondary">
Back to Dashboard
</a>

</div>

</div>
`,

data(){
return{
appointments:[]
}
},

mounted(){
this.loadAppointments()
},

methods:{

formatDate(date){
return new Date(date).toLocaleDateString()
},

formatTime(time){
return time ? time.slice(0,5) : ""
},

async loadAppointments(){

try{

const res = await fetch("/api/patient/appointments")

const data = await res.json()

this.appointments = data.appointments || []

}
catch(err){

console.error("Failed to load appointments:",err)

}

},

reschedule(id){

this.$router.push("/patient/reschedule-appointment/" + id)

},

async cancel(id){

if(!confirm("Cancel appointment?")) return

try{

const res = await fetch("/api/patient/appointments/"+id+"/cancel",{
method:"POST"
})

const data = await res.json()

alert(data.message || data.error)

this.loadAppointments()

}
catch(err){

console.error("Cancel failed:",err)

}

}

}

})