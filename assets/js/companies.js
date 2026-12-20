// GlobalAI Tech
// AI Companies Module

const CompaniesManager = (() => {

  const companies = [
    {
      name: "OpenAI",
      initial: "O",
      category: "AI Models",
      description: "Develops advanced artificial intelligence models and AI-powered products.",
      website: "https://openai.com/",
      careers: "https://openai.com/careers/"
    },
    {
      name: "Google DeepMind",
      initial: "G",
      category: "AI Research",
      description: "Research organization developing artificial intelligence technologies.",
      website: "https://deepmind.google/",
      careers: "https://deepmind.google/careers/"
    },
    {
      name: "Anthropic",
      initial: "A",
      category: "AI Models",
      description: "AI safety and research company developing Claude AI.",
      website: "https://www.anthropic.com/",
      careers: "https://www.anthropic.com/careers"
    },
    {
      name: "Microsoft AI",
      initial: "M",
      category: "Cloud AI",
      description: "Develops AI products, services and cloud-based AI infrastructure.",
      website: "https://www.microsoft.com/ai",
      careers: "https://careers.microsoft.com/"
    },
    {
      name: "NVIDIA",
      initial: "N",
      category: "AI Hardware",
      description: "Builds computing platforms and hardware used for AI development.",
      website: "https://www.nvidia.com/",
      careers: "https://www.nvidia.com/en-us/about-nvidia/careers/"
    },
    {
      name: "Hugging Face",
      initial: "H",
      category: "Open Source",
      description: "AI community and platform for sharing models, datasets and tools.",
      website: "https://huggingface.co/",
      careers: "https://apply.workable.com/huggingface/"
    }
  ];

  function search(query = "", category = "All") {
    const term = query.toLowerCase().trim();

    return companies.filter(company => {
      const matchesSearch =
        company.name.toLowerCase().includes(term) ||
        company.description.toLowerCase().includes(term) ||
        company.category.toLowerCase().includes(term);

      const matchesCategory =
        category === "All" || company.category === category;

      return matchesSearch && matchesCategory;
    });
  }

  function render() {
    const searchInput = document.getElementById("companySearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const companyList = document.getElementById("companyList");
    const companyCount = document.getElementById("companyCount");

    if (!searchInput || !categoryFilter || !companyList || !companyCount) {
      return;
    }

    const filtered = search(
      searchInput.value,
      categoryFilter.value
    );

    companyCount.textContent = filtered.length;

    companyList.innerHTML = filtered.length
      ? filtered.map(company => `
        <article class="company">
          <div class="logo">${company.initial}</div>
          <span class="tag">${company.category}</span>
          <h3>${company.name}</h3>
          <p>${company.description}</p>
          <div class="links">
            <a class="btn" href="${company.website}" target="_blank" rel="noopener noreferrer">
              Official Website ↗
            </a>
            <a class="btn secondary" href="${company.careers}" target="_blank" rel="noopener noreferrer">
              Career Opportunities ↗
            </a>
          </div>
        </article>
      `).join("")
      : '<div class="empty">No companies found. Try another search.</div>';
  }

  function init() {
    const searchInput = document.getElementById("companySearch");
    const categoryFilter = document.getElementById("categoryFilter");

    if (!searchInput || !categoryFilter) return;

    searchInput.addEventListener("input", render);
    categoryFilter.addEventListener("change", render);

    render();
  }

  return {
    getAll: () => [...companies],
    search,
    init
  };

})();

window.CompaniesManager = CompaniesManager;

document.addEventListener("DOMContentLoaded", () => {
  CompaniesManager.init();
});
