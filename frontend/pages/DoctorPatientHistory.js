Vue.component("doctor-patient-history", {

template:`

<div>

<doctor-navbar></doctor-navbar>

<div class="container mt-4">

<h2>Patient History</h2>

<div class="card mb-4">

<div class="card-body">

<p><strong>Name:</strong> {{ patient.fullname }}</p>
<p><strong>Email:</strong> {{ patient.email }}</p>
<p><strong>Contact:</strong> {{ patient.contact }}</p>
<p><strong>Age:</strong> {{ patient.age }}</p>
<p><strong>Gender:</strong> {{ patient.gender }}</p>


</div>

</div>

<div class="table-responsive">

<table class="table table-bordered table-striped">

<thead class="table-light">

<tr>
<th>Visit No</th>
<th>Visit Date</th>
<th>Doctor</th>
<th>Department</th>
<th>Visit Type</th>
<th>Tests Done</th>
<th>Diagnosis</th>
<th>Prescription</th>
<th>Medicines</th>
</tr>

</thead>

<tbody>

<tr v-for="h in histories" :key="h.visit_no">

<td>{{ h.visit_no }}</td>
<td>{{ formatDate(h.visit_date) }}</td>
<td>Dr. {{ h.doctor }}</td>
<td>{{ h.department }}</td>
<td>{{ h.visit_type }}</td>
<td>{{ h.tests_done }}</td>
<td>{{ h.diagnosis }}</td>
<td>{{ h.prescription }}</td>
<td>{{ h.medicines }}</td>

</tr>

<tr v-if="histories.length === 0">

<td colspan="9" class="text-center">
No patient history found.
</td>

</tr>

</tbody>

</table>

</div>

</div>

</div>

`,

data(){
return{

patient:{},
histories:[]

}
},

mounted(){
this.loadHistory()
},

methods:{

formatDate(date){

if(!date) return "N/A"

return new Date(date).toLocaleDateString()

},

async loadHistory(){

try{

const id = this.$route.params.id

const res = await fetch("/api/doctor/patients/" + id + "/history")

const data = await res.json()

this.patient = data.patient || {}
this.histories = data.histories || []

}
catch(err){

console.error("Failed to load patient history:", err)

}

}

}

});