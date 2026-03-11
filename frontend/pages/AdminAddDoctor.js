Vue.component("admin-add-doctor", {
  template: `
<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

<h2 class="mb-4">Add New Doctor</h2>

<form @submit.prevent="addDoctor">

  <div class="mb-3">

    <label class="form-label">Name</label>

    <input
      type="text"
      class="form-control"
      v-model="name"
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

    <label class="form-label">Contact Number</label>

    <input
      type="text"
      class="form-control"
      v-model="contact"
      required>

  </div>


  <div class="mb-3">

    <label class="form-label">Years of Experience</label>

    <input
      type="number"
      class="form-control"
      v-model="experience"
      required>

  </div>


  <div class="mb-3">

    <label class="form-label">Assign Department</label>

    <select
      class="form-select"
      v-model="department_id"
      required>

      <option disabled value="">
        Select a department
      </option>

      <option
        v-for="dept in departments"
        :key="dept.id"
        :value="dept.id">

        {{ dept.name }}

      </option>

    </select>

  </div>


  <div class="mb-3">

    <label class="form-label">Password</label>

    <input
      type="password"
      class="form-control"
      v-model="password"
      required>

  </div>


  <button type="submit" class="btn btn-primary">
    Add Doctor
  </button>

</form>

  <div v-if="alertMessage" :class="'alert alert-' + alertType">
    {{ alertMessage }}
  </div>

<a href="#/admin-dashboard"
   class="btn btn-secondary mt-3">
   Back to Dashboard
</a>

</div>

</div>
`,

  data() {
    return {
      name: "",
      email: "",
      contact: "",
      experience: "",
      password: "",
      department_id: "",

      departments: [],

      alertMessage: "",
      alertType: "",
    };
  },

  mounted() {
    this.loadDepartments();
  },

  methods: {
    async loadDepartments() {
      try {
        const res = await fetch("/api/departments");

        const data = await res.json();

        this.departments = data;
      } catch (error) {
        console.error("Failed to load departments", error);
      }
    },

    async addDoctor() {
      try {
        const res = await fetch("/api/admin/doctors", {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            name: this.name,
            email: this.email,
            contact: this.contact,
            experience: this.experience,
            password: this.password,
            department_id: this.department_id,
          }),
        });

        const data = await res.json();

        if (res.ok) {
          this.alertMessage = data.message;
          this.alertType = "success";

          this.name = "";
          this.email = "";
          this.contact = "";
          this.experience = "";
          this.password = "";
          this.department_id = "";

          setTimeout(() => {
            window.location.href = "#/admin-dashboard";
          }, 3000);
        } else {
          this.alertMessage =
            data.error || data.message || "Failed to add doctor";
          this.alertType = "danger";
        }
      } catch (error) {
        console.error("Add doctor failed", error);
      }
    },
  },
});
