Vue.component("admin-appointment-history", {
  template: `

<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<h2>Appointment History</h2>

<div v-if="histories.length">

<div
v-for="h in histories"
:key="h.visit_no"
class="card mb-3 shadow-sm">

<div class="card-body">

<h5 class="card-title">
Visit #{{h.visit_no}}
</h5>

<p class="mb-1"><strong>Date:</strong> {{h.visit_date}}</p>
<p class="mb-1"><strong>Doctor:</strong> Dr. {{h.doctor}}</p>
<p class="mb-1"><strong>Department:</strong> {{h.department}}</p>
<p class="mb-1"><strong>Visit Type:</strong> {{h.visit_type}}</p>
<p class="mb-1"><strong>Tests Done:</strong> {{h.tests_done}}</p>
<p class="mb-1"><strong>Diagnosis:</strong> {{h.diagnosis}}</p>
<p class="mb-1"><strong>Prescription:</strong> {{h.prescription}}</p>
<p class="mb-0"><strong>Medicines:</strong> {{h.medicines}}</p>

</div>

</div>

</div>

<button
class="btn btn-secondary mt-3"
@click="$router.push('/admin/appointments')">

Back

</button>

</div>

</div>

`,

  data() {
    return {
      histories: [],
    };
  },

  mounted() {
    this.loadHistory();
  },

  methods: {
    async loadHistory() {
      const id = this.$route.params.id;

      const res = await fetch("/api/admin/appointments/" + id + "/history");

      const data = await res.json();

      this.histories = data.histories || [];
    },
  },
});
