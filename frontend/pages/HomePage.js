Vue.component('home-page', {

template: `
<div>

<nav class="navbar navbar-expand-lg navbar-dark bg-dark">
  <div class="container-fluid">

    <a class="navbar-brand d-flex align-items-center" href="#/">
      <img src="/static/logo.ico" width="28" height="28" class="me-2">
      Hospital Management
    </a>

    <button class="navbar-toggler" type="button" data-bs-toggle="collapse"
      data-bs-target="#mainNavbar">
      <span class="navbar-toggler-icon"></span>
    </button>

    <div class="collapse navbar-collapse" id="mainNavbar">
      <ul class="navbar-nav ms-auto">

        <li class="nav-item">
          <a class="nav-link" href="#/admin-login">Admin Login</a>
        </li>

        <li class="nav-item">
          <a class="nav-link" href="#/doctor-login">Doctor Login</a>
        </li>

        <li class="nav-item">
          <a class="nav-link" href="#/register">Patient Register</a>
        </li>

        <li class="nav-item">
          <a class="nav-link" href="#/login">Patient Login</a>
        </li>

      </ul>
    </div>

  </div>
</nav>


<div class="container mt-5">

  <div class="text-center bg-light shadow-sm rounded p-5">

    <h1 class="display-4">Welcome to Hospital Management System 🏥</h1>

    <p class="lead">
      Efficiently manage appointments, doctors, and patient care all in one place.
    </p>

    <hr class="my-4">

    <a v-if="role === 'Admin'" href="#/admin-dashboard"
       class="btn btn-primary btn-lg mt-3">
       Admin Dashboard
    </a>

    <a v-else-if="role === 'Doctor'" href="#/doctor-dashboard"
       class="btn btn-success btn-lg mt-3">
       Doctor Dashboard
    </a>

    <a v-else-if="role === 'Patient'" href="#/patient-dashboard"
       class="btn btn-info btn-lg mt-3">
       Patient Dashboard
    </a>

    <div v-else class="d-flex justify-content-center flex-wrap gap-3 mt-4">

      <a href="#/admin-login" class="btn btn-outline-secondary btn-lg">
        Admin Login
      </a>

      <a href="#/doctor-login" class="btn btn-outline-primary btn-lg">
        Doctor Login
      </a>

      <a href="#/register" class="btn btn-outline-success btn-lg">
        Patient Register
      </a>

      <a href="#/login" class="btn btn-outline-info btn-lg">
        Patient Login
      </a>

    </div>

  </div>


  <div class="row text-center mt-5">

    <div class="col-md-4">
      <div class="card shadow-sm p-4">
        <h4 class="mb-3">👩‍⚕️ Manage Doctors</h4>
        <p>
          Admins can add, update, and manage doctors specializing in multiple departments.
        </p>
      </div>
    </div>

    <div class="col-md-4">
      <div class="card shadow-sm p-4">
        <h4 class="mb-3">📅 Appointment Scheduling</h4>
        <p>
          Patients can book and track appointments with doctors based on availability.
        </p>
      </div>
    </div>

    <div class="col-md-4">
      <div class="card shadow-sm p-4">
        <h4 class="mb-3">📋 Treatment & History</h4>
        <p>
          Doctors can record treatments and patients can view their medical history easily.
        </p>
      </div>
    </div>

  </div>

</div>

</div>
`,

data(){
  return{
    role:null
  }
},

mounted(){
  this.loadRole()
},

methods:{

  async loadRole(){

  try{

    const res = await fetch("/api/me", {
      credentials: "same-origin"
    })

    const data = await res.json()

    this.role = data.role

    // redirect if already logged in
    if(data.role === "Admin"){
      this.$router.push("/admin-dashboard")
    }

    else if(data.role === "Doctor"){
      this.$router.push("/doctor-dashboard")
    }

    else if(data.role === "Patient"){
      this.$router.push("/patient-dashboard")
    }
    
  }
  catch(error){

    this.role = null

  }

}

},

watch:{

  '$route'(){
    this.loadRole()
  }

}

})