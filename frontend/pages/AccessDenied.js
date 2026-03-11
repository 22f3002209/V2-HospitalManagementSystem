Vue.component("access-denied", {
  template: `
<div class="container text-center mt-5">

<h2 class="text-danger">Access Denied</h2>

<p>You are not allowed to access this page.</p>

<router-link to="/" class="btn btn-primary mt-3">
Go Home
</router-link>

</div>
`,
});
