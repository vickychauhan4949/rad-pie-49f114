
const PROFILE_KEY = "globalai_profile_preview";

document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("profileForm");
  const message = document.getElementById("message");

  const fields = [
    "fullName",
    "email",
    "country",
    "profession",
    "photo",
    "about"
  ];

  function loadProfile() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(PROFILE_KEY)
      );

      if (!saved) return;

      fields.forEach(id => {
        const element = document.getElementById(id);

        if (element && typeof saved[id] === "string") {
          element.value = saved[id];
        }
      });

      updatePreview();

    } catch {
      console.error("Profile preview could not be loaded.");
    }
  }

  function updatePreview() {
    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const photo = document.getElementById("photo").value.trim();

    document.getElementById("displayName").textContent =
      name || "Your Name";

    document.getElementById("displayEmail").textContent =
      email || "Your email address";

    const avatar = document.getElementById("avatar");

    avatar.replaceChildren();

    if (photo) {
      try {
        const url = new URL(photo);

        if (url.protocol === "https:") {
          const img = document.createElement("img");
          img.src = url.href;
          img.alt = "Profile photo";
          img.onerror = () => {
            avatar.textContent = "👤";
          };
          avatar.appendChild(img);
          return;
        }
      } catch {}
    }

    avatar.textContent = "👤";
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    const profile = {};

    fields.forEach(id => {
      profile[id] = document.getElementById(id).value.trim();
    });

    try {
      localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify(profile)
      );

      updatePreview();

      message.textContent = "Profile saved in this browser successfully!";

    } catch {
      message.textContent = "Unable to save profile. Please try again.";
    }
  });

  document.getElementById("resetBtn")
    .addEventListener("click", () => {

      form.reset();

      updatePreview();

      message.textContent = "Form cleared. Previously saved data is unchanged.";
    });

  document.getElementById("fullName")
    .addEventListener("input", updatePreview);

  document.getElementById("photo")
    .addEventListener("input", updatePreview);

  loadProfile();

});
