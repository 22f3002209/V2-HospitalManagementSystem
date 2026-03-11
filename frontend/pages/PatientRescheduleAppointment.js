Vue.component("patient-reschedule-appointment",{

template:`

<div>

<patient-navbar></patient-navbar>

<div class="container mt-4">

<h2>Reschedule Appointment</h2>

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
@click="rescheduleAppointment">

Reschedule Appointment

</button>

<router-link
to="/patient/appointments"
class="btn btn-secondary mt-2 ms-2">

Cancel

</router-link>

</div>

</div>

`,

data(){
return{

availability:[],
selectedDate:null,
selectedSlot:null,
doctor_id:null,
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

const appointment_id = Number(this.$route.params.id)

/* get appointment details first */

const res1 = await fetch("/api/patient/appointments")
const data1 = await res1.json()

const appt = data1.appointments.find(a => a.id === appointment_id)

if(!appt){
alert("Appointment not found")
return
}

this.doctor_id = appt.doctor_id

/* get doctor availability */

const res2 = await fetch("/api/patient/doctors/"+this.doctor_id+"/availability")

const data2 = await res2.json()

this.availability = data2.availability || []

}
catch(err){

console.error("Failed to load availability:",err)

}

},

async rescheduleAppointment(){

if(!this.selectedDate || !this.selectedSlot){

alert("Please select date and slot")
return

}

if(this.loading) return

this.loading=true

try{

const appointment_id = Number(this.$route.params.id)

const res = await fetch("/api/patient/appointments/"+appointment_id+"/reschedule",{

method:"PUT",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({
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

console.error("Reschedule failed:",err)
alert("Reschedule failed")

}

this.loading=false

}

}

})