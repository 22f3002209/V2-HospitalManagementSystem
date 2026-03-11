Vue.component('admin-departments', {

template: `
<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<h2 class="mb-3">Manage Departments</h2>

<div class="table-responsive">

<table class="table table-bordered table-striped">

<thead class="table-light">

<tr>
<th>ID</th>
<th>Name</th>
<th>Description</th>
<th>Actions</th>
</tr>

</thead>

<tbody>

<tr v-if="!departments.length">
<td colspan="4" class="text-center text-muted">
No departments available
</td>
</tr>

<tr v-for="d in departments" :key="d.id">

<td>{{ d.id }}</td>

<td>{{ d.name }}</td>

<td>{{ d.description || 'No description' }}</td>

<td>

<button
class="btn btn-sm btn-warning me-2"
@click="editDepartment(d.id)">
Edit
</button>

<button
class="btn btn-sm btn-danger"
@click="deleteDepartment(d.id)">
Delete
</button>

</td>

</tr>

</tbody>

</table>

<a href='#/admin-add-department'
class="btn btn-primary mt-3">
Add New Department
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
departments:[]
}
},

mounted(){
this.loadDepartments()
},

methods:{

async loadDepartments(){

try{

const res = await fetch("/api/departments")

const data = await res.json()

this.departments = data || []

}catch(error){

console.error("Failed to load departments", error)

this.departments = []

}

},

editDepartment(id){
window.router.push("/admin/edit-department/" + id)
},

async deleteDepartment(id){

if(!confirm("Delete this department?")) return

const res = await fetch("/api/admin/departments/" + id,{
method:"DELETE"
})

const data = await res.json()

if(res.ok){

alert(data.message)

this.loadDepartments()

}else{

alert(data.error || "Failed to delete department")

}

}

}

});