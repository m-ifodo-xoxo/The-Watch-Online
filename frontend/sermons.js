const token = localStorage.getItem("token");
const role = localStorage.getItem("userRole");

if (!token) {
  window.location.href = "index.html";
}

const sermonsContainer = document.querySelector("#sermons-container");
const sermonReaderPage = document.querySelector("#sermon-reader");
const sermonsPage = document.querySelector("#sermons-page");
const sermonContent = document.querySelector("#sermon-content");
const backBtn = document.querySelector("#back-btn");
const logoutBtn = document.querySelector("#logout");
const filterToggle = document.querySelector("#filter-toggle");
const filterPanel = document.querySelector("#filter-panel");
const hamburger = document.querySelector("#hamburger");
const sidebar = document.querySelector("#sidebar");
const sidebarOverlay = document.querySelector("#sidebar-overlay");
const themeToggle = document.querySelector("#theme-toggle");
const adminDashboardLink = document.querySelector("#admin-dashboard-link");

let allSermons = [];

if (role === "admin") adminDashboardLink.style.display = "block";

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

async function loadSermons() {
  try {
    const { data, error } = await supabaseClient
      .from("sermons")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (!error) {
      allSermons = await prepareSermons(data || []);
      displaySermons(allSermons);
    } else {
      sermonsContainer.innerHTML = `<p class="state-message">Could not load sermons</p>`;
    }
  } catch {
    sermonsContainer.innerHTML = `<p class="state-message">Could not connect to server</p>`;
  }
}

async function prepareSermons(sermons) {
  return Promise.all(
    sermons.map(async function (sermon) {
      return {
        ...sermon,
        _id: sermon.id,
        textContent: sermon.text_content,
        filePath: await getMediaUrl(sermon.file_path),
        thumbnail: await getMediaUrl(sermon.thumbnail),
        videoUrl: sermon.video_url,
      };
    }),
  );
}

async function getMediaUrl(value) {
  if (!value) return "";
  if (value.startsWith("http")) return value;
  const separator = value.indexOf("/");
  if (separator < 1) return value;
  const bucket = value.slice(0, separator);
  const path = value.slice(separator + 1);
  if (bucket === "sermon-covers") {
    return supabaseClient.storage.from(bucket).getPublicUrl(path).data
      .publicUrl;
  }
  const result = await supabaseClient.storage
    .from(bucket)
    .createSignedUrl(path, 3600);
  return result.data ? result.data.signedUrl : "";
}

function displaySermons(sermons) {
  if (!sermons.length) {
    sermonsContainer.innerHTML = `<p class="state-message">No sermons found</p>`;
    return;
  }

  const typeIcons = { text: "📖", audio: "🎵", video: "🎬", pdf: "📄" };

  sermonsContainer.innerHTML = `
    <div class="sermons-grid">
      ${sermons
        .map(function (sermon) {
          const thumbInner = sermon.thumbnail
            ? `<img class="sermon-thumbnail" src="${sermon.thumbnail}" alt="${sermon.title}" />`
            : `<div class="sermon-no-thumb">${typeIcons[sermon.type] || "📖"}</div>`;

          const label =
            sermon.type === "text"
              ? "Read Sermon"
              : sermon.type === "audio"
                ? "Listen"
                : sermon.type === "video"
                  ? "Watch"
                  : "Download PDF";

          return `
            <div class="sermon-card" data-id="${sermon._id}">
              <div class="sermon-thumbnail-wrap">${thumbInner}</div>
              <div class="sermon-card-body">
                <span class="sermon-card-type">${sermon.type}</span>
                <h3 class="sermon-card-title">${sermon.title}</h3>
                <p class="sermon-card-preacher">${sermon.preacher}</p>
                <button class="sermon-card-btn" data-id="${sermon._id}">${label}</button>
              </div>
            </div>
          `;
        })
        .join("")}
    </div>
  `;

  attachSermonCardEvents();
}

function attachSermonCardEvents() {
  document.querySelectorAll(".sermon-card-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const sermon = allSermons.find((s) => s._id === btn.dataset.id);
      if (sermon) openSermon(sermon);
    });
  });
}

function openSermon(sermon) {
  sermonsPage.style.display = "none";
  sermonReaderPage.style.display = "flex";
  sermonReaderPage.style.flexDirection = "column";
  window.scrollTo(0, 0);

  if (sermon.type === "text") {
    renderTextSermon(sermon);
  } else if (sermon.type === "audio") {
    renderAudioSermon(sermon);
  } else if (sermon.type === "video") {
    renderVideoSermon(sermon);
  } else if (sermon.type === "pdf") {
    renderPdfSermon(sermon);
  }
}

function renderTextSermon(sermon) {
  const paragraphs = (sermon.textContent || "")
    .split("\n")
    .filter((p) => p.trim());

  let body = `
    <div class="reader-body">
      <span class="reader-tag">Sermon — Text</span>
      <h1 class="reader-title">${sermon.title}</h1>
      <p class="reader-meta">By ${sermon.preacher}</p>
  `;

  if (token) {
    body += `<div class="reader-text">`;
    paragraphs.forEach((p) => {
      body += `<p>${p}</p>`;
    });
    body += `</div>`;
    body += `
      <button class="download-btn" onclick="downloadPDF('${sermon._id}')">
        Download as PDF
      </button>
    `;
  } else {
    const preview = paragraphs.slice(0, 2);
    const rest = paragraphs.slice(2);

    body += `<div class="reader-text">`;
    preview.forEach((p) => {
      body += `<p>${p}</p>`;
    });
    body += `</div>`;

    if (rest.length) {
      body += `<div class="content-preview"><div class="content-blur"><div class="reader-text">`;
      rest.forEach((p) => {
        body += `<p>${p}</p>`;
      });
      body += `</div></div>
        <div class="lock-overlay">
          <span class="lock-icon">🔒</span>
          <p class="lock-message">Log in to read the full sermon</p>
          <button class="lock-btn" onclick="window.location.href='index.html'">Log In to Continue</button>
        </div>
      </div>`;
    }
  }

  body += `</div>`;
  sermonContent.innerHTML = body;
}

function renderAudioSermon(sermon) {
  sermonContent.innerHTML = `
    <div class="reader-media">
      <span class="reader-tag">Sermon — Audio</span>
      <h1 class="reader-title">${sermon.title}</h1>
      <p class="reader-meta">By ${sermon.preacher}</p>
      <div class="audio-wrap">
        <audio controls>
          <source src="${sermon.filePath}" type="audio/mpeg">
          Your browser does not support the audio player.
        </audio>
      </div>
    </div>
  `;
}

function renderVideoSermon(sermon) {
  let videoHTML = "";

  if (sermon.videoUrl) {
    const embedUrl = sermon.videoUrl
      .replace("watch?v=", "embed/")
      .replace("youtu.be/", "youtube.com/embed/");
    videoHTML = `
      <div class="video-wrap">
        <iframe src="${embedUrl}" allowfullscreen></iframe>
      </div>
    `;
  } else if (sermon.filePath) {
    videoHTML = `
      <div class="video-wrap">
        <video controls>
          <source src="${sermon.filePath}" type="video/mp4">
          Your browser does not support the video player.
        </video>
      </div>
    `;
  }

  sermonContent.innerHTML = `
    <div class="reader-media">
      <span class="reader-tag">Sermon — Video</span>
      <h1 class="reader-title">${sermon.title}</h1>
      <p class="reader-meta">By ${sermon.preacher}</p>
      ${videoHTML}
    </div>
  `;
}

function renderPdfSermon(sermon) {
  sermonContent.innerHTML = `
    <div class="reader-pdf">
      <span class="reader-tag">Sermon — PDF</span>
      <h1 class="reader-title">${sermon.title}</h1>
      <p class="reader-meta">By ${sermon.preacher}</p>
      <a href="${sermon.filePath}" target="_blank" class="pdf-open-btn">
        Open PDF
      </a>
    </div>
  `;
}

function downloadPDF(sermonId) {
  const sermon = allSermons.find(function (item) {
    return item._id === sermonId;
  });
  if (!sermon) return;

  if (sermon.type === "pdf" && sermon.filePath) {
    window.open(sermon.filePath, "_blank");
    return;
  }

  if (!window.jspdf || !window.jspdf.jsPDF) {
    window.print();
    return;
  }

  const pdf = new window.jspdf.jsPDF();
  const lines = pdf.splitTextToSize(
    (sermon.textContent || "").replace(/\r/g, ""),
    170,
  );
  let y = 22;
  pdf.setFontSize(18);
  pdf.text(sermon.title, 20, y);
  y += 9;
  pdf.setFontSize(11);
  pdf.text("By " + sermon.preacher, 20, y);
  y += 12;
  pdf.setFontSize(12);

  lines.forEach(function (line) {
    if (y > 280) {
      pdf.addPage();
      y = 20;
    }
    pdf.text(line, 20, y);
    y += 7;
  });

  pdf.save(sermon.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() + ".pdf");
}

function filterSermons() {
  const checked = Array.from(
    document.querySelectorAll("#filter-panel input:checked"),
  ).map((b) => b.value);

  displaySermons(
    checked.length
      ? allSermons.filter((s) => checked.includes(s.type))
      : allSermons,
  );
}

filterToggle.addEventListener("click", function (event) {
  event.stopPropagation();
  filterPanel.classList.toggle("open");
});

filterPanel.addEventListener("click", function (event) {
  event.stopPropagation();
});

document.addEventListener("click", function (e) {
  if (!filterToggle.contains(e.target) && !filterPanel.contains(e.target)) {
    filterPanel.classList.remove("open");
  }
});

filterPanel.addEventListener("change", filterSermons);

backBtn.addEventListener("click", function () {
  sermonReaderPage.style.display = "none";
  sermonsPage.style.display = "block";
  sermonContent.innerHTML = "";
  window.scrollTo(0, 0);
});

logoutBtn.addEventListener("click", async function () {
  await supabaseClient.auth.signOut();
  localStorage.removeItem("token");
  localStorage.removeItem("userFullName");
  localStorage.removeItem("userRole");
  window.location.href = "index.html";
});

// check URL for direct sermon open
(function checkUrlParam() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if (id) {
    loadSermons().then(function () {
      const sermon = allSermons.find((s) => s._id === id);
      if (sermon) openSermon(sermon);
    });
  } else {
    loadSermons();
  }
})();
