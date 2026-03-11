Vue.component("doctor-provide-diagnosis",{

template:`

<div>

<doctor-navbar></doctor-navbar>

<div class="container mt-4">

<h2>Update Patient History</h2>

<div v-if="patient">

<p><strong>Patient Name:</strong> {{patient.fullname}}</p>

<p><strong>Department:</strong> {{department}}</p>

</div>

<form @submit.prevent="saveHistory">

<div class="mb-3">

<label class="form-label">Appointment Date</label>

<input
type="date"
class="form-control"
v-model="form.date"
required>

</div>

<div class="mb-3">

<label class="form-label">Appointment Time</label>

<input
type="time"
class="form-control"
v-model="form.time"
required>

</div>

<div class="mb-3">

<label class="form-label">Visit Type</label>

<input
type="text"
class="form-control"
v-model="form.visit_type"
required>

</div>

<div class="mb-3">

<label class="form-label">Tests Done</label>

<input
type="text"
class="form-control"
v-model="form.tests_done">

</div>

<div class="mb-3">

<label class="form-label">Diagnosis</label>

<textarea
class="form-control"
rows="3"
v-model="form.diagnosis"></textarea>

</div>

<div class="mb-3">

<label class="form-label">Prescription</label>

<textarea
class="form-control"
rows="3"
v-model="form.prescription"></textarea>

</div>

<div class="mb-3">

<label class="form-label">Medicines</label>

<textarea
class="form-control"
rows="3"
v-model="form.medicines"></textarea>

<small class="form-text text-muted">
Example: Medicine1 - 1-0-1
</small>

</div>

<button class="btn btn-success">
Save
</button>

<router-link
to="/doctor-dashboard"
class="btn btn-secondary ms-2">

Cancel

</router-link>

</form>

</div>

</div>

`,

data(){
return{

patient:null,
department:"",

form:{
date:"",
time:"",
visit_type:"",
tests_done:"",
diagnosis:"",
prescription:"",
medicines:""
}

}
},

mounted(){
this.loadAppointment()
},

methods:{

async loadAppointment(){

try{

const id = this.$route.params.id

const res = await fetch("/api/admin/appointments/"+id)

const data = await res.json()

this.patient = {
fullname:data.patient
}

this.department = data.department

this.form.date = data.date
this.form.time = data.time.slice(0,5)

}
catch(err){

console.error("Failed to load appointment",err)

}

},

async saveHistory(){

try{

const id = this.$route.params.id

const res = await fetch("/api/doctor/appointments/"+id+"/update",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify(this.form)

})

const data = await res.json()

alert(data.message || data.error)

if(res.ok){

this.$router.push("/doctor-dashboard")

}

}
catch(err){

console.error("Save failed",err)

}

}

}

})