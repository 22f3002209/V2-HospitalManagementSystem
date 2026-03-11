Vue.component('patient-login', {

template: `
<div>

  <main-navbar></main-navbar>

  <div class="container">

    <div class="row justify-content-center mt-5">

      <div class="col-md-6">

        <h2 class="text-center">Login for Patients</h2>

        <form @submit.prevent="patientLogin">

          <div class="mb-3">
            <label class="form-label">Email</label>
            <input
              type="email"
              class="form-control"
              v-model="email"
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

          <button type="submit" class="btn btn-dark w-100">
            Login
          </button>

        </form>

        <div v-if="errorMessage" class="alert alert-danger mt-3">
          {{ errorMessage }}
        </div>

        <div class="text-center mt-3">
          <p>
            Don't have an account?
            <a href="#/register">Register here</a>
          </p>
        </div>

      </div>

    </div>

  </div>

</div>
`,

data(){
return{
email:"",
password:"",
errorMessage:""
}
},

methods:{

async patientLogin(){

  this.errorMessage = ""

  try{

    const res = await fetch("/api/patient/login",{
      method:"POST",
      headers:{
        "Content-Type":"application/json"
      },
      body:JSON.stringify({
        email:this.email,
        password:this.password
      })
    })

    const data = await res.json()

    /* ACCOUNT BLOCKED */

    if(res.status === 403){
      this.errorMessage = data.error || "Your account has been blocked by admin"
      return
    }

    /* LOGIN SUCCESS */

    if(res.ok){
      this.$router.push("/patient-dashboard")
      return
    }

    /* INVALID LOGIN */

    this.errorMessage = data.error || "Invalid email or password"

  }
  catch(err){

    console.error(err)
    this.errorMessage = "Server error. Please try again."

  }

}
}

})