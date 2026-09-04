const token = localStorage.getItem("token");
const userRole = localStorage.getItem("userRole");

if (!token) window.location.href = "index.html";

const sidebar = document.querySelector("#sidebar");
const overlay = document.querySelector("#sidebar-overlay");
const prayerList = document.querySelector("#prayer-list");
const prayerCount = document.querySelector("#prayer-count");
const form = document.querySelector("#prayer-form");
const errorMessage = document.querySelector("#prayer-error");
const successMessage = document.querySelector("#prayer-success");
const adminLink = document.querySelector("#admin-dashboard-link");

if (userRole === "admin") adminLink.style.display = "block";
if (localStorage.getItem("theme") === "light")
  document.body.classList.add("light");

document.querySelector("#theme-toggle").addEventListener("click", function () {
  document.body.classList.toggle("light");
  localStorage.setItem(
    "theme",
    document.body.classList.contains("light") ? "light" : "dark",
  );
});
document.querySelector("#hamburger").addEventListener("click", function () {
  sidebar.classList.toggle("open");
  overlay.classList.toggle("open");
});
overlay.addEventListener("click", function () {
  sidebar.classList.remove("open");
  overlay.classList.remove("open");
});
document.querySelector("#logout").addEventListener("click", async function () {
  await supabaseClient.auth.signOut();
  localStorage.removeItem("token");
  localStorage.removeItem("userFullName");
  localStorage.removeItem("userRole");
  window.location.href = "index.html";
});

function renderPrayers(prayers) {
  prayerCount.textContent =
    prayers.length + (prayers.length === 1 ? " prayer" : " prayers");
  if (!prayers.length) {
    prayerList.innerHTML = '<p class="state-message">No prayer points yet.</p>';
    return;
  }
  prayerList.innerHTML = prayers
    .map(function (prayer) {
      return (
        '<article class="prayer-item"><p>' +
        prayer.content +
        "</p><footer>Shared by " +
        (prayer.submitted_name || "Anonymous") +
        "</footer></article>"
      );
    })
    .join("");
}

async function loadPrayers() {
  const result = await supabaseClient
    .from("prayers")
    .select("*")
    .order("created_at", { ascending: false });
  if (result.error) {
    prayerList.innerHTML =
      '<p class="state-message">Could not load prayer points.</p>';
    return;
  }
  renderPrayers(result.data || []);
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  errorMessage.textContent = "";
  successMessage.textContent = "";
  const content = document.querySelector("#prayer-content").value.trim();
  const name =
    document.querySelector("#prayer-name").value.trim() || "Anonymous";
  if (!content) {
    errorMessage.textContent = "Please write a prayer point.";
    return;
  }
  const userResult = await supabaseClient.auth.getUser();
  const result = await supabaseClient.from("prayers").insert({
    content: content,
    submitted_name: name,
    submitted_by: userResult.data.user.id,
  });
  if (result.error) {
    errorMessage.textContent = result.error.message;
    return;
  }
  form.reset();
  successMessage.textContent = "Your prayer point has been added.";
  loadPrayers();
});

loadPrayers();
