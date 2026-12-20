
const groups = [
  {
    icon: "🌐",
    name: "GlobalAI Tech Group",
    category: "AI Training",
    description: "Connect with the GlobalAI Tech community and get AI learning and project updates.",
    url: "https://chat.whatsapp.com/HMmdQ65x0doHLCERKZssw2?s=cl",
    available: true
  },
  {
    icon: "🤖",
    name: "AI Training Community",
    category: "AI Training",
    description: "Discuss AI training, model evaluation and trainer opportunities.",
    url: "",
    available: false
  },
  {
    icon: "📊",
    name: "Data Annotation Community",
    category: "Data Annotation",
    description: "Learn about data labeling, annotation and AI data projects.",
    url: "",
    available: false
  },
  {
    icon: "🧠",
    name: "Machine Learning Community",
    category: "Machine Learning",
    description: "Explore machine learning, neural networks and AI development.",
    url: "",
    available: false
  },
  {
    icon: "🚀",
    name: "AI Beginners Community",
    category: "Beginner",
    description: "A learning space for people starting their AI journey.",
    url: "",
    available: false
  },
  {
    icon: "💻",
    name: "Advanced AI Community",
    category: "Advanced",
    description: "Discuss advanced AI concepts, research and practical projects.",
    url: "",
    available: false
  }
];

let activeCategory = "all";

function renderGroups() {
  const search = document
    .getElementById("searchInput")
    .value.toLowerCase();

  const filtered = groups.filter(group => {
    const text = (
      group.name + " " +
      group.description + " " +
      group.category
    ).toLowerCase();

    const matchSearch = text.includes(search);

    const matchCategory =
      activeCategory === "all" ||
      group.category === activeCategory;

    return matchSearch && matchCategory;
  });

  const list = document.getElementById("groupList");

  if (!filtered.length) {
    list.innerHTML =
      '<div class="empty">No groups found.</div>';
    return;
  }

  list.innerHTML = filtered.map(group => `
    <div class="group">
      <div class="group-icon">${group.icon}</div>

      <h3>${group.name}</h3>

      <span class="tag">${group.category}</span>

      <p>${group.description}</p>

      ${
        group.available
        ? `<a class="join"
             href="${group.url}"
             target="_blank"
             rel="noopener noreferrer">
             Join Group ↗
           </a>`
        : `<a class="join disabled"
             href="#"
             aria-disabled="true"
             onclick="return false">
             Coming Soon
           </a>`
      }
    </div>
  `).join("");
}

document.getElementById("searchInput")
  .addEventListener("input", renderGroups);

document.querySelectorAll(".filters button")
  .forEach(button => {
    button.addEventListener("click", () => {

      document.querySelectorAll(".filters button")
        .forEach(b => b.classList.remove("active"));

      button.classList.add("active");

      activeCategory = button.dataset.category;

      renderGroups();
    });
  });

renderGroups();
