const routes = [

  // Public Pages
  { path: '/', component: Vue.component('home-page') },

  { path: '/admin-login', component: Vue.component('admin-login') },
  { path: '/doctor-login', component: Vue.component('doctor-login') },
  { path: '/login', component: Vue.component('patient-login') },
  { path: '/register', component: Vue.component('patient-register') },

  // Dashboards
  { path: '/admin-dashboard', component: Vue.component('admin-dashboard') },
  { path: '/doctor-dashboard', component: Vue.component('doctor-dashboard') },
  { path: '/patient-dashboard', component: Vue.component('patient-dashboard') },

  // Admin pages
  { path: '/admin-add-doctor', component: Vue.component('admin-add-doctor') },
  { path: '/admin-add-department', component: Vue.component('admin-add-department') },
  { path: '/admin/search/:query', component: Vue.component('admin-search') },
  { path: '/admin/departments', component: Vue.component('admin-departments') },
  { path: '/admin/edit-department/:id', component: Vue.component('admin-edit-department') },
  { path: '/admin/doctors', component: Vue.component('admin-doctors') },
  { path: '/admin/doctors/view/:id', component: Vue.component('admin-view-doctor') },
  { path: '/admin/edit-doctor/:id', component: Vue.component('admin-edit-doctor') },
  { path: '/admin/patients', component: Vue.component('admin-patients') },
  { path: '/admin/patient/:id', component: Vue.component('admin-view-patient') },
  { path: '/admin/appointments', component: Vue.component('admin-appointments') },
  { path: '/admin/patient-history/:id', component: Vue.component('admin-patient-history') },
  { path: '/admin/appointment-history/:id', component: Vue.component('admin-appointment-history') },
  

  // Doctor pages
  { path: '/doctor/availability', component: Vue.component('doctor-availability') },
  { path: '/doctor/patient-history/:id', component: Vue.component('doctor-patient-history') },
  { path: '/doctor/appointments', component: Vue.component('doctor-appointments') },
  { path:'/doctor/provide-diagnosis/:id', component:Vue.component('doctor-provide-diagnosis') },
  { path:'/doctor/appointment-history/:id', component:Vue.component('doctor-appointment-history') },


  // Patient pages
  { path: '/patient/profile', component: Vue.component('patient-profile') },
  { path: '/patient/history', component: Vue.component('patient-history') },
  { path: '/patient/search-doctors', component: Vue.component('patient-search-doctors') },
  { path: '/patient/view-doctor/:id', component: Vue.component('patient-view-doctor') },
  { path: '/patient/department/:id', component: Vue.component('patient-department-details') },
  { path:'/patient/appointments', component:Vue.component('patient-appointments') },
  { path:'/patient/appointment-history/:id', component:Vue.component('patient-appointment-history') },
  { path:'/patient/book-appointment/:id', component:Vue.component('patient-book-appointment') },
  { path:'/patient/reschedule-appointment/:id', component:Vue.component('patient-reschedule-appointment') },


  // Error page
  { path: '/access-denied', component: Vue.component('access-denied') },
  { path: '*', redirect: '/access-denied' }

]

window.router = new VueRouter({
  mode: 'hash',
  routes
})


window.router.beforeEach(async (to, from, next) => {

  const publicPages = [
    "/",
    "/admin-login",
    "/doctor-login",
    "/login",
    "/register"
  ]

  if(publicPages.includes(to.path)){
    return next()
  }

  try{

    const res = await fetch("/api/me")
    const data = await res.json()

    if(!data.role){
      return next("/")
    }

    if(to.path.startsWith("/admin") && data.role !== "Admin"){
      return next("/access-denied")
    }

    if(to.path.startsWith("/doctor") && data.role !== "Doctor"){
      return next("/access-denied")
    }

    if(to.path.startsWith("/patient") && data.role !== "Patient"){
      return next("/access-denied")
    }

    next()

  }
  catch(err){
    console.error("Router guard error:",err)
    next("/")
  }

})