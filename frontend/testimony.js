const token = localStorage.getItem("token");

if (!token) {
  window.location.href = "index.html";
}

const titleInput = document.querySelector("#testimony-title");
const categoryInput = document.querySelector("#testimony-category");
const nameInput = document.querySelector("#testimony-name");
const contentInput = document.querySelector("#testimony-content");
const submitBtn = document.querySelector("#submit-testimony");
const titleError = document.querySelector("#title-error");
const categoryError = document.querySelector("#category-error");
const contentError = document.querySelector("#content-error");
const generalError = document.querySelector("#general-error");
const successMessage = document.querySelector("#success-message");
const testimoniesContainer = document.querySelector("#testimonies-container");
const logoutBtn = document.querySelector("#logout");
const hamburger = document.querySelector("#hamburger");
const sidebar = document.querySelector("#sidebar");
const sidebarOverlay = document.querySelector("#sidebar-overlay");
const themeToggle = document.querySelector("#theme-toggle");
const adminDashboardLink = document.querySelector("#admin-dashboard-link");

if (localStorage.getItem("userRole") === "admin")
  adminDashboardLink.style.display = "block";

if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light");
}

themeToggle.addEventListener("click", function () {
  document.body.classList.toggle("light");
  localStorage.setItem(
    "theme",
    document.body.classList.contains("light") ? "light" : "dark",
  );
});

hamburger.addEventListener("click", function () {
  sidebar.classList.toggle("open");
  sidebarOverlay.classList.toggle("open");
});

sidebarOverlay.addEventListener("click", function () {
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("open");
});

async function loadTestimonies() {
  try {
    const { data, error } = await supabaseClient
      .from("testimonies")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (!error) {
      displayTestimonies(
        (data || []).map(function (testimony) {
          return { ...testimony, submittedName: testimony.submitted_name };
        }),
      );
    } else {
      testimoniesContainer.innerHTML = `<p class="state-message">Could not load testimonies</p>`;
    }
  } catch {
    testimoniesContainer.innerHTML = `<p class="state-message">Could not connect to server</p>`;
  }
}

function displayTestimonies(testimonies) {
  if (!testimonies.length) {
    testimoniesContainer.innerHTML = `<p class="state-message">No testimonies yet. Be the first to share.</p>`;
    return;
  }

  testimoniesContainer.innerHTML = testimonies
    .map(function (t) {
      return `
        <div class="testimony-card">
          <span class="testimony-card-category">${t.category}</span>
          <h3 class="testimony-card-title">${t.title}</h3>
          <p class="testimony-card-name">${t.submittedName}</p>
          <p class="testimony-card-content">${t.content}</p>
        </div>
      `;
    })
    .join("");
}

submitBtn.addEventListener("click", async function () {
  titleError.textContent = "";
  categoryError.textContent = "";
  contentError.textContent = "";
  generalError.textContent = "";
  successMessage.textContent = "";

  const titleValue = titleInput.value.trim();
  const categoryValue = categoryInput.value;
  const nameValue = nameInput.value.trim();
  const contentValue = contentInput.value.trim();

  if (!titleValue) {
    titleError.textContent = "Title is required";
    return;
  }

  if (!categoryValue) {
    categoryError.textContent = "Please select a category";
    return;
  }

  if (!contentValue) {
    contentError.textContent = "Please write your testimony";
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";

  try {
    const { data: sessionData } = await supabaseClient.auth.getUser();
    const { error } = await supabaseClient.from("testimonies").insert({
      title: titleValue,
      category: categoryValue,
      submitted_name: nameValue || "Anonymous",
      content: contentValue,
      submitted_by: sessionData.user.id,
    });

    if (!error) {
      successMessage.textContent =
        "Your testimony has been submitted and is awaiting approval.";
      titleInput.value = "";
      categoryInput.value = "";
      nameInput.value = "";
      contentInput.value = "";
    } else {
      generalError.textContent = error.message || "Something went wrong";
    }
  } catch {
    generalError.textContent = "Something went wrong, please try again";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Testimony";
  }
});

logoutBtn.addEventListener("click", async function () {
  await supabaseClient.auth.signOut();
  localStorage.removeItem("token");
  localStorage.removeItem("userFullName");
  localStorage.removeItem("userRole");
  window.location.href = "index.html";
});

loadTestimonies();
