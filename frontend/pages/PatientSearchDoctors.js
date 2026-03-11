Vue.component("patient-search-doctors",{

template:`

<div>

<patient-navbar></patient-navbar>

<div class="container mt-4">

<h2>Search Doctors</h2>

<input
v-model="query"
@keyup.enter="searchDoctors"
placeholder="Search doctor or department"
class="form-control mb-3">

<button
class="btn btn-primary mb-3"
@click="searchDoctors">
Search
</button>


<div v-if="doctors.length">

<div
v-for="d in doctors"
:key="d.id"
class="card mb-2">

<div class="card-body">

<h5>Dr. {{d.name}}</h5>

<p>{{d.department}}</p>

<button
class="btn btn-primary btn-sm"
@click="viewDoctor(d.id)">
View
</button>

</div>

</div>

</div>

<p v-else>No doctors found</p>

</div>

<a href="#/patient-dashboard" class="btn btn-secondary">
Back to Dashboard
</a>

</div>

`,

data(){
return{

query:"",
doctors:[]

}
},

mounted(){

this.searchDoctors()

},

methods:{

async searchDoctors(){

try{

const res = await fetch("/api/patient/doctors/search?query="+this.query)

const data = await res.json()

this.doctors = data.doctors || []

}
catch(err){

console.error("Doctor search failed",err)

}

},

viewDoctor(id){

this.$router.push("/patient/view-doctor/"+id)

}

}

})