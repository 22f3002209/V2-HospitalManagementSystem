Vue.component("patient-book-appointment",{

template:`
<div>

<patient-navbar></patient-navbar>

<div class="container mt-4">

<h2>Book Appointment with {{ doctor }}</h2>

<table class="table table-bordered mt-3">

<thead>
<tr>
<th>Date</th>
<th>Morning Slot</th>
<th>Evening Slot</th>
</tr>
</thead>

<tbody>

<tr v-for="a in availability" :key="a.date">

<td>
<input
type="radio"
name="date"
:value="a.date"
v-model="selectedDate">

{{ formatDate(a.date) }}
</td>

<td>

<label v-if="a.morning_slot !== '00:00 - 00:00'">

<input
type="radio"
name="slot"
value="morning"
v-model="selectedSlot">

{{ a.morning_slot }}

</label>

<span v-else class="text-muted">
Not Available
</span>

</td>

<td>

<label v-if="a.evening_slot !== '00:00 - 00:00'">

<input
type="radio"
name="slot"
value="evening"
v-model="selectedSlot">

{{ a.evening_slot }}

</label>

<span v-else class="text-muted">
Not Available
</span>

</td>

</tr>

</tbody>

</table>

<button
class="btn btn-success mt-2"
@click="bookAppointment">

Book Appointment

</button>

<router-link
to="/patient/search-doctors"
class="btn btn-secondary mt-2 ms-2">

Cancel

</router-link>

</div>

</div>
`,

data(){
return{

doctor:"",
availability:[],
selectedDate:null,
selectedSlot:null,
loading:false

}
},

mounted(){
this.loadAvailability()
},

methods:{

formatDate(date){
return new Date(date).toLocaleDateString()
},

async loadAvailability(){

try{

const doctor_id = Number(this.$route.params.id)

const res = await fetch("/api/patient/doctors/"+doctor_id+"/availability")

const data = await res.json()

this.doctor = data.doctor || ""
this.availability = data.availability || []

}
catch(err){

console.error("Availability load error:",err)

}

},

async bookAppointment(){

if(!this.selectedDate || !this.selectedSlot){

alert("Please select date and slot")
return

}

if(this.loading) return

this.loading = true

try{

const doctor_id = Number(this.$route.params.id)

const res = await fetch("/api/patient/appointments/book",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({
doctor_id:doctor_id,
date:this.selectedDate,
slot:this.selectedSlot
})

})

const data = await res.json()

alert(data.message || data.error)

if(res.ok){
this.$router.push("/patient/appointments")
}

}
catch(err){

console.error("Booking failed:",err)
alert("Booking failed")

}

this.loading = false

}

}

})