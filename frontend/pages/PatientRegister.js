Vue.component('patient-register', {

template: `
<div>

  <main-navbar></main-navbar>

  <div class="container">

    <div class="row justify-content-center mt-5">

      <div class="col-md-6">

        <h2>Register Yourself</h2>

        <form @submit.prevent="registerPatient">

          <div class="mb-3">
            <label class="form-label">Full Name</label>
            <input
              type="text"
              class="form-control"
              v-model="fullname"
              required>
          </div>

          <div class="mb-3">
            <label class="form-label">Email</label>
            <input
              type="email"
              class="form-control"
              v-model="email"
              required>
          </div>

          <div class="mb-3">
            <label class="form-label">Gender</label>

            <select
              class="form-select"
              v-model="gender"
              required>

              <option disabled value="">Select gender</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>

            </select>

          </div>

          <div class="mb-3">
            <label class="form-label">Contact</label>
            <input
              type="text"
              class="form-control"
              v-model="contact"
              required>
          </div>

          <div class="mb-3">
            <label class="form-label">Age</label>
            <input
              type="number"
              class="form-control"
              v-model="age"
              required>
          </div>

          <div class="mb-3">
            <label class="form-label">Password</label>
            <input
              type="password"
              class="form-control"
              v-model="password"
              required>
          </div>

          <div class="mb-3">
            <label class="form-label">Confirm Password</label>
            <input
              type="password"
              class="form-control"
              v-model="confirm_password"
              required>
          </div>

          <button type="submit" class="btn btn-dark w-100">
            Register
          </button>

        </form>

        <div v-if="errorMessage" class="alert alert-danger mt-3">
          {{ errorMessage }}
        </div>

        <div v-if="successMessage" class="alert alert-success mt-3">
          {{ successMessage }}
        </div>

      </div>

    </div>

  </div>

</div>
`,

data(){
return{
fullname:"",
email:"",
gender:"",
contact:"",
age:"",
password:"",
confirm_password:"",
errorMessage:"",
successMessage:""
}
},

methods:{

async registerPatient(){

this.errorMessage=""
this.successMessage=""

/* PASSWORD CHECK */

if(this.password !== this.confirm_password){
this.errorMessage="Passwords do not match"
return
}

/* BASIC VALIDATION */

if(this.age <= 0){
this.errorMessage="Age must be valid"
return
}

try{

const res = await fetch("/api/patient/register",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
fullname:this.fullname,
email:this.email,
gender:this.gender,
contact:this.contact,
age:this.age,
password:this.password
})
})

const data = await res.json()

/* SUCCESS */

if(res.ok){

this.successMessage="Registration successful!"

setTimeout(()=>{
this.$router.push("/login")
},1500)

return

}

/* ERROR */

this.errorMessage = data.error || data.message || "Registration failed"

}

catch(err){

console.error(err)
this.errorMessage="Server error. Please try again."

}

}

}

})