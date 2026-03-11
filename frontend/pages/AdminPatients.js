Vue.component('admin-patients',{

template:`
<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<h2 class="mb-3">Manage Patients</h2>

<div class="table-responsive">

<table class="table table-bordered table-striped">

<thead class="table-light">
<tr>
<th>ID</th>
<th>Name</th>
<th>Email</th>
<th>Contact</th>
<th>Status</th>
<th>Actions</th>
</tr>
</thead>

<tbody>

<tr v-if="!patients.length">
<td colspan="6" class="text-center text-muted">
No patients found
</td>
</tr>

<tr v-for="p in patients" :key="p.id">

<td>{{p.id}}</td>

<td>{{p.fullname}}</td>

<td>{{p.email}}</td>

<td>{{p.contact}}</td>

<td>

<span v-if="p.is_active" class="badge bg-success">
Active
</span>

<span v-else class="badge bg-danger">
Blacklisted
</span>

</td>

<td>

<button
class="btn btn-sm btn-info me-2"
@click="viewPatient(p.id)">
View History
</button>

<button
class="btn btn-sm btn-danger me-2"
@click="deletePatient(p.id)">
Delete
</button>

<button
class="btn btn-sm"
:class="p.is_active ? 'btn-dark' : 'btn-success'"
@click="togglePatientStatus(p.id)">

{{ p.is_active ? 'Blacklist' : 'Activate' }}

</button>

</td>

</tr>

</tbody>

</table>

<a href="#/admin-dashboard"
class="btn btn-secondary mt-3">Back to Dashboard
</a>

</div>

</div>

</div>
`,

data(){
return{
patients:[]
}
},

mounted(){
this.loadPatients()
},

methods:{

async loadPatients(){

try{

const res = await fetch("/api/admin/patients")

const data = await res.json()

this.patients = data.patients || []

}catch(err){

console.error("Failed to load patients",err)

}

},

viewPatient(id){
window.router.push("/admin/patient/" + id)
},

async deletePatient(id){

if(!confirm("Delete this patient?")) return

const res = await fetch("/api/admin/patients/" + id,{
method:"DELETE"
})

const data = await res.json()

if(res.ok){

alert(data.message)

this.loadPatients()

}else{

alert(data.error)

}

},

async togglePatientStatus(id){

const res = await fetch("/api/admin/patients/" + id + "/toggle-status",{
method:"POST"
})

const data = await res.json()

if(res.ok){

alert(data.message)

this.loadPatients()

}else{

alert(data.error)

}

}

}

})