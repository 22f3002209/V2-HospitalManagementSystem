Vue.component("admin-edit-department",{

template:`

<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<h2>Edit Department</h2>

<form @submit.prevent="updateDepartment">

<div class="mb-3">
<label class="form-label">Department Name</label>
<input v-model="department.name" class="form-control" required>
</div>

<div class="mb-3">
<label class="form-label">Description</label>
<textarea v-model="department.description"
class="form-control"
required>
</textarea>
</div>

<button class="btn btn-primary">
Update Department
</button>

<a href="#/admin/departments"
class="btn btn-secondary ms-2">
Cancel
</a>

</form>

</div>

</div>

`,

data(){
return{
department:{}
}
},

mounted(){
this.loadDepartment()
},

methods:{

async loadDepartment(){

const id = this.$route.params.id

try{

const res = await fetch("/api/admin/departments/" + id)

const data = await res.json()

this.department = data

}catch(err){

console.error("Failed to load department",err)

}

},

async updateDepartment(){

try{

const res = await fetch("/api/admin/departments/" + this.department.id,{

method:"PUT",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify(this.department)

})

const data = await res.json()

if(res.ok){

alert(data.message)

window.router.push("/admin/departments")

}else{

alert(data.error || "Update failed")

}

}catch(err){

console.error("Update failed",err)

}

}

}

})