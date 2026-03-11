Vue.component("admin-view-patient",{

template:`

<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<h2 class="mb-3">Patient Profile</h2>

<div class="card mb-4">

<div class="card-body">

<p><strong>Name:</strong> {{patient.fullname}}</p>
<p><strong>Email:</strong> {{patient.email}}</p>
<p><strong>Contact:</strong> {{patient.contact}}</p>
<p><strong>Age:</strong> {{patient.age}}</p>
<p><strong>Gender:</strong> {{patient.gender}}</p>

</div>

</div>


<h3 class="mb-3">Medical History</h3>

<div class="table-responsive">

<table class="table table-bordered table-striped">

<thead class="table-light">

<tr>
<th>Visit</th>
<th>Doctor</th>
<th>Department</th>
<th>Visit Date</th>
<th>Visit Type</th>
<th>Diagnosis</th>
<th>Prescription</th>
<th>Medicines</th>

</tr>

</thead>

<tbody>

<tr v-if="!histories.length">
<td colspan="6" class="text-center text-muted">
No history available
</td>
</tr>

<tr v-for="h in histories" :key="h.visit_no">

<td>{{h.visit_no}}</td>
<td>Dr. {{h.doctor}}</td>
<td>{{h.department}}</td>
<td>{{h.visit_date}}</td>
<td>{{h.visit_type}}</td>
<td>{{h.diagnosis}}</td>
<td>{{h.prescription}}</td>
<td>{{h.medicines}}</td>


</tr>

</tbody>

</table>

</div>


<a href="#/admin/patients"
class="btn btn-secondary mt-3">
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
this.loadPatientHistory()
},

methods:{

async loadPatientHistory(){

const id = this.$route.params.id

try{

const res = await fetch("/api/admin/patients/" + id + "/history")

const data = await res.json()

this.patient = data.patient || {}
this.histories = data.histories || []

}catch(err){

console.error("Failed to load patient history",err)

}

}

}

})