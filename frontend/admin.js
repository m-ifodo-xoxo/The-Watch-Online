/* VARIABLES FROM LOCALSTORAGE */

const token = localStorage.getItem("token");
const userRole = localStorage.getItem("userRole");

/* AUTH CHECK */

if (!token || userRole !== "admin") {
  window.location.href = "index.html";
}

/* DOM SELECTION */

const adminName = document.querySelector("#admin-name");
const memberCount = document.querySelector("#member-count");
const membersContainer = document.querySelector("#members-container");
const logoutBtn = document.querySelector("#logout");
const tabButtons = document.querySelectorAll(".tab-btn");
const textFields = document.querySelector("#text-fields");
const audioFields = document.querySelector("#audio-fields");
const videoFields = document.querySelector("#video-fields");
const pdfFields = document.querySelector("#pdf-fields");
const uploadSermonBtn = document.querySelector("#upload-sermon-btn");
const sermonError = document.querySelector("#sermon-error");
const sermonSuccess = document.querySelector("#sermon-success");
const testimoniesAdminContainer = document.querySelector(
  "#testimonies-admin-container",
);
const testimonyModal = document.querySelector("#testimony-modal");
const modalClose = document.querySelector("#modal-close");
const modalTitle = document.querySelector("#modal-title");
const modalCategory = document.querySelector("#modal-category");
const modalName = document.querySelector("#modal-name");
const modalStatus = document.querySelector("#modal-status");
const modalContent = document.querySelector("#modal-content");
const modalApprove = document.querySelector("#modal-approve");
const modalDelete = document.querySelector("#modal-delete");
const adminPrayerForm = document.querySelector("#prayer-admin-form");
const adminPrayerList = document.querySelector("#admin-prayers-container");
const adminPrayerMessage = document.querySelector("#admin-prayer-message");

function setButtonLoading(button, loading, label) {
  if (!button) return;
  if (loading) {
    button.dataset.originalLabel = button.textContent.trim();
    button.classList.add("is-loading");
    button.disabled = true;
    if (label) button.firstChild.textContent = label;
  } else {
    button.classList.remove("is-loading");
    button.disabled = false;
    if (button.dataset.originalLabel)
      button.firstChild.textContent = button.dataset.originalLabel;
  }
}

function displayAdminPrayers(prayers) {
  if (!prayers.length) {
    adminPrayerList.innerHTML =
      '<p class="state-message">No prayer points yet.</p>';
    return;
  }
  adminPrayerList.innerHTML = prayers
    .map(function (prayer) {
      return (
        '<div class="admin-prayer-row"><span>' +
        prayer.content +
        '</span><button class="btn-delete" data-delete-prayer="' +
        prayer.id +
        '">Delete</button></div>'
      );
    })
    .join("");
  adminPrayerList
    .querySelectorAll("[data-delete-prayer]")
    .forEach(function (button) {
      button.addEventListener("click", async function () {
        setButtonLoading(button, true, "Deleting...");
        try {
          const result = await supabaseClient
            .from("prayers")
            .delete()
            .eq("id", button.dataset.deletePrayer);
          if (!result.error) loadAdminPrayers();
        } finally {
          setButtonLoading(button, false);
        }
      });
    });
}

async function loadAdminPrayers() {
  const result = await supabaseClient
    .from("prayers")
    .select("*")
    .order("created_at", { ascending: false });
  if (!result.error) displayAdminPrayers(result.data || []);
}

adminPrayerForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  adminPrayerMessage.textContent = "";
  const content = document.querySelector("#admin-prayer-content").value.trim();
  const name =
    document.querySelector("#admin-prayer-name").value.trim() || "Anonymous";
  if (!content) {
    adminPrayerMessage.textContent = "Write a prayer point first.";
    return;
  }
  const user = (await supabaseClient.auth.getUser()).data.user;
  const button = adminPrayerForm.querySelector("button[type=submit]");
  setButtonLoading(button, true, "Adding...");
  try {
    const result = await supabaseClient.from("prayers").insert({
      content: content,
      submitted_name: name,
      submitted_by: user.id,
    });
    if (result.error) {
      adminPrayerMessage.textContent = result.error.message;
      return;
    }
    adminPrayerForm.reset();
    adminPrayerMessage.textContent = "Prayer point added.";
    loadAdminPrayers();
  } finally {
    setButtonLoading(button, false);
  }
});

/* UPLOAD ZONE CLICK TRIGGERS */

document
  .querySelector("#cover-upload-zone")
  .addEventListener("click", function () {
    document.querySelector("#sermon-cover").click();
  });

document
  .querySelector("#audio-upload-zone")
  .addEventListener("click", function () {
    document.querySelector("#sermon-audio").click();
  });

document
  .querySelector("#video-upload-zone")
  .addEventListener("click", function () {
    document.querySelector("#sermon-video-file").click();
  });

document
  .querySelector("#pdf-upload-zone")
  .addEventListener("click", function () {
    document.querySelector("#sermon-pdf").click();
  });

/* FILE NAME DISPLAY */

document.querySelector("#sermon-cover").addEventListener("change", function () {
  document.querySelector("#cover-filename").textContent = this.files[0]
    ? this.files[0].name
    : "";
  document.querySelector("#cover-upload-zone").style.borderColor =
    "var(--primary-blue)";
});

document.querySelector("#sermon-audio").addEventListener("change", function () {
  document.querySelector("#audio-filename").textContent = this.files[0]
    ? this.files[0].name
    : "";
  document.querySelector("#audio-upload-zone").style.borderColor =
    "var(--primary-blue)";
});

document
  .querySelector("#sermon-video-file")
  .addEventListener("change", function () {
    document.querySelector("#video-filename").textContent = this.files[0]
      ? this.files[0].name
      : "";
    document.querySelector("#video-upload-zone").style.borderColor =
      "var(--primary-blue)";
  });

document.querySelector("#sermon-pdf").addEventListener("change", function () {
  document.querySelector("#pdf-filename").textContent = this.files[0]
    ? this.files[0].name
    : "";
  document.querySelector("#pdf-upload-zone").style.borderColor =
    "var(--primary-blue)";
});

/* DISPLAY ADMIN NAME */

const fullName = localStorage.getItem("userFullName");
if (fullName) {
  adminName.textContent = "Logged in as " + fullName;
}

/* CURRENT SERMON TYPE TRACKER */

let currentSermonType = "text";
let currentTestimonyId = "";

/* FILE NAME DISPLAY */

document.querySelector("#sermon-cover").addEventListener("change", function () {
  document.querySelector("#cover-filename").textContent = this.files[0]
    ? this.files[0].name
    : "";
});

document.querySelector("#sermon-audio").addEventListener("change", function () {
  document.querySelector("#audio-filename").textContent = this.files[0]
    ? this.files[0].name
    : "";
});

document
  .querySelector("#sermon-video-file")
  .addEventListener("change", function () {
    document.querySelector("#video-filename").textContent = this.files[0]
      ? this.files[0].name
      : "";
  });

document.querySelector("#sermon-pdf").addEventListener("change", function () {
  document.querySelector("#pdf-filename").textContent = this.files[0]
    ? this.files[0].name
    : "";
});

/* MEMBERS */

async function loadMembers() {
  try {
    const { data, error } = await supabaseClient
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) {
      memberCount.textContent = data.length + " members registered";
      displayMembers(data.map(toClientProfile));
    } else {
      membersContainer.innerHTML = `<p class="state-message">Could not load members</p>`;
    }
  } catch (error) {
    console.log("Load members error:", error);
    membersContainer.innerHTML = `<p class="state-message">Could not connect to server</p>`;
  }
}

function toClientProfile(profile) {
  return {
    ...profile,
    _id: profile.id,
    fullName: profile.full_name,
    isStudent: profile.is_student,
    maritalStatus: profile.marital_status,
    bornAgain: profile.born_again,
    holySpirit: profile.holy_spirit,
    isBDCMember: profile.is_bdc_member,
    wantsMembership: profile.wants_membership,
  };
}

function displayMembers(users) {
  if (users.length === 0) {
    membersContainer.innerHTML = `<p class="state-message">No members registered yet</p>`;
    return;
  }

  let tableHTML = `
    <table class="members-table">
      <thead>
        <tr>
          <th>Full Name</th>
          <th>Email</th>
          <th>Phone</th>
          <th>Branch</th>
          <th>Cell</th>
          <th>Role</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
  `;

  users.forEach(function (user) {
    tableHTML += `
      <tr>
        <td>${user.fullName}</td>
        <td>${user.email}</td>
        <td>${user.phone}</td>
        <td>${user.branch || "Not set"}</td>
        <td>${user.cell || "Not set"}</td>
        <td>${user.role}</td>
        <td>${user.status}</td>
        <td>
          <button class="btn-view" data-id="${user._id}">View</button>
          ${
            user.status !== "approved"
              ? `<button class="btn-view" data-approve-member="${user._id}">Approve</button>`
              : `<button class="btn-view" data-reject-member="${user._id}">Reject</button>`
          }
          <button class="btn-delete" data-id="${user._id}">Delete</button>
        </td>
      </tr>
    `;
  });

  tableHTML += `</tbody></table>`;
  membersContainer.innerHTML = tableHTML;
  attachButtonEvents();
}

function attachButtonEvents() {
  document
    .querySelectorAll("#members-container .btn-view")
    .forEach(function (button) {
      button.addEventListener("click", function () {
        viewMember(button.dataset.id);
      });
    });

  document
    .querySelectorAll("#members-container .btn-delete")
    .forEach(function (button) {
      button.addEventListener("click", function () {
        deleteMember(button.dataset.id);
      });
    });

  document
    .querySelectorAll(
      "#members-container [data-approve-member], #members-container [data-reject-member]",
    )
    .forEach(function (button) {
      button.addEventListener("click", function () {
        updateMemberStatus(
          button.dataset.approveMember || button.dataset.rejectMember,
          button.hasAttribute("data-approve-member") ? "approved" : "rejected",
          button,
        );
      });
    });
}

async function updateMemberStatus(userId, status, button) {
  try {
    setButtonLoading(button, true, "Saving...");
    const { error } = await supabaseClient
      .from("profiles")
      .update({ status: status })
      .eq("id", userId);
    if (!error) loadMembers();
  } catch (error) {
    console.log("Update member status error:", error);
  } finally {
    setButtonLoading(button, false);
  }
}

async function viewMember(userId) {
  try {
    const { data, error } = await supabaseClient
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (!error) {
      const user = toClientProfile(data);
      alert(`
        Name: ${user.fullName}
        Email: ${user.email}
        Phone: ${user.phone}
        Address: ${user.address}
        Student: ${user.isStudent}
        Marital Status: ${user.maritalStatus}
        Born Again: ${user.bornAgain}
        Holy Spirit: ${user.holySpirit}
        BDC Member: ${user.isBDCMember}
        Branch: ${user.branch || "Not set"}
        Cell: ${user.cell || "Not set"}
        Position: ${user.position || "Not set"}
        Wants Membership: ${user.wantsMembership}
        Role: ${user.role}
      `);
    }
  } catch (error) {
    console.log("View member error:", error);
  }
}

async function deleteMember(userId) {
  const confirmed = confirm(
    "Are you sure you want to delete this member? This cannot be undone.",
  );
  if (!confirmed) return;

  try {
    const { error } = await supabaseClient.functions.invoke("delete-member", {
      body: { userId: userId },
    });

    if (!error) {
      loadMembers();
    } else {
      alert("Could not delete member, please try again");
    }
  } catch (error) {
    console.log("Delete member error:", error);
  }
}

/* SERMON TABS */

tabButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    tabButtons.forEach(function (b) {
      b.classList.remove("active");
    });

    btn.classList.add("active");
    currentSermonType = btn.dataset.type;

    textFields.style.display = "none";
    audioFields.style.display = "none";
    videoFields.style.display = "none";
    pdfFields.style.display = "none";

    if (currentSermonType === "text") {
      textFields.style.display = "block";
    } else if (currentSermonType === "audio") {
      audioFields.style.display = "block";
    } else if (currentSermonType === "video") {
      videoFields.style.display = "block";
    } else if (currentSermonType === "pdf") {
      pdfFields.style.display = "block";
    }
  });
});

/* SERMON UPLOAD */

async function uploadSermonDirect(type, formData) {
  const userResult = await supabaseClient.auth.getUser();
  const user = userResult.data.user;
  if (!user)
    return new Response(
      JSON.stringify({ success: false, message: "Not authenticated" }),
      { status: 401 },
    );

  const mediaField =
    type === "audio"
      ? "audio"
      : type === "video"
        ? "video"
        : type === "pdf"
          ? "pdf"
          : null;
  const mediaBucket =
    type === "audio"
      ? "sermon-audio"
      : type === "video"
        ? "sermon-video"
        : type === "pdf"
          ? "sermon-pdfs"
          : null;
  const paths = {};

  async function uploadFile(file, bucket, field) {
    if (!file || !file.name) return;
    const path =
      user.id +
      "/" +
      Date.now() +
      "-" +
      file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const result = await supabaseClient.storage
      .from(bucket)
      .upload(path, file, { upsert: false });
    if (result.error) throw result.error;
    paths[field] = bucket + "/" + path;
  }

  await uploadFile(
    mediaField ? formData.get(mediaField) : null,
    mediaBucket,
    "file_path",
  );
  await uploadFile(formData.get("cover"), "sermon-covers", "thumbnail");

  const result = await supabaseClient.from("sermons").insert({
    title: formData.get("title"),
    preacher: formData.get("preacher"),
    description: formData.get("description") || "",
    type: type,
    text_content: formData.get("textContent") || "",
    video_url: formData.get("videoUrl") || null,
    uploaded_by: user.id,
    is_published: true,
    is_featured: false,
    ...paths,
  });
  if (result.error) throw result.error;
  return new Response(JSON.stringify({ success: true }), { status: 201 });
}

uploadSermonBtn.addEventListener("click", async function () {
  sermonError.textContent = "";
  sermonSuccess.textContent = "";

  const title = document.querySelector("#sermon-title").value.trim();
  const preacher = document.querySelector("#sermon-preacher").value.trim();
  const description = document
    .querySelector("#sermon-description")
    .value.trim();
  const coverFile = document.querySelector("#sermon-cover").files[0];

  if (!title || !preacher) {
    sermonError.textContent = "Title and preacher are required";
    return;
  }

  setButtonLoading(uploadSermonBtn, true, "Uploading...");
  try {
    let response;

    if (currentSermonType === "text") {
      const textContent = document.querySelector("#sermon-text").value.trim();

      if (!textContent) {
        sermonError.textContent = "Sermon content is required";
        return;
      }

      const formData = new FormData();
      formData.append("title", title);
      formData.append("preacher", preacher);
      formData.append("description", description);
      formData.append("textContent", textContent);
      if (coverFile) formData.append("cover", coverFile);

      response = await uploadSermonDirect("text", formData);
    } else if (currentSermonType === "audio") {
      const audioFile = document.querySelector("#sermon-audio").files[0];
      if (!audioFile) {
        sermonError.textContent = "Please select an audio file";
        return;
      }

      const formData = new FormData();
      formData.append("title", title);
      formData.append("preacher", preacher);
      formData.append("description", description);
      formData.append("audio", audioFile);
      if (coverFile) formData.append("cover", coverFile);

      response = await uploadSermonDirect("audio", formData);
    } else if (currentSermonType === "video") {
      const videoFile = document.querySelector("#sermon-video-file").files[0];
      const videoUrl = document.querySelector("#sermon-video-url").value.trim();

      if (!videoFile && !videoUrl) {
        sermonError.textContent = "Please provide a video file or YouTube link";
        return;
      }

      const formData = new FormData();
      formData.append("title", title);
      formData.append("preacher", preacher);
      formData.append("description", description);
      if (videoFile) formData.append("video", videoFile);
      if (videoUrl) formData.append("videoUrl", videoUrl);
      if (coverFile) formData.append("cover", coverFile);

      response = await uploadSermonDirect("video", formData);
    } else if (currentSermonType === "pdf") {
      const pdfFile = document.querySelector("#sermon-pdf").files[0];
      if (!pdfFile) {
        sermonError.textContent = "Please select a PDF file";
        return;
      }

      const formData = new FormData();
      formData.append("title", title);
      formData.append("preacher", preacher);
      formData.append("description", description);
      formData.append("pdf", pdfFile);
      if (coverFile) formData.append("cover", coverFile);

      response = await uploadSermonDirect("pdf", formData);
    }

    const data = await response.json();

    if (data.success === true) {
      sermonSuccess.textContent = "Sermon uploaded successfully";
      resetSermonForm();
      loadSermons();
    } else {
      sermonError.textContent = data.message;
    }
  } catch (error) {
    sermonError.textContent = "Something went wrong, please try again";
    console.log("Upload sermon error:", error);
  } finally {
    setButtonLoading(uploadSermonBtn, false);
  }
});

function resetSermonForm() {
  document.querySelector("#sermon-title").value = "";
  document.querySelector("#sermon-preacher").value = "";
  document.querySelector("#sermon-description").value = "";
  document.querySelector("#sermon-text").value = "";
  document.querySelector("#sermon-video-url").value = "";
  document.querySelector("#sermon-cover").value = "";
  document.querySelector("#sermon-audio").value = "";
  document.querySelector("#sermon-video-file").value = "";
  document.querySelector("#sermon-pdf").value = "";
  document.querySelector("#cover-filename").textContent = "";
  document.querySelector("#audio-filename").textContent = "";
  document.querySelector("#video-filename").textContent = "";
  document.querySelector("#pdf-filename").textContent = "";
  textFields.style.display = "block";
  audioFields.style.display = "none";
  videoFields.style.display = "none";
  pdfFields.style.display = "none";
  tabButtons.forEach(function (button) {
    button.classList.toggle("active", button.dataset.type === "text");
  });
  currentSermonType = "text";
}

/* SERMONS LIST */

async function loadSermons() {
  try {
    const { data, error } = await supabaseClient
      .from("sermons")
      .select("*")
      .order("created_at", { ascending: false });

    console.log("Sermons data:", data);

    if (!error) {
      displaySermons(await prepareAdminSermons(data || []));
    } else {
      document.querySelector("#sermons-container").innerHTML =
        `<p class="state-message">Could not load sermons</p>`;
    }
  } catch (error) {
    console.log("Load sermons error:", error);
    document.querySelector("#sermons-container").innerHTML =
      `<p class="state-message">Could not load sermons</p>`;
  }
}

async function prepareAdminSermons(sermons) {
  return Promise.all(
    sermons.map(async function (sermon) {
      let thumbnail = sermon.thumbnail;
      if (thumbnail && !thumbnail.startsWith("http")) {
        const parts = thumbnail.split("/");
        thumbnail = supabaseClient.storage
          .from(parts[0])
          .getPublicUrl(parts.slice(1).join("/")).data.publicUrl;
      }
      return {
        ...sermon,
        _id: sermon.id,
        thumbnail: thumbnail,
        isPublished: sermon.is_published,
        isFeatured: sermon.is_featured,
      };
    }),
  );
}

function displaySermons(sermons) {
  const container = document.querySelector("#sermons-container");
  console.log("Container found", container);
  console.log("Sermons to display:", sermons);

  if (sermons.length === 0) {
    container.innerHTML = `<p class="state-message">No sermons uploaded yet</p>`;
    return;
  }

  let html = `
    <table class="members-table">
      <thead>
        <tr>
          <th>Cover</th>
          <th>Title</th>
          <th>Preacher</th>
          <th>Type</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
  `;

  sermons.forEach(function (sermon) {
    const coverHTML = sermon.thumbnail
      ? `<img src="${sermon.thumbnail}" style="width:50px; height:50px; object-fit:cover; border-radius:4px" />`
      : `<div style="width:50px; height:50px; background:var(--secondary-light-gray); border-radius:4px; display:flex; align-items:center; justify-content:center">📖</div>`;

    html += `
      <tr>
        <td>${coverHTML}</td>
        <td>${sermon.title}</td>
        <td>${sermon.preacher}</td>
        <td>${sermon.type}</td>
        <td>${sermon.isPublished ? "Published" : "Hidden"}</td>
        <td>
          <button class="btn-view" data-sermon-id="${sermon._id}">
            ${sermon.isPublished ? "Hide" : "Publish"}
          </button>
          <button class="btn-view" data-feature-sermon="${sermon._id}">
            ${sermon.isFeatured ? "Unfeature" : "Feature"}
          </button>
          <button class="btn-delete" data-delete-sermon="${sermon._id}">
            Delete
          </button>
        </td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  container.innerHTML = html;
  attachSermonButtonEvents();
}

function attachSermonButtonEvents() {
  document.querySelectorAll("[data-sermon-id]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      toggleSermonPublish(btn.dataset.sermonId, btn);
    });
  });

  document.querySelectorAll("[data-delete-sermon]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      deleteSermon(btn.dataset.deleteSermon, btn);
    });
  });

  document.querySelectorAll("[data-feature-sermon]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      toggleFeaturedSermon(btn.dataset.featureSermon, btn);
    });
  });
}

async function toggleFeaturedSermon(sermonId, button) {
  try {
    setButtonLoading(button, true, "Saving...");
    const current = await supabaseClient
      .from("sermons")
      .select("is_featured")
      .eq("id", sermonId)
      .single();
    if (current.error) throw current.error;
    if (!current.data.is_featured) {
      const count = await supabaseClient
        .from("sermons")
        .select("id", { count: "exact", head: true })
        .eq("is_featured", true);
      if (count.count >= 5) {
        alert("Maximum 5 featured sermons allowed. Remove one first.");
        return;
      }
    }
    const { error } = await supabaseClient
      .from("sermons")
      .update({ is_featured: !current.data.is_featured })
      .eq("id", sermonId);
    if (!error) {
      loadSermons();
      loadFeaturedManagement();
    }
  } catch (error) {
    console.log("Toggle featured sermon error:", error);
  } finally {
    setButtonLoading(button, false);
  }
}

async function toggleSermonPublish(sermonId, button) {
  try {
    setButtonLoading(button, true, "Saving...");
    const current = await supabaseClient
      .from("sermons")
      .select("is_published")
      .eq("id", sermonId)
      .single();
    if (current.error) throw current.error;
    const { error } = await supabaseClient
      .from("sermons")
      .update({ is_published: !current.data.is_published })
      .eq("id", sermonId);
    if (!error) loadSermons();
  } catch (error) {
    console.log("Toggle publish error:", error);
  } finally {
    setButtonLoading(button, false);
  }
}

async function deleteSermon(sermonId, button) {
  const confirmed = confirm("Are you sure you want to delete this sermon?");
  if (!confirmed) return;

  try {
    setButtonLoading(button, true, "Deleting...");
    const { error } = await supabaseClient
      .from("sermons")
      .delete()
      .eq("id", sermonId);
    if (!error) loadSermons();
  } catch (error) {
    console.log("Delete sermon error:", error);
  } finally {
    setButtonLoading(button, false);
  }
}

/* TESTIMONIES */

async function loadPendingTestimonies() {
  try {
    const { data, error } = await supabaseClient
      .from("testimonies")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) {
      displayAdminTestimonies(
        data.map(function (testimony) {
          return {
            ...testimony,
            _id: testimony.id,
            submittedName: testimony.submitted_name,
          };
        }),
      );
    } else {
      testimoniesAdminContainer.innerHTML = `<p class="state-message">Could not load testimonies</p>`;
    }
  } catch (error) {
    console.log("Load testimonies error:", error);
    testimoniesAdminContainer.innerHTML = `<p class="state-message">Could not load testimonies</p>`;
  }
}

function displayAdminTestimonies(testimonies) {
  if (testimonies.length === 0) {
    testimoniesAdminContainer.innerHTML = `<p class="state-message">No testimonies submitted yet</p>`;
    return;
  }

  let html = `
    <table class="members-table">
      <thead>
        <tr>
          <th>Title</th>
          <th>Category</th>
          <th>Submitted By</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
  `;

  testimonies.forEach(function (testimony) {
    html += `
      <tr>
        <td>${testimony.title}</td>
        <td>${testimony.category}</td>
        <td>${testimony.submittedName}</td>
        <td>${testimony.status}</td>
        <td>
          <button class="btn-view" data-read-testimony='${JSON.stringify(testimony)}'>
            Read
          </button>
          ${
            testimony.status === "pending"
              ? `
            <button class="btn-view" data-approve-testimony="${testimony._id}">
              Approve
            </button>
          `
              : ""
          }
          <button class="btn-delete" data-delete-testimony="${testimony._id}">
            Delete
          </button>
        </td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  testimoniesAdminContainer.innerHTML = html;
  attachTestimonyEvents();
}

function attachTestimonyEvents() {
  document.querySelectorAll("[data-read-testimony]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const testimony = JSON.parse(btn.dataset.readTestimony);
      openTestimonyModal(testimony);
    });
  });

  document.querySelectorAll("[data-approve-testimony]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      approveTestimony(btn.dataset.approveTestimony, btn);
    });
  });

  document.querySelectorAll("[data-delete-testimony]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      deleteTestimony(btn.dataset.deleteTestimony, btn);
    });
  });
}

function openTestimonyModal(testimony) {
  currentTestimonyId = testimony._id;
  modalTitle.textContent = testimony.title;
  modalCategory.textContent = testimony.category;
  modalName.textContent = "Submitted by: " + testimony.submittedName;
  modalStatus.textContent = "Status: " + testimony.status;
  modalContent.textContent = testimony.content;

  if (testimony.status === "approved") {
    modalApprove.style.display = "none";
  } else {
    modalApprove.style.display = "inline-block";
  }

  testimonyModal.style.display = "flex";
}

function closeTestimonyModal() {
  testimonyModal.style.display = "none";
  currentTestimonyId = "";
}

async function approveTestimony(id, button) {
  try {
    setButtonLoading(button, true, "Saving...");
    const { error } = await supabaseClient
      .from("testimonies")
      .update({ status: "approved" })
      .eq("id", id);

    if (!error) {
      closeTestimonyModal();
      loadPendingTestimonies();
    }
  } catch (error) {
    console.log("Approve testimony error:", error);
  } finally {
    setButtonLoading(button, false);
  }
}

async function deleteTestimony(id, button) {
  const confirmed = confirm("Are you sure you want to delete this testimony?");
  if (!confirmed) return;

  try {
    setButtonLoading(button, true, "Deleting...");
    const { error } = await supabaseClient
      .from("testimonies")
      .delete()
      .eq("id", id);

    if (!error) {
      closeTestimonyModal();
      loadPendingTestimonies();
    }
  } catch (error) {
    console.log("Delete testimony error:", error);
  } finally {
    setButtonLoading(button, false);
  }
}

/* EVENT LISTENERS */

modalClose.addEventListener("click", closeTestimonyModal);

testimonyModal.addEventListener("click", function (event) {
  if (event.target === testimonyModal) {
    closeTestimonyModal();
  }
});

modalApprove.addEventListener("click", function () {
  approveTestimony(currentTestimonyId, modalApprove);
});

modalDelete.addEventListener("click", function () {
  deleteTestimony(currentTestimonyId, modalDelete);
});

logoutBtn.addEventListener("click", async function () {
  await supabaseClient.auth.signOut();
  localStorage.removeItem("token");
  localStorage.removeItem("userFullName");
  localStorage.removeItem("userRole");
  window.location.href = "index.html";
});

/* SUGGESTIONS */

let currentFaqId = "";

async function loadSuggestions() {
  try {
    const { data, error } = await supabaseClient
      .from("suggestions")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) {
      displaySuggestions(
        data.map(function (suggestion) {
          return {
            ...suggestion,
            _id: suggestion.id,
            submittedName: suggestion.submitted_name,
          };
        }),
      );
    } else {
      document.querySelector("#suggestions-admin-container").innerHTML =
        `<p class="state-message">Could not load suggestions</p>`;
    }
  } catch (error) {
    console.log("Load suggestions error:", error);
    document.querySelector("#suggestions-admin-container").innerHTML =
      `<p class="state-message">Could not load suggestions</p>`;
  }
}

function displaySuggestions(suggestions) {
  const container = document.querySelector("#suggestions-admin-container");

  if (suggestions.length === 0) {
    container.innerHTML = `<p class="state-message">No suggestions yet</p>`;
    return;
  }

  let html = `
    <table class="members-table">
      <thead>
        <tr>
          <th>Suggestion</th>
          <th>Submitted By</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
  `;

  suggestions.forEach(function (suggestion) {
    html += `
      <tr>
        <td style="max-width:300px; white-space:normal">${suggestion.content}</td>
        <td>${suggestion.submittedName}</td>
        <td>${suggestion.status}</td>
        <td>
          ${
            suggestion.status === "unread"
              ? `
            <button class="btn-view" data-mark-read="${suggestion._id}">
              Mark Read
            </button>
          `
              : ""
          }
          <button class="btn-delete" data-delete-suggestion="${suggestion._id}">
            Delete
          </button>
        </td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  container.innerHTML = html;
  attachSuggestionEvents();
}

function attachSuggestionEvents() {
  document.querySelectorAll("[data-mark-read]").forEach(function (btn) {
    btn.addEventListener("click", async function () {
      const id = btn.dataset.markRead;

      setButtonLoading(btn, true, "Marking as read...");
      try {
        const { error } = await supabaseClient
          .from("suggestions")
          .update({ status: "read" })
          .eq("id", id);
        if (!error) loadSuggestions();
      } catch (error) {
        console.log("Mark read error:", error);
      } finally {
        setButtonLoading(btn, false);
      }
    });
  });

  document.querySelectorAll("[data-delete-suggestion]").forEach(function (btn) {
    btn.addEventListener("click", async function () {
      const id = btn.dataset.deleteSuggestion;
      const confirmed = confirm("Delete this suggestion?");
      if (!confirmed) return;

      setButtonLoading(btn, true, "Deleting...");
      try {
        const { error } = await supabaseClient
          .from("suggestions")
          .delete()
          .eq("id", id);
        if (!error) loadSuggestions();
      } catch (error) {
        console.log("Delete suggestion error:", error);
      } finally {
        setButtonLoading(btn, false);
      }
    });
  });
}

/* FAQ MANAGEMENT */

async function loadAdminFAQs() {
  try {
    const { data, error } = await supabaseClient
      .from("faqs")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) {
      displayAdminFAQs(
        data.map(function (faq) {
          return {
            ...faq,
            _id: faq.id,
            answeredByAdmin: faq.answered_by_admin,
            isPublished: faq.is_published,
          };
        }),
      );
    } else {
      document.querySelector("#faq-admin-container").innerHTML =
        `<p class="state-message">Could not load questions</p>`;
    }
  } catch (error) {
    console.log("Load FAQs error:", error);
    document.querySelector("#faq-admin-container").innerHTML =
      `<p class="state-message">Could not load questions</p>`;
  }
}

function displayAdminFAQs(faqs) {
  const container = document.querySelector("#faq-admin-container");

  if (faqs.length === 0) {
    container.innerHTML = `<p class="state-message">No questions submitted yet</p>`;
    return;
  }

  let html = `
    <table class="members-table">
      <thead>
        <tr>
          <th>Question</th>
          <th>Status</th>
          <th>Published</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
  `;

  faqs.forEach(function (faq) {
    html += `
      <tr>
        <td style="max-width:300px; white-space:normal">${faq.question}</td>
        <td>${faq.answeredByAdmin ? "Answered" : "Unanswered"}</td>
        <td>${faq.isPublished ? "Yes" : "No"}</td>
        <td>
          <button class="btn-view" data-faq='${JSON.stringify(faq)}'>
            ${faq.answeredByAdmin ? "Edit Answer" : "Answer"}
          </button>
          <button class="btn-delete" data-delete-faq="${faq._id}">
            Delete
          </button>
        </td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  container.innerHTML = html;
  attachFAQAdminEvents();
}

function attachFAQAdminEvents() {
  document.querySelectorAll("[data-faq]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const faq = JSON.parse(btn.dataset.faq);
      openFAQModal(faq);
    });
  });

  document.querySelectorAll("[data-delete-faq]").forEach(function (btn) {
    btn.addEventListener("click", async function () {
      const id = btn.dataset.deleteFaq;
      const confirmed = confirm("Delete this question?");
      if (!confirmed) return;

      try {
        const { error } = await supabaseClient
          .from("faqs")
          .delete()
          .eq("id", id);
        if (!error) loadAdminFAQs();
      } catch (error) {
        console.log("Delete FAQ error:", error);
      }
    });
  });
}

function openFAQModal(faq) {
  currentFaqId = faq._id;
  document.querySelector("#faq-modal-question").textContent = faq.question;
  document.querySelector("#faq-modal-status").textContent = faq.answeredByAdmin
    ? "Status: Answered and Published"
    : "Status: Awaiting Answer";
  document.querySelector("#faq-modal-answer").value = faq.answer || "";
  document.querySelector("#faq-modal").style.display = "flex";
}

function closeFAQModal() {
  document.querySelector("#faq-modal").style.display = "none";
  currentFaqId = "";
}

document
  .querySelector("#faq-modal-close")
  .addEventListener("click", closeFAQModal);

document
  .querySelector("#faq-modal")
  .addEventListener("click", function (event) {
    if (event.target === document.querySelector("#faq-modal")) {
      closeFAQModal();
    }
  });

document
  .querySelector("#faq-modal-submit")
  .addEventListener("click", async function () {
    const answer = document.querySelector("#faq-modal-answer").value.trim();

    if (!answer) {
      alert("Please write an answer before saving");
      return;
    }

    try {
      setButtonLoading(
        document.querySelector("#faq-modal-submit"),
        true,
        "Saving...",
      );
      const { error } = await supabaseClient
        .from("faqs")
        .update({ answer: answer, answered_by_admin: true, is_published: true })
        .eq("id", currentFaqId);

      if (!error) {
        closeFAQModal();
        loadAdminFAQs();
      }
    } catch (error) {
      console.log("Save answer error:", error);
    } finally {
      setButtonLoading(document.querySelector("#faq-modal-submit"), false);
    }
  });

document
  .querySelector("#faq-modal-delete")
  .addEventListener("click", async function () {
    const confirmed = confirm("Delete this question?");
    if (!confirmed) return;

    try {
      setButtonLoading(
        document.querySelector("#faq-modal-delete"),
        true,
        "Deleting...",
      );
      const { error } = await supabaseClient
        .from("faqs")
        .delete()
        .eq("id", currentFaqId);

      if (!error) {
        closeFAQModal();
        loadAdminFAQs();
      }
    } catch (error) {
      console.log("Delete FAQ error:", error);
    } finally {
      setButtonLoading(document.querySelector("#faq-modal-delete"), false);
    }
  });

/* FEATURED SERMONS */

async function loadFeaturedManagement() {
  try {
    const { data, error } = await supabaseClient
      .from("sermons")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) {
      displayFeaturedManagement(await prepareAdminSermons(data || []));
    }
  } catch (error) {
    console.log("Load featured error:", error);
    document.querySelector("#featured-container").innerHTML =
      `<p class="state-message">Could not load featured sermons</p>`;
  }
}

function displayFeaturedManagement(sermons) {
  const container = document.querySelector("#featured-container");

  if (sermons.length === 0) {
    container.innerHTML = `<p class="state-message">No sermons uploaded yet</p>`;
    return;
  }

  let html = `
    <table class="members-table">
      <thead>
        <tr>
          <th>Cover</th>
          <th>Title</th>
          <th>Preacher</th>
          <th>Featured</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
  `;

  sermons.forEach(function (sermon) {
    const coverHTML = sermon.thumbnail
      ? `<img src="${sermon.thumbnail}"
             style="width:50px; height:50px; object-fit:cover; border-radius:4px" />`
      : `<div style="width:50px; height:50px; background:var(--secondary-light-gray);
                     border-radius:4px; display:flex; align-items:center;
                     justify-content:center">📖</div>`;

    html += `
      <tr>
        <td>${coverHTML}</td>
        <td>${sermon.title}</td>
        <td>${sermon.preacher}</td>
        <td>${sermon.isFeatured ? " Featured" : "Not featured"}</td>
        <td>
          <button class="btn-view" data-feature-id="${sermon._id}">
            ${sermon.isFeatured ? "Unfeature" : "Feature"}
          </button>
        </td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  container.innerHTML = html;
  attachFeaturedEvents();
}

function attachFeaturedEvents() {
  document.querySelectorAll("[data-feature-id]").forEach(function (btn) {
    btn.addEventListener("click", async function () {
      const id = btn.dataset.featureId;

      try {
        const current = await supabaseClient
          .from("sermons")
          .select("is_featured")
          .eq("id", id)
          .single();
        if (current.error) throw current.error;
        const { error } = await supabaseClient
          .from("sermons")
          .update({ is_featured: !current.data.is_featured })
          .eq("id", id);

        if (!error) {
          loadFeaturedManagement();
        }
      } catch (error) {
        console.log("Feature sermon error:", error);
      }
    });
  });
}

/* INITIALISATION */

loadFeaturedManagement();
loadMembers();
loadSermons();
loadPendingTestimonies();
loadSuggestions();
loadAdminFAQs();
loadAdminPrayers();
