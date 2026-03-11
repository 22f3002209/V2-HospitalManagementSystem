Vue.component("patient-profile", {
  template: `

<div>

<patient-navbar></patient-navbar>

    <div class="container mt-4">

    <h2>My Profile</h2>

    <form @submit.prevent="updateProfile">

        <div class="mb-3">
        <label class="form-label">Full Name</label>
        <input v-model="profile.fullname" class="form-control">
        </div>

        <div class="mb-3">
        <label>Email</label>
        <input v-model="profile.email" class="form-control">
        </div>

        <div class="mb-3">
        <label>Contact</label>
        <input v-model="profile.contact" class="form-control">
        </div>

        <div class="mb-3">
        <label>Age</label>
        <input v-model="profile.age" class="form-control">
        </div>

        <div class="mb-3">
        <label>Password</label>
        <input type="password" v-model="password" class="form-control">
        </div>

    <button class="btn btn-primary">
        Update Profile
    </button>

    </form>

    </div>

</div>

`,

  data() {
    return {
      profile: {},
      password: "",
    };
  },

  mounted() {
    this.loadProfile();
  },

  methods: {
    async loadProfile() {
      const res = await fetch("/api/patient/profile");

      const data = await res.json();

      this.profile = data;
    },

    async updateProfile() {
      const res = await fetch("/api/patient/profile", {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          fullname: this.profile.fullname,
          email: this.profile.email,
          contact: this.profile.contact,
          age: this.profile.age,
          password: this.password,
        }),
      });

      const data = await res.json();

      alert(data.message);
    },
  },
});
