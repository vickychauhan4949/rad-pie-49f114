
document.addEventListener("DOMContentLoaded", () => {

  const buttons = document.querySelectorAll(".nav-btn");
  const sections = document.querySelectorAll(".section");
  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");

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
    });

    target.classList.add("active");

    const activeButton = document.querySelector(
      `.nav-btn[data-section="${sectionId}"]`
    );

    if (activeButton) {
      activeButton.classList.add("active");
    }

    sidebar.classList.remove("open");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      openSection(button.dataset.section);
    });
  });

  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  console.log("GlobalAI Tech Admin Dashboard Preview Loaded");

});
