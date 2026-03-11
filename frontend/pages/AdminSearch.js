Vue.component('admin-search', {

template: `
<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<h2 class="mb-4">Search Results for "{{ query }}"</h2>


<!-- Doctors -->

<div class="card mb-4">

<div class="card-header fw-bold">
Doctors
</div>

<div class="card-body">

<table class="table table-sm table-striped" v-if="doctors.length">

<thead>
<tr>
<th>ID</th>
<th>Name</th>
<th>Email</th>
<th>Department</th>
</tr>
</thead>

<tbody>

<tr v-for="d in doctors" :key="d.id">
<td>{{ d.id }}</td>
<td>{{ d.name }}</td>
<td>{{ d.email }}</td>
<td>{{ d.department }}</td>
</tr>

</tbody>
</table>

<p v-else class="text-muted mb-0">
No doctors found.
</p>

</div>

</div>


<!-- Patients -->

<div class="card mb-4">

<div class="card-header fw-bold">
Patients
</div>

<div class="card-body">

<table class="table table-sm table-striped" v-if="patients.length">

<thead>
<tr>
<th>ID</th>
<th>Name</th>
<th>Email</th>
<th>Contact</th>
</tr>
</thead>

<tbody>

<tr v-for="p in patients" :key="p.id">
<td>{{ p.id }}</td>
<td>{{ p.fullname }}</td>
<td>{{ p.email }}</td>
<td>{{ p.contact }}</td>
</tr>

</tbody>
</table>

<p v-else class="text-muted mb-0">
No patients found.
</p>

</div>

</div>


<!-- Departments -->

<div class="card mb-4">

<div class="card-header fw-bold">
Departments
</div>

<div class="card-body">

<table class="table table-sm table-striped" v-if="departments.length">

<thead>
<tr>
<th>ID</th>
<th>Name</th>
</tr>
</thead>

<tbody>

<tr v-for="d in departments" :key="d.id">
<td>{{ d.id }}</td>
<td>{{ d.name }}</td>
</tr>

</tbody>
</table>

<p v-else class="text-muted mb-0">
No departments found.
</p>

</div>

</div>


<a href="#/admin-dashboard" class="btn btn-secondary">
Back to Dashboard
</a>

</div>

</div>
`,

data(){
    return{
        query:this.$route.params.query,

        doctors:[],
        patients:[],
        departments:[]
    }
},

mounted(){

    this.loadSearch()
},

methods:{

    async loadSearch(){

        if(!this.query){
        this.doctors=[]
        this.patients=[]
        this.departments=[]
        return
        }

        // Clear old results
        this.doctors = []
        this.patients = []
        this.departments = []

        try{

            const res = await fetch("/api/admin/search?q=" + this.query)
            const data = await res.json()

            this.doctors = data.doctors || []
            this.patients = data.patients || []
            this.departments = data.departments || []

        }catch(err){
            console.error("Error fetching search results:", err)
        }
    }
},
watch:{
    '$route'(to){
        this.query = to.params.query
        this.loadSearch()
     }
}
})