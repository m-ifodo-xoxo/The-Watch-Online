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
  createAccountToggle.setAttribute("aria-pressed", "true");
  loginToggle.setAttribute("aria-pressed", "false");
});

loginToggle.addEventListener("click", function () {
  window.location.href = "index.html";
});

const fullNameInput = document.querySelector("#fullname");
const emailInput = document.querySelector("#email");
const phoneInput = document.querySelector("#phone");
const passwordInput = document.querySelector("#password");
const confirmPasswordInput = document.querySelector("#confirm-password");

const addressInput = document.querySelector("#address");

const branchInput = document.querySelector("#branch");
const cellInput = document.querySelector("#cell");
const positionInput = document.querySelector("#position");

const fullNameError = document.querySelector("#fullname-error");
const emailError = document.querySelector("#email-error");
const phoneError = document.querySelector("#phone-error");
const passwordError = document.querySelector("#password-error");
const confirmPasswordError = document.querySelector("#confirm-password-error");

const addressError = document.querySelector("#address-error");
const studentError = document.querySelector("#student-error");
const maritalError = document.querySelector("#marital-error");

const bornAgainError = document.querySelector("#born-again-error");
const holySpiritError = document.querySelector("#holy-spirit-error");
const bdcError = document.querySelector("#bdc-error");

const generalError = document.querySelector("#general-error");

function getRadioValue(name) {
  const selected = document.querySelector(`input[name = "${name}"]:checked`);
  return selected ? selected.value : "";
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  generalError.textContent = "";
  fullNameError.textContent = "";
  emailError.textContent = "";
  phoneError.textContent = "";
  passwordError.textContent = "";
  confirmPasswordError.textContent = "";
  addressError.textContent = "";
  studentError.textContent = "";
  maritalError.textContent = "";
  bornAgainError.textContent = "";
  holySpiritError.textContent = "";
  bdcError.textContent = "";

  const fullNameValue = fullNameInput.value.trim();
  const emailValue = emailInput.value.trim();
  const phoneValue = phoneInput.value.trim();
  const passwordValue = passwordInput.value.trim();
  const confirmPasswordValue = confirmPasswordInput.value.trim();
  const addressValue = addressInput.value.trim();
  const branchValue = branchInput.value.trim();
  const cellValue = cellInput.value.trim();
  const positionValue = positionInput.value.trim();

  const isStudentValue = getRadioValue("isStudent");
  const maritalStatusValue = getRadioValue("maritalStatus");
  const bornAgainValue = getRadioValue("bornAgain");
  const holySpiritValue = getRadioValue("holySpirit");
  const isBDCMemberValue = getRadioValue("isBDCMember");
  const wantsMembershipValue = getRadioValue("wantsMembership");

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^\+?[\d\s\-]{7,15}$/;

  if (fullNameValue === "") {
    fullNameError.textContent = "Full name is required";
    return;
  } else if (emailValue === "") {
    emailError.textContent = "Email is required";
    return;
  } else if (!emailPattern.test(emailValue)) {
    emailError.textContent = "Please enter a valid email address";
    return;
  } else if (phoneValue === "") {
    phoneError.textContent = "Phone number is required";
    return;
  } else if (!phonePattern.test(phoneValue)) {
    phoneError.textContent = "Please enter a valid phone number";
    return;
  } else if (passwordValue === "") {
    passwordError.textContent = "Password is required";
    return;
  } else if (passwordValue.length < 8) {
    passwordError.textContent = "Password must be at least 8 characters";
    return;
  } else if (confirmPasswordValue === "") {
    confirmPasswordError.textContent = "Please confirm your password";
    return;
  } else if (passwordValue !== confirmPasswordValue) {
    confirmPasswordError.textContent = "Passwords do not match";
    return;
  } else if (addressValue === "") {
    addressError.textContent = "Address or department is required";
    return;
  } else if (isStudentValue === "") {
    studentError.textContent = "Please select an option";
    return;
  } else if (maritalStatusValue === "") {
    maritalError.textContent = "Please select your marital status";
    return;
  } else if (bornAgainValue === "") {
    bornAgainError.textContent = "Please select an option";
    return;
  } else if (holySpiritValue === "") {
    holySpiritError.textContent = "Please select an option";
    return;
  } else if (isBDCMemberValue === "") {
    bdcError.textContent = "Please select an option";
    return;
  }

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email: emailValue,
      password: passwordValue,
      options: {
        data: {
          fullName: fullNameValue,
          phone: phoneValue,
          address: addressValue,
          isStudent: isStudentValue,
          maritalStatus: maritalStatusValue,
          bornAgain: bornAgainValue,
          holySpirit: holySpiritValue,
          isBDCMember: isBDCMemberValue,
          branch: branchValue,
          cell: cellValue,
          position: positionValue,
          wantsMembership: wantsMembershipValue,
        },
      },
    });

    if (!error && data.user && data.session) {
      localStorage.setItem("token", data.session.access_token);
      localStorage.setItem("userFullName", fullNameValue);
      localStorage.setItem("userRole", "member");
      window.location.href = "members.html";
    } else if (!error && data.user && !data.session) {
      generalError.textContent =
        "Account created. Check your email to confirm your account before signing in.";
    } else {
      const message = error.message || "Could not create your account";
      generalError.textContent =
        message.toLowerCase().includes("rate limit") ||
        message.toLowerCase().includes("email limit")
          ? "Supabase has temporarily limited confirmation emails. Wait a while before trying again, or disable email confirmation during development."
          : message;
    }
  } catch (error) {
    generalError.textContent = "Something went wrong, please try again";
    console.log("Registration error:", error);
  }
});
