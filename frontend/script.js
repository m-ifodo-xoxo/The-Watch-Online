const form = document.querySelector("form");
const createAccountToggle = document.querySelector("#create-account-toggle");
const loginToggle = document.querySelector("#login-toggle");

document.querySelectorAll(".password-toggle").forEach(function (button) {
  button.addEventListener("click", function () {
    const password = document.querySelector(
      "#" + button.dataset.passwordTarget,
    );
    const isVisible = password.type === "text";
    password.type = isVisible ? "password" : "text";
    button.classList.toggle("is-visible", !isVisible);
    button.setAttribute(
      "aria-label",
      isVisible ? "Show password" : "Hide password",
    );
  });
});

createAccountToggle.addEventListener("click", function () {
  window.location.href = "register.html";
});

loginToggle.addEventListener("click", function () {
  createAccountToggle.setAttribute("aria-pressed", "false");
  loginToggle.setAttribute("aria-pressed", "true");
});
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const emailError = document.querySelector("#email-error");
const passwordError = document.querySelector("#password-error");

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  emailError.textContent = "";
  passwordError.textContent = "";

  const emailValue = emailInput.value.trim();
  const passwordValue = passwordInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (emailValue === "") {
    emailError.textContent = "Email is required";
    return;
  } else if (!emailPattern.test(emailValue)) {
    emailError.textContent = "Please enter a valid email address";
    return;
  } else if (passwordValue === "") {
    passwordError.textContent = "Password is required";
    return;
  } else if (passwordValue.length < 8) {
    passwordError.textContent = "Password must be at least 8 characters";
    return;
  }

  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: emailValue,
      password: passwordValue,
    });

    if (!error && data.user) {
      localStorage.setItem("token", data.session.access_token);
      const { data: profile, error: profileError } = await supabaseClient
        .from("profiles")
        .select("full_name, role")
        .eq("id", data.user.id)
        .single();

      if (profileError) throw profileError;
      localStorage.setItem("userFullName", profile.full_name);
      localStorage.setItem("userRole", profile.role);

      window.location.href =
        profile.role === "admin" ? "admin.html" : "members.html";
    } else {
      emailError.textContent = error.message;
    }
  } catch (error) {
    emailError.textContent = "Something went wrong, please try again";
    console.log("Login error:", error);
  }
});
