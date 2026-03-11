Vue.component("admin-login", {
  template: `
<div>

  <main-navbar></main-navbar>

  <div class="container">

    <div class="row justify-content-center mt-5">

      <div class="col-md-6">

        <h2 class="text-center mb-4">Admin Login</h2>

        <form @submit.prevent="loginAdmin">

          <div class="mb-3">
            <label class="form-label">Enter Email</label>
            <input
              type="email"
              class="form-control"
              v-model="email"
              required
              autofocus>
          </div>

          <div class="mb-3">
            <label class="form-label">Enter Password</label>
            <input
              type="password"
              class="form-control"
              v-model="password"
              required>
          </div>

          <button type="submit" class="btn btn-dark w-100">
            Login as Admin
          </button>

        </form>

        <div v-if="errorMessage" class="alert alert-danger mt-3">
          {{ errorMessage }}
        </div>

      </div>

    </div>

  </div>

</div>
`,

  data() {
    return {
      email: "",
      password: "",
      errorMessage: "",
    };
  },

  methods: {
    async loginAdmin() {
      this.errorMessage = "";

      try {
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: this.email,
            password: this.password,
          }),
        });

        const data = await res.json();

        if (res.ok) {
          this.$router.push("/admin-dashboard");
          return;
        }

        this.errorMessage =
          data.error || data.message || "Invalid email or password";
      } catch (error) {
        console.error("Admin login error", error);
        this.errorMessage = "Server error. Please try again.";
      }
    },
  },
});
