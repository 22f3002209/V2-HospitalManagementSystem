Vue.component("admin-add-department", {
  template: `
<div>

<admin-navbar></admin-navbar>

<div class="container mt-4">

  <h2>Add Department</h2>

  <form @submit.prevent="addDepartment">

    <div class="mb-3">
      <label class="form-label">Department Name</label>

      <input
        type="text"
        class="form-control"
        v-model="name"
        required>
    </div>


    <div class="mb-3">
      <label class="form-label">Description</label>

      <textarea
        class="form-control"
        v-model="description"
        required>
      </textarea>
    </div>


    <button type="submit" class="btn btn-success">
      Add Department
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
      description: "",
      alertMessage: "",
      alertType: "",
    };
  },

  mounted() {},

  methods: {
    async addDepartment() {
      try {
        const res = await fetch("/api/admin/departments", {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            name: this.name,
            description: this.description,
          }),
        });

        const data = await res.json();

        if (res.ok) {
          this.alertMessage = data.message;
          this.alertType = "success";

          this.name = "";
          this.description = "";

          setTimeout(() => {
            window.location.href = "#/admin-dashboard";
          }, 3000);
        } else {
          this.alertMessage =
            data.error || data.message || "Failed to add department";
          this.alertType = "danger";
        }
      } catch (error) {
        this.alertMessage = "An error occurred";
        this.alertType = "danger";
      }
    },
  },
});
