Vue.component("admin-patient-history", {

template: `

<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<h2>Patient Medical History</h2>

<div v-if="patient">

<div class="card mb-3">

<div class="card-body">

<h5>{{patient.fullname}}</h5>

<p class="mb-1"><strong>Email:</strong> {{patient.email}}</p>
<p class="mb-1"><strong>Contact:</strong> {{patient.contact}}</p>
<p class="mb-1"><strong>Age:</strong> {{patient.age}}</p>
<p class="mb-0"><strong>Gender:</strong> {{patient.gender}}</p>

</div>

</div>

</div>


<h4 class="mt-4">Visit History</h4>

<div class="table-responsive">

<table class="table table-bordered table-sm">

<thead>

<tr>
<th>Visit No</th>
<th>Date</th>
<th>Doctor</th>
<th>Department</th>
<th>Visit Type</th>
<th>Tests</th>
<th>Diagnosis</th>
<th>Prescription</th>
<th>Medicines</th>
</tr>

</thead>

<tbody>

<tr v-if="!histories.length">

<td colspan="9" class="text-center text-muted">
No medical history available
</td>

</tr>

<tr v-for="h in histories" :key="h.visit_no">

<td>{{h.visit_no}}</td>
<td>{{h.visit_date}}</td>
<td>Dr. {{h.doctor_name}}</td>
<td>{{h.department}}</td>
<td>{{h.visit_type}}</td>
<td>{{h.tests_done}}</td>
<td>{{h.diagnosis}}</td>
<td>{{h.prescription}}</td>
<td>{{h.medicines}}</td>

</tr>

</tbody>

</table>

</div>

<a href="#/admin/patients" class="btn btn-secondary mt-3">
Back to Patients
</a>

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

async loadHistory(){

try{

const id = this.$route.params.id

const res = await fetch("/api/admin/patients/" + id + "/history")

if(!res.ok){
throw new Error("Server error")
}

const data = await res.json()

this.patient = data.patient || {}
this.histories = data.histories || []

}
catch(err){

console.error("Failed to load patient history", err)

}

}

}

})