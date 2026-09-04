const token = localStorage.getItem("token");
const userFullName = localStorage.getItem("userFullName");
const userRole = localStorage.getItem("userRole");

if (!token) {
  window.location.href = "index.html";
}

const sidebar = document.querySelector("#sidebar");
const sidebarOverlay = document.querySelector("#sidebar-overlay");
const profileForm = document.querySelector("#profile-form");
const statusMessage = document.querySelector("#profile-status");
const profileImage = document.querySelector("#profile-image");
const imageInput = document.querySelector("#image-input");
const adminDashboardLink = document.querySelector("#admin-dashboard-link");
const profileFields = [
  "fullName",
  "email",
  "phone",
  "address",
  "branch",
  "cell",
  "position",
];

if (userRole === "admin") adminDashboardLink.style.display = "block";

if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light");
}

document.querySelector("#theme-toggle").addEventListener("click", function () {
  document.body.classList.toggle("light");
  localStorage.setItem(
    "theme",
    document.body.classList.contains("light") ? "light" : "dark",
  );
});

document.querySelector("#hamburger").addEventListener("click", function () {
  sidebar.classList.toggle("open");
  sidebarOverlay.classList.toggle("open");
});

sidebarOverlay.addEventListener("click", function () {
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("open");
});

document.querySelector("#logout").addEventListener("click", async function () {
  await supabaseClient.auth.signOut();
  localStorage.removeItem("token");
  localStorage.removeItem("userFullName");
  localStorage.removeItem("userRole");
  window.location.href = "index.html";
});

function displayValue(value) {
  return value || "Not set";
}

function fillProfile(user) {
  document.querySelector("#greeting").innerHTML =
    "Your profile, <strong>" +
    (user.fullName || userFullName || "member").split(" ")[0] +
    "</strong>";
  document.querySelector("#user-role").textContent =
    user.role || userRole || "member";
  document.querySelector("#profile-name").textContent = displayValue(
    user.fullName,
  );
  document.querySelector("#profile-email").textContent = displayValue(
    user.email,
  );
  document.querySelector("#profile-role").textContent = displayValue(user.role);
  document.querySelector("#profile-joined").textContent = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString()
    : "Not set";
  document.querySelector("#profile-membership").textContent = displayValue(
    user.status,
  );

  profileFields.forEach(function (field) {
    document.querySelector(
      "#" +
        field.replace(/[A-Z]/g, function (letter) {
          return "-" + letter.toLowerCase();
        }),
    ).value = user[field] || "";
  });

  const questions = {
    "is-student": user.isStudent,
    "marital-status": user.maritalStatus,
    "born-again": user.bornAgain,
    "holy-spirit": user.holySpirit,
    "wants-membership": user.wantsMembership,
  };
  Object.keys(questions).forEach(function (id) {
    document.querySelector("#" + id).textContent = displayValue(questions[id]);
  });

  const savedImage = localStorage.getItem("profileImage");
  if (user.avatarPath) {
    supabaseClient.storage
      .from("profile-images")
      .createSignedUrl(user.avatarPath, 3600)
      .then(function (result) {
        if (result.data && result.data.signedUrl) {
          profileImage.innerHTML =
            '<img src="' + result.data.signedUrl + '" alt="Profile" />';
        }
      });
  } else if (savedImage) {
    profileImage.innerHTML = '<img src="' + savedImage + '" alt="Profile" />';
  } else {
    profileImage.textContent = (user.fullName || "?").charAt(0).toUpperCase();
  }
}

async function loadProfile() {
  try {
    const { data, error } = await supabaseClient
      .from("profiles")
      .select("*")
      .eq("id", (await supabaseClient.auth.getUser()).data.user.id)
      .single();
    if (error) throw error;
    fillProfile({
      ...data,
      fullName: data.full_name,
      isStudent: data.is_student,
      maritalStatus: data.marital_status,
      bornAgain: data.born_again,
      holySpirit: data.holy_spirit,
      isBDCMember: data.is_bdc_member,
      wantsMembership: data.wants_membership,
      avatarPath: data.avatar_path,
      createdAt: data.created_at,
    });
  } catch (error) {
    statusMessage.textContent = "Could not load your profile.";
    document.querySelector("#profile-name").textContent =
      userFullName || "Member";
  }
}

imageInput.addEventListener("change", function () {
  const file = imageInput.files[0];
  if (!file) return;
  currentUserId().then(async function (user) {
    if (!user) return;
    const path =
      user.id +
      "/avatar-" +
      Date.now() +
      "-" +
      file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const upload = await supabaseClient.storage
      .from("profile-images")
      .upload(path, file, { upsert: false });
    if (upload.error) {
      statusMessage.textContent = upload.error.message;
      return;
    }
    const update = await supabaseClient
      .from("profiles")
      .update({ avatar_path: path })
      .eq("id", user.id);
    if (update.error) {
      statusMessage.textContent = update.error.message;
      return;
    }
    const image = await supabaseClient.storage
      .from("profile-images")
      .createSignedUrl(path, 3600);
    if (image.data && image.data.signedUrl) {
      profileImage.innerHTML =
        '<img src="' + image.data.signedUrl + '" alt="Profile" />';
    }
    statusMessage.textContent = "Photo updated.";
  });
});

async function currentUserId() {
  const result = await supabaseClient.auth.getUser();
  return result.data.user;
}

profileForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  statusMessage.textContent = "Saving...";
  const updates = {};
  profileFields.forEach(function (field) {
    updates[field] = profileForm.elements[field].value.trim();
  });

  try {
    const user = (await supabaseClient.auth.getUser()).data.user;
    if (updates.email !== user.email) {
      const authUpdate = await supabaseClient.auth.updateUser({
        email: updates.email,
      });
      if (authUpdate.error) throw authUpdate.error;
    }
    const { data, error } = await supabaseClient
      .from("profiles")
      .update({
        full_name: updates.fullName,
        email: updates.email,
        phone: updates.phone,
        address: updates.address,
        branch: updates.branch,
        cell: updates.cell,
        position: updates.position,
      })
      .eq("id", user.id)
      .select()
      .single();
    if (error) throw error;
    localStorage.setItem("userFullName", data.full_name);
    fillProfile({
      ...data,
      fullName: data.full_name,
      isStudent: data.is_student,
      maritalStatus: data.marital_status,
      bornAgain: data.born_again,
      holySpirit: data.holy_spirit,
      isBDCMember: data.is_bdc_member,
      wantsMembership: data.wants_membership,
      avatarPath: data.avatar_path,
      createdAt: data.created_at,
    });
    statusMessage.textContent = "Profile saved.";
  } catch (error) {
    statusMessage.textContent = error.message || "Could not save your profile.";
  }
});

loadProfile();
