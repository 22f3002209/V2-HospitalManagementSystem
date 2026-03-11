Vue.component("patient-department-details", {

    template: `

<div>

<patient-navbar></patient-navbar>

<div class="container mt-4">

<h2>{{department.name}}</h2>

<p>{{department.description}}</p>

<h4 class="mt-4">Doctors</h4>

<div
v-for="d in doctors"
:key="d.id"
class="card mb-2">

<div class="card-body">

<h5>Dr. {{d.name}}</h5>

<button
class="btn btn-sm btn-info"
@click="viewDoctor(d.id)">
View Doctor
</button>

</div>

</div>

<p v-if="!doctors.length">No doctors in this department</p>

</div>

<a href="#/patient-dashboard" class="btn btn-secondary">
Back to Dashboard
</a>

</div>

`,

    data() {
        return {
            department: {},
            doctors: []
        }
    },

    mounted() {
        this.loadDepartment()
    },

    methods: {

        async loadDepartment() {

            try {

                const id = this.$route.params.id

                const res = await fetch("/api/patient/departments/" + id)

                const data = await res.json()

                this.department = data.department || {}
                this.doctors = data.doctors || []

            } catch (err) {

                console.error("Failed to load department", err)

            }

        },

        viewDoctor(id) {

            this.$router.push("/patient/view-doctor/" + id)

        }

    }

})