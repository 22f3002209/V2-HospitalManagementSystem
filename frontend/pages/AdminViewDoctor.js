Vue.component("admin-view-doctor", {

template: `
<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<h2 class="mb-4">Doctor Details</h2>

<div v-if="doctor" class="card p-4 shadow-sm">

<p><strong>Name:</strong> Dr. {{doctor.name}}</p>

<p><strong>Email:</strong> {{doctor.email}}</p>

<p><strong>Contact:</strong> {{doctor.contact}}</p>

<p><strong>Experience:</strong> {{doctor.experience}} years</p>

<p><strong>Department:</strong> {{doctor.department}}</p>

<p>
<strong>Status:</strong>

<span
class="badge"
:class="doctor.is_active ? 'bg-success' : 'bg-danger'">

{{ doctor.is_active ? "Active" : "Blacklisted" }}

</span>

</p>

</div>

<div v-if="!doctor">
Loading doctor details...
</div>

<button
class="btn btn-secondary mt-3"
@click="$router.push('/admin/doctors')">

Back

</button>

</div>

</div>
`,

data(){
return{
doctor:null
}
},

mounted(){
this.loadDoctor()
},

methods:{

async loadDoctor(){

const id = this.$route.params.id

try{

const res = await fetch("/api/admin/doctors/"+id+"/view")

const data = await res.json()

this.doctor = data.doctor

}catch(err){

console.error("Failed to load doctor",err)

}

}

}

})