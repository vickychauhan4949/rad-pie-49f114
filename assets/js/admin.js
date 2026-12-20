
document.addEventListener("DOMContentLoaded", () => {

  const buttons = document.querySelectorAll(".nav-btn");
  const sections = document.querySelectorAll(".section");
  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");

  if (!buttons.length || !sections.length) {
    console.warn("Admin dashboard navigation elements not found.");
    return;
  }

  function openSection(sectionId) {

    const target = document.getElementById(sectionId);

    if (!target || !target.classList.contains("section")) {
      return;
    }

    sections.forEach(section => {
      section.classList.remove("active");
    });

    buttons.forEach(button => {
      button.classList.remove("active");
      button.setAttribute("aria-pressed", "false");
    });

    target.classList.add("active");

    const activeButton = document.querySelector(
      `.nav-btn[data-section="${sectionId}"]`
    );

    if (activeButton) {
      activeButton.classList.add("active");
      activeButton.setAttribute("aria-pressed", "true");
    }

    if (sidebar) {
      sidebar.classList.remove("open");
    }

    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "false");
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  buttons.forEach(button => {

    button.setAttribute(
      "aria-pressed",
      button.classList.contains("active") ? "true" : "false"
    );

    button.addEventListener("click", () => {
      openSection(button.dataset.section);
    });

  });

  if (menuToggle && sidebar) {

    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.addEventListener("click", () => {

      const isOpen = sidebar.classList.toggle("open");

      menuToggle.setAttribute(
        "aria-expanded",
        isOpen ? "true" : "false"
      );

    });

  }

  console.log("GlobalAI Tech Admin Dashboard Preview Loaded");

});
