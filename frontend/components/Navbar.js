/* PUBLIC NAVBAR (Home page) */

Vue.component('main-navbar', {

template:`

<nav class="navbar navbar-expand-lg navbar-dark bg-dark">

<div class="container-fluid">

<a class="navbar-brand" href="#/">
<img src="/static/logo.ico" width="28" height="28" class="me-2">
Hospital Management
</a>

<button class="navbar-toggler"
type="button"
data-bs-toggle="collapse"
data-bs-target="#navbarMain">
<span class="navbar-toggler-icon"></span>
</button>

<div class="collapse navbar-collapse" id="navbarMain">

<ul class="navbar-nav ms-auto">

<li class="nav-item">
<router-link class="nav-link" to="/admin-login">
Admin Login
</router-link>
</li>

<li class="nav-item">
<router-link class="nav-link" to="/doctor-login">
Doctor Login
</router-link>
</li>

<li class="nav-item">
<router-link class="nav-link" to="/register">
Patient Register
</router-link>
</li>

<li class="nav-item">
<router-link class="nav-link" to="/login">
Patient Login
</router-link>
</li>

</ul>

</div>
</div>
</nav>

`

})



/* ADMIN NAVBAR */

Vue.component('admin-navbar',{

template:`

<nav class="navbar navbar-expand-lg navbar-dark bg-dark">

<div class="container-fluid">

<a class="navbar-brand" href="#/admin-dashboard">
Admin Dashboard
</a>

<button class="navbar-toggler"
type="button"
data-bs-toggle="collapse"
data-bs-target="#adminNavbar">
<span class="navbar-toggler-icon"></span>
</button>

<div class="collapse navbar-collapse" id="adminNavbar">

<ul class="navbar-nav ms-auto">

<li class="nav-item">
<router-link class="nav-link" to="/admin-add-doctor">
Add Doctor
</router-link>
</li>

<li class="nav-item">
<router-link class="nav-link" to="/admin-add-department">
Add Department
</router-link>
</li>

<li class="nav-item">
<button class="btn btn-danger ms-2" @click="logout">
Logout
</button>
</li>

</ul>

</div>
</div>
</nav>

`,

methods:{

logout(){

  fetch("/api/logout")
  .then(()=>{

    window.location.href = "/"

  })

}

}

})



/* DOCTOR NAVBAR */

Vue.component('doctor-navbar',{

template:`

<nav class="navbar navbar-expand-lg navbar-dark bg-dark">

<div class="container-fluid">

<a class="navbar-brand" href="#/doctor-dashboard">
Doctor Dashboard
</a>

<button class="navbar-toggler"
type="button"
data-bs-toggle="collapse"
data-bs-target="#doctorNavbar">
<span class="navbar-toggler-icon"></span>
</button>

<div class="collapse navbar-collapse" id="doctorNavbar">

<ul class="navbar-nav ms-auto">

<li class="nav-item">
<router-link class="nav-link" to="/doctor/availability">
Set Availability
</router-link>
</li>

<li class="nav-item">
<router-link class="nav-link" to="/doctor/appointments">
Appointments
</router-link>
</li>

<li class="nav-item">
<button class="btn btn-danger ms-2" @click="logout">
Logout
</button>
</li>

</ul>

</div>
</div>
</nav>

`,

methods:{

logout(){

  fetch("/api/logout")
  .then(()=>{

    window.location.href = "/"

  })

}

}

})



/* PATIENT NAVBAR */

Vue.component('patient-navbar',{

template:`

<nav class="navbar navbar-expand-lg navbar-dark bg-dark">

<div class="container-fluid">

<a class="navbar-brand" href="#/patient-dashboard">
Patient Dashboard
</a>

<button class="navbar-toggler"
type="button"
data-bs-toggle="collapse"
data-bs-target="#patientNavbar">
<span class="navbar-toggler-icon"></span>
</button>

<div class="collapse navbar-collapse" id="patientNavbar">

<ul class="navbar-nav ms-auto">

<li class="nav-item">
<router-link class="nav-link" to="/patient/profile">
Update Profile
</router-link>
</li>

<li class="nav-item">
<router-link class="nav-link" to="/patient/history">
History
</router-link>
</li>

<li class="nav-item">
<button class="btn btn-danger ms-2" @click="logout">
Logout
</button>
</li>

</ul>

</div>
</div>
</nav>

`,

methods: {

logout(){

  fetch("/api/logout")
  .then(()=>{

    window.location.href = "/"

  })

}
}

})