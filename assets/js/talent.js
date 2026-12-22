
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("talentForm");
  if (!form) return;

  const $ = (id) => document.getElementById(id);

  const message = $("formMessage");

  function addText(parent, text) {
    const node = document.createElement("div");
    node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  function validOptionalUrl(value) {
    if (!value) return true;

    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }

  function renderProfile(data) {
    const preview = $("profilePreview");
    preview.replaceChildren();

    const name = document.createElement("h3");
    name.textContent = data.name;
    preview.appendChild(name);

    addText(preview, data.headline || "AI Community Member");
    addText(preview, data.country || "Country not provided");
    addText(preview, data.about || "Professional introduction not added.");

    $("experienceValue").textContent = data.experience || "—";
    $("passportStatus").textContent = "Preview";

    const skillBox = $("skillPreview");
    skillBox.replaceChildren();

    data.skills.forEach((skill) => {
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = skill;
      skillBox.appendChild(tag);
    });

    if (!data.skills.length) {
      addText(skillBox, "No skills added yet.");
    }

    $("skillCount").textContent = data.skills.length;

    const portfolio = $("portfolioPreview");
    portfolio.replaceChildren();

    if (data.portfolio) {
      const link = document.createElement("a");
      link.href = data.portfolio;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Open Portfolio ↗";
      portfolio.appendChild(link);
    } else {
      addText(portfolio, "Portfolio information not added yet.");
    }

    if (data.linkedin) {
      const link = document.createElement("a");
      link.href = data.linkedin;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Open LinkedIn Profile ↗";
      link.style.display = "block";
      link.style.marginTop = "10px";
      portfolio.appendChild(link);
    }

    $("trustScore").textContent = "Not Available";

    message.textContent =
      "Your Talent Passport preview has been updated on this page. Cloud saving is not connected yet.";
    message.style.color = "#43d6a0";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = {
      name: $("fullName").value.trim(),
      headline: $("headline").value.trim(),
      country: $("country").value.trim(),
      experience: $("experience").value,
      skills: $("skills").value
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean)
        .slice(0, 30),
      about: $("about").value.trim(),
      portfolio: $("portfolio").value.trim(),
      linkedin: $("linkedin").value.trim()
    };

    if (!data.name) {
      message.textContent = "Please enter your full name.";
      message.style.color = "#ff8290";
      return;
    }

    if (
      !validOptionalUrl(data.portfolio) ||
      !validOptionalUrl(data.linkedin)
    ) {
      message.textContent =
        "Please enter valid HTTP or HTTPS portfolio and LinkedIn URLs.";
      message.style.color = "#ff8290";
      return;
    }

    renderProfile(data);
  });

  form.addEventListener("reset", () => {
    setTimeout(() => {
      $("profilePreview").textContent =
        "Complete your profile to create your Talent Passport preview.";

      $("skillPreview").textContent = "No skills added yet.";
      $("portfolioPreview").textContent =
        "Portfolio information not added yet.";

      $("skillCount").textContent = "0";
      $("experienceValue").textContent = "—";
      $("passportStatus").textContent = "Pending";
      $("trustScore").textContent = "Not Available";

      message.textContent = "Form cleared.";
      message.style.color = "#9aacc8";
    }, 0);
  });

});
