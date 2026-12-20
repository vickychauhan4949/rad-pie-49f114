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

  function getAll() {
    return [...companies];
  }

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

  function getCategories() {
    return [...new Set(companies.map(company => company.category))];
  }

  return {
    getAll,
    search,
    getCategories
  };

})();

window.CompaniesManager = CompaniesManager;
