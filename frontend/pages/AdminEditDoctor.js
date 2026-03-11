Vue.component("admin-edit-doctor",{

template:`

<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<h2>Edit Doctor</h2>

<form @submit.prevent="updateDoctor">

<div class="mb-3">
<label class="form-label">Name</label>
<input v-model="doctor.name" class="form-control" required>
</div>

<div class="mb-3">
<label class="form-label">Email</label>
<input v-model="doctor.email" class="form-control" required>
</div>

<div class="mb-3">
<label class="form-label">Contact</label>
<input v-model="doctor.contact" class="form-control" required>
</div>

<div class="mb-3">
<label class="form-label">Experience</label>
<input type="number" v-model="doctor.experience" class="form-control" required>
</div>

<button class="btn btn-primary">
Update Doctor
</button>

<a href="#/admin/doctors" class="btn btn-secondary ms-2">
Cancel
</a>

</form>

</div>

</div>

`,

data(){
return{
doctor:{}
}
},

mounted(){
this.loadDoctor()
},

methods:{

async loadDoctor(){

const id = this.$route.params.id

try{

const res = await fetch("/api/admin/doctors/" + id)

const data = await res.json()

this.doctor = data

}catch(err){

console.error("Failed to load doctor",err)

}

},

async updateDoctor(){

try{

const res = await fetch("/api/admin/doctors/" + this.doctor.id,{

method:"PUT",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify(this.doctor)

})

const data = await res.json()

if(res.ok){

alert(data.message)

window.router.push("/admin/doctors")

}else{

alert(data.error || "Update failed")

}

}catch(err){

console.error("Update failed",err)

}

}

}

})