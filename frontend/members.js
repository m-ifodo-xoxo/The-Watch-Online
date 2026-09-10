const token = localStorage.getItem("token");
const userFullName = localStorage.getItem("userFullName");
const userRole = localStorage.getItem("userRole");

if (!token) {
  window.location.href = "index.html";
}

const logoutBtn = document.querySelector("#logout");
const greeting = document.querySelector("#greeting");
const userRoleDisplay = document.querySelector("#user-role");
const heroSlides = document.querySelector("#hero-slides");
const heroDots = document.querySelector("#hero-dots");
const latestSermons = document.querySelector("#latest-sermons");
const latestTestimonies = document.querySelector("#latest-testimonies");
const latestPrayers = document.querySelector("#latest-prayers");
const hamburger = document.querySelector("#hamburger");
const sidebar = document.querySelector("#sidebar");
const sidebarOverlay = document.querySelector("#sidebar-overlay");
const themeToggle = document.querySelector("#theme-toggle");
const adminDashboardLink = document.querySelector("#admin-dashboard-link");

if (userRole === "admin") adminDashboardLink.style.display = "block";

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

if (userFullName) {
  greeting.innerHTML =
    "Welcome back, <strong>" + userFullName.split(" ")[0] + "</strong>";
}

if (userRole) {
  userRoleDisplay.textContent = userRole;
}

hamburger.addEventListener("click", function () {
  sidebar.classList.toggle("open");
  sidebarOverlay.classList.toggle("open");
});

sidebarOverlay.addEventListener("click", function () {
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("open");
});

let currentSlide = 0;
let totalSlides = 0;
let autoSlideInterval;

async function loadFeaturedSermons() {
  try {
    const { data, error } = await supabaseClient
      .from("sermons")
      .select("id, title, preacher, type, thumbnail")
      .eq("is_featured", true)
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(5);
    if (!error && data.length > 0) {
      buildHeroSlides(await prepareSermons(data));
    } else {
      buildDefaultSlide();
    }
  } catch {
    buildDefaultSlide();
  }
}

function buildHeroSlides(sermons) {
  totalSlides = sermons.length;
  heroSlides.innerHTML = "";
  heroDots.innerHTML = "";

  sermons.forEach(function (sermon, index) {
    const slide = document.createElement("div");
    slide.classList.add("hero-slide");

    const label =
      sermon.type === "text"
        ? "Read Now"
        : sermon.type === "audio"
          ? "Listen Now"
          : sermon.type === "video"
            ? "Watch Now"
            : "Open";

    if (sermon.thumbnail) {
      slide.innerHTML = `
        <img src="${sermon.thumbnail}" alt="${sermon.title}" />
        <div class="hero-slide-overlay">
          
          <h2 class="hero-slide-title">${sermon.title}</h2>
          <p class="hero-slide-preacher">By ${sermon.preacher}</p>
          <button class="hero-slide-btn" data-id="${sermon._id}">${label}</button>
        </div>
      `;
    } else {
      slide.innerHTML = `
        <div class="hero-default-slide">
          <span class="hero-slide-tag">Featured</span>
          <h2>${sermon.title}</h2>
          <p>By ${sermon.preacher}</p>
          <button class="hero-slide-btn" style="margin-top:2.8rem" data-id="${sermon._id}">${label}</button>
        </div>
      `;
    }

    slide.addEventListener("click", function (e) {
      if (e.target.closest(".hero-slide-btn")) {
        window.location.href = "sermons.html?id=" + sermon._id;
      }
    });

    heroSlides.appendChild(slide);

    const dot = document.createElement("button");
    dot.classList.add("hero-dot");
    if (index === 0) dot.classList.add("active");
    dot.addEventListener("click", function () {
      clearInterval(autoSlideInterval);
      goToSlide(index);
      startAutoSlide();
    });
    heroDots.appendChild(dot);
  });

  startAutoSlide();
}

function buildDefaultSlide() {
  heroSlides.innerHTML = `
    <div class="hero-slide">
      <div class="hero-default-slide">
        <h2>The Watch Online</h2>
        <p>Grow in the Word. Access messages and resources.</p>
      </div>
    </div>
  `;
  heroDots.innerHTML = "";
}

function goToSlide(index) {
  currentSlide = index;
  heroSlides.style.transform = `translateX(-${currentSlide * 100}%)`;
  document.querySelectorAll(".hero-dot").forEach(function (dot, i) {
    dot.classList.toggle("active", i === currentSlide);
  });
}

function nextSlide() {
  goToSlide((currentSlide + 1) % totalSlides);
}

function startAutoSlide() {
  clearInterval(autoSlideInterval);
  autoSlideInterval = setInterval(nextSlide, 5000);
}

async function loadLatestSermons() {
  try {
    const { data, error } = await supabaseClient
      .from("sermons")
      .select("id, title, preacher, type, thumbnail")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(8);
    if (!error) {
      displayLatestSermons(await prepareSermons(data));
    } else {
      latestSermons.innerHTML = `<p class="state-message">Could not load sermons</p>`;
    }
  } catch {
    latestSermons.innerHTML = `<p class="state-message">Could not load sermons</p>`;
  }
}

function displayLatestSermons(sermons) {
  if (!sermons.length) {
    latestSermons.innerHTML = `<p class="state-message">No sermons uploaded yet</p>`;
    return;
  }

  latestSermons.innerHTML = sermons
    .map(function (sermon) {
      const thumb = sermon.thumbnail
        ? `<img class="sermon-thumbnail" src="${sermon.thumbnail}" alt="${sermon.title}" />`
        : `<div class="sermon-thumbnail" style="display:flex;align-items:center;justify-content:center;padding:2rem;text-align:center;font-size:1.2rem;color:#333;font-weight:600;letter-spacing:0.03em;">${sermon.title}</div>`;

      return `
        <div class="sermon-card" onclick="window.location.href='sermons.html?id=${sermon._id}'">
          <div class="sermon-thumbnail-wrap">${thumb}</div>
          <div class="sermon-card-info">
            <p class="sermon-card-title">${sermon.title}</p>
            <p class="sermon-card-preacher">${sermon.preacher || ""}</p>
          </div>
        </div>
      `;
    })
    .join("");
}

async function loadLatestTestimonies() {
  try {
    const { data, error } = await supabaseClient
      .from("testimonies")
      .select("category, title, submitted_name, content")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(6);
    if (!error) {
      displayLatestTestimonies(
        data.map(function (testimony) {
          return { ...testimony, submittedName: testimony.submitted_name };
        }),
      );
    } else {
      latestTestimonies.innerHTML = `<p class="state-message">No testimonies yet</p>`;
    }
  } catch {
    latestTestimonies.innerHTML = `<p class="state-message">No testimonies yet</p>`;
  }
}

async function prepareSermons(sermons) {
  return Promise.all(
    sermons.map(async function (sermon) {
      let thumbnail = sermon.thumbnail;
      if (thumbnail && !thumbnail.startsWith("http")) {
        const parts = thumbnail.split("/");
        const result = await supabaseClient.storage
          .from(parts[0])
          .getPublicUrl(parts.slice(1).join("/"));
        thumbnail = result.data.publicUrl;
      }
      return {
        ...sermon,
        _id: sermon.id,
        thumbnail: thumbnail,
        textContent: sermon.text_content,
      };
    }),
  );
}

function displayLatestTestimonies(testimonies) {
  if (!testimonies.length) {
    latestTestimonies.innerHTML = `<p class="state-message">No testimonies yet</p>`;
    return;
  }

  latestTestimonies.innerHTML = testimonies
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

async function loadLatestPrayers() {
  try {
    const { data, error } = await supabaseClient
      .from("prayers")
      .select("content, submitted_name")
      .order("created_at", { ascending: false })
      .limit(6);
    if (!error) {
      displayLatestPrayers(data);
    } else {
      latestPrayers.innerHTML = `<p class="state-message">No prayer points yet</p>`;
    }
  } catch {
    latestPrayers.innerHTML = `<p class="state-message">No prayer points yet</p>`;
  }
}

function displayLatestPrayers(prayers) {
  if (!prayers.length) {
    latestPrayers.innerHTML = `<p class="state-message">No prayer points yet</p>`;
    return;
  }

  latestPrayers.innerHTML = prayers
    .map(function (prayer) {
      return `
        <div class="prayer-card">
          <p class="prayer-card-content">${prayer.content}</p>
          <p class="prayer-card-name">${prayer.submitted_name || "Anonymous"}</p>
        </div>
      `;
    })
    .join("");
}

logoutBtn.addEventListener("click", async function () {
  await supabaseClient.auth.signOut();
  localStorage.removeItem("token");
  localStorage.removeItem("userFullName");
  localStorage.removeItem("userRole");
  window.location.href = "index.html";
});

loadFeaturedSermons();
loadLatestSermons();
loadLatestTestimonies();
loadLatestPrayers();
