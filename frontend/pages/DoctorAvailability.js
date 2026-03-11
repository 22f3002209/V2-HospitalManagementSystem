Vue.component("doctor-availability",{

template:`

<div>

<doctor-navbar></doctor-navbar>

<div class="container mt-4">

<h2 class="mb-4">Provide Availability</h2>

<table class="table table-bordered text-center">

<thead class="table-light">
<tr>
<th>Date</th>
<th>Morning Slot</th>
<th>Evening Slot</th>
</tr>
</thead>

<tbody>

<tr v-for="(day,index) in days" :key="index">

<td>{{ formatDate(day.date) }}</td>

<td>
<select class="form-select form-select-sm" v-model="day.morning_slot">

<option value="00:00 - 00:00">No Slot</option>
<option value="08:00 - 10:00">08:00 - 10:00</option>
<option value="11:00 - 13:00">11:00 - 13:00</option>

</select>
</td>

<td>
<select class="form-select form-select-sm" v-model="day.evening_slot">

<option value="00:00 - 00:00">No Slot</option>
<option value="16:00 - 18:00">16:00 - 18:00</option>
<option value="19:00 - 21:00">19:00 - 21:00</option>

</select>
</td>

</tr>

</tbody>

</table>

<button class="btn btn-success" @click="saveAvailability">
Save
</button>

<router-link to="/doctor-dashboard" class="btn btn-secondary ms-2">
Cancel
</router-link>

</div>

</div>

`,

data(){
return{

days:[]

}
},

mounted(){
this.prepareDays()
this.loadAvailability()
},

methods:{

prepareDays(){

const today = new Date()

for(let i=0;i<7;i++){

let d = new Date()
d.setDate(today.getDate()+i)

this.days.push({
date:d.toISOString().slice(0,10),
morning_slot:"00:00 - 00:00",
evening_slot:"00:00 - 00:00"
})

}

},

formatDate(date){

return new Date(date).toLocaleDateString()

},

async loadAvailability(){

try{

const res = await fetch("/api/doctor/availability")
const data = await res.json()

data.availability.forEach(a=>{

let day = this.days.find(d=>d.date===a.date)

if(day){
day.morning_slot = a.morning_slot
day.evening_slot = a.evening_slot
}

})

}catch(err){
console.error(err)
}

},

async saveAvailability(){

try{

const res = await fetch("/api/doctor/availability",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({
availability:this.days
})

})

const data = await res.json()

alert(data.message)

}catch(err){

console.error(err)

}

}

}

})