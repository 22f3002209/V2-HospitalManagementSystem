Vue.component("patient-history",{

template:`

<div>

<patient-navbar></patient-navbar>

<div class="container mt-4">

<h2>My Medical History</h2>

<p><strong>Patient Name:</strong> {{ patient.fullname }}</p>
<p><strong>Email:</strong> {{ patient.email }}</p>
<p><strong>Age:</strong> {{ patient.age }}</p>
<p><strong>Gender:</strong> {{ patient.gender }}</p>
<p><strong>Contact:</strong> {{ patient.contact }}</p>

<div class="table-responsive mt-3">

<table class="table table-bordered table-striped">

<thead class="table-light">

<tr>
<th>Visit No</th>
<th>Doctor</th>
<th>Department</th>
<th>Visit Type</th>
<th>Tests Done</th>
<th>Diagnosis</th>
<th>Prescription</th>
<th>Medicines</th>
<th>Visit Date</th>
</tr>

</thead>

<tbody>

<tr v-for="h in histories" :key="h.visit_no">

<td>{{ h.visit_no }}</td>
<td>{{ h.doctor }}</td>
<td>{{ h.department }}</td>
<td>{{ h.visit_type }}</td>
<td>{{ h.tests_done }}</td>
<td>{{ h.diagnosis }}</td>
<td>{{ h.prescription }}</td>
<td>{{ h.medicines }}</td>
<td>{{ h.visit_date }}</td>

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

async loadHistory(){

try{

const res = await fetch("/api/patient/history")

const data = await res.json()

this.patient = data.patient || {}
this.histories = data.histories || []

}
catch(err){

console.error("Failed to load history:", err)

}

}

}

})