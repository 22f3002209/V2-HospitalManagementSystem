Vue.component('admin-doctors', {

template: `
<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<h2 class="mb-3">Manage Doctors</h2>

<div class="table-responsive">

<table class="table table-bordered table-striped">

<thead class="table-light">

<tr>
<th>ID</th>
<th>Name</th>
<th>Email</th>
<th>Contact</th>
<th>Experience</th>
<th>Status</th>
<th>Actions</th>
</tr>

</thead>

<tbody>

<tr v-if="!doctors.length">
<td colspan="7" class="text-center text-muted">
No doctors available
</td>
</tr>

<tr v-for="d in doctors" :key="d.id">

<td>{{ d.id }}</td>

<td>{{ d.name }}</td>

<td>{{ d.email }}</td>

<td>{{ d.contact }}</td>

<td>{{ d.experience }}</td>

<td>

<span v-if="d.is_active" class="badge bg-success">
Active
</span>

<span v-else class="badge bg-danger">
Blacklisted
</span>

</td>

<td>

<button
class="btn btn-info btn-sm me-2"
@click="$router.push('/admin/doctors/view/' +d.id)">
View
</button>

<button
class="btn btn-sm btn-warning me-2"
@click="editDoctor(d.id)">
Edit
</button>

<button
class="btn btn-sm btn-danger me-2"
@click="deleteDoctor(d.id)">
Delete
</button>

<button
class="btn btn-sm"
:class="d.is_active ? 'btn-dark' : 'btn-success'"
@click="toggleDoctorStatus(d.id)">

{{ d.is_active ? 'Blacklist' : 'Activate' }}

</button>

</td>

</tr>

</tbody>

</table>

<a href='#/admin-add-doctor'
class="btn btn-primary mt-3">
Add New Doctor
</a>

<a href="#/admin-dashboard"
class="btn btn-secondary mt-3">
Back to Dashboard
</a>

</div>

</div>

</div>
`,

data(){
return{
doctors:[]
}
},

mounted(){
this.loadDoctors()
},

methods:{

async loadDoctors(){

try{

const res = await fetch("/api/admin/doctors")

if(!res.ok){
throw new Error("Failed to fetch doctors")
}

const data = await res.json()

this.doctors = data.doctors || []

}catch(error){

console.error("Failed to load doctors:", error)

this.doctors = []

}

},

async deleteDoctor(id){

if(!confirm("Delete doctor?")) return

const res = await fetch("/api/admin/doctors/" + id,{
method:"DELETE"
})

const data = await res.json()

if(res.ok){

alert(data.message)

this.loadDoctors()

}else{

alert(data.error || "Delete failed")

}

},

editDoctor(id){

window.router.push("/admin/edit-doctor/" + id)

},

async toggleDoctorStatus(id){

const res = await fetch("/api/admin/doctors/" + id + "/toggle-status",{
method:"POST"
})

const data = await res.json()

if(res.ok){

alert(data.message)

this.loadDoctors()

}else{

alert(data.error)

}

}

}

})