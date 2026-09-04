const token = localStorage.getItem("token");

if (!token) {
  window.location.href = "index.html";
}

const logoutBtn = document.querySelector("#logout");
const suggestionName = document.querySelector("#suggestion-name");
const suggestionContent = document.querySelector("#suggestion-content");
const suggestionError = document.querySelector("#suggestion-error");
const suggestionSuccess = document.querySelector("#suggestion-success");
const submitSuggestionBtn = document.querySelector("#submit-suggestion");
const faqQuestion = document.querySelector("#faq-question");
const faqError = document.querySelector("#faq-error");
const faqSuccess = document.querySelector("#faq-success");
const submitQuestionBtn = document.querySelector("#submit-question");
const faqContainer = document.querySelector("#faq-container");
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

async function loadFAQs() {
  try {
    const { data, error } = await supabaseClient
      .from("faqs")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (!error) {
      displayFAQs(
        (data || []).map(function (faq) {
          return {
            ...faq,
            isPublished: faq.is_published,
            answeredByAdmin: faq.answered_by_admin,
          };
        }),
      );
    } else {
      faqContainer.innerHTML = `<p class="state-message">Could not load FAQs</p>`;
    }
  } catch {
    faqContainer.innerHTML = `<p class="state-message">Could not connect to server</p>`;
  }
}

function displayFAQs(faqs) {
  if (!faqs.length) {
    faqContainer.innerHTML = `<p class="state-message">No FAQs yet. Be the first to ask.</p>`;
    return;
  }

  faqContainer.innerHTML = faqs
    .map(function (faq) {
      return `
        <div class="faq-item">
          <div class="faq-question">
            <span>${faq.question}</span>
            <span class="faq-arrow">▼</span>
          </div>
          <div class="faq-answer">${faq.answer}</div>
        </div>
      `;
    })
    .join("");

  attachFAQAccordion();
}

function attachFAQAccordion() {
  document.querySelectorAll(".faq-item").forEach(function (item) {
    item.querySelector(".faq-question").addEventListener("click", function () {
      const isOpen = item.classList.contains("open");
      document
        .querySelectorAll(".faq-item")
        .forEach((i) => i.classList.remove("open"));
      if (!isOpen) item.classList.add("open");
    });
  });
}

submitSuggestionBtn.addEventListener("click", async function () {
  suggestionError.textContent = "";
  suggestionSuccess.textContent = "";

  const nameValue = suggestionName.value.trim();
  const contentValue = suggestionContent.value.trim();

  if (!contentValue) {
    suggestionError.textContent = "Please write your suggestion";
    return;
  }

  submitSuggestionBtn.disabled = true;
  submitSuggestionBtn.textContent = "Submitting...";

  try {
    const { data: sessionData } = await supabaseClient.auth.getUser();
    const { error } = await supabaseClient.from("suggestions").insert({
      content: contentValue,
      submitted_name: nameValue || "Anonymous",
      submitted_by: sessionData.user.id,
    });

    if (!error) {
      suggestionSuccess.textContent =
        "Your suggestion has been submitted. Thank you.";
      suggestionContent.value = "";
      suggestionName.value = "";
    } else {
      suggestionError.textContent = error.message || "Something went wrong";
    }
  } catch {
    suggestionError.textContent = "Something went wrong, please try again";
  } finally {
    submitSuggestionBtn.disabled = false;
    submitSuggestionBtn.textContent = "Submit Suggestion";
  }
});

submitQuestionBtn.addEventListener("click", async function () {
  faqError.textContent = "";
  faqSuccess.textContent = "";

  const questionValue = faqQuestion.value.trim();

  if (!questionValue) {
    faqError.textContent = "Please write your question";
    return;
  }

  submitQuestionBtn.disabled = true;
  submitQuestionBtn.textContent = "Submitting...";

  try {
    const { data: sessionData } = await supabaseClient.auth.getUser();
    const { error } = await supabaseClient.from("faqs").insert({
      question: questionValue,
      asked_by: sessionData.user.id,
    });

    if (!error) {
      faqSuccess.textContent =
        "Your question has been submitted. The admin will answer it soon.";
      faqQuestion.value = "";
    } else {
      faqError.textContent = error.message || "Something went wrong";
    }
  } catch {
    faqError.textContent = "Something went wrong, please try again";
  } finally {
    submitQuestionBtn.disabled = false;
    submitQuestionBtn.textContent = "Submit Question";
  }
});

logoutBtn.addEventListener("click", async function () {
  await supabaseClient.auth.signOut();
  localStorage.removeItem("token");
  localStorage.removeItem("userFullName");
  localStorage.removeItem("userRole");
  window.location.href = "index.html";
});

loadFAQs();
