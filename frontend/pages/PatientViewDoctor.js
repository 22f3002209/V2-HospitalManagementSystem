Vue.component("patient-view-doctor",{

template:`

<div>

<patient-navbar></patient-navbar>

<div class="container mt-4">

<h2>Doctor Profile</h2>

<div v-if="doctor" class="card p-4">

<p><strong>Name:</strong> {{doctor.name}}</p>

<p><strong>Department:</strong> {{doctor.department}}</p>

<p><strong>Experience:</strong> {{doctor.experience}} years</p>

<p><strong>Contact:</strong> {{doctor.contact}}</p>

<br>

<button
class="btn btn-primary"
@click="bookAppointment">
Book Appointment
</button>

</div>

<div v-else>

<p>Loading doctor details...</p>

</div>

<a href="#/patient-dashboard" class="btn btn-secondary">
Back to Dashboard
</a>

</div>

</div>

`,

data(){
return{
doctor:null
}
},

async mounted(){

try{

const id = this.$route.params.id

const res = await fetch(`/api/patient/doctors/${id}`)

const data = await res.json()

this.doctor = data.doctor

}
catch(err){

console.error("Failed to load doctor",err)

}

},

methods:{

bookAppointment(){

const id = this.$route.params.id

this.$router.push(`/patient/book-appointment/${id}`)

}

}

})