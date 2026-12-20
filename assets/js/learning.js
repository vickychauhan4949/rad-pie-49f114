
const courses = [
  {
    icon: "🤖",
    title: "Introduction to Artificial Intelligence",
    level: "Beginner",
    description: "Understand AI fundamentals, applications and how AI works.",
    url: "https://www.ibm.com/think/topics/artificial-intelligence"
  },
  {
    icon: "💬",
    title: "Prompt Engineering",
    level: "Beginner",
    description: "Learn to write better prompts and work effectively with AI.",
    url: "https://learnprompting.org/"
  },
  {
    icon: "🧠",
    title: "Machine Learning Fundamentals",
    level: "Intermediate",
    description: "Explore machine learning concepts and practical applications.",
    url: "https://developers.google.com/machine-learning/crash-course"
  },
  {
    icon: "📊",
    title: "Data Annotation & AI Training",
    level: "Beginner",
    description: "Understand data labeling and AI training workflows.",
    url: "https://www.ibm.com/think/topics/data-annotation"
  },
  {
    icon: "💻",
    title: "Python for AI",
    level: "Intermediate",
    description: "Build programming foundations for AI and automation.",
    url: "https://www.python.org/about/gettingstarted/"
  },
  {
    icon: "🚀",
    title: "Deep Learning",
    level: "Advanced",
    description: "Explore neural networks and advanced AI concepts.",
    url: "https://www.deeplearning.ai/"
  },
  {
    icon: "🛠️",
    title: "AI Tools & Productivity",
    level: "Beginner",
    description: "Discover AI tools that improve productivity.",
    url: "https://www.microsoft.com/en-us/ai"
  },
  {
    icon: "🔬",
    title: "Generative AI",
    level: "Advanced",
    description: "Learn about generative models and modern AI.",
    url: "https://www.deeplearning.ai/"
  }
];

let active = "all";

function renderCourses() {
  const search = document.getElementById("search").value.toLowerCase();

  const filtered = courses.filter(course => {
    const matchText = (course.title + " " + course.description)
      .toLowerCase().includes(search);

    const matchLevel = active === "all" || course.level === active;

    return matchText && matchLevel;
  });

  const list = document.getElementById("courseList");

  if (!filtered.length) {
    list.innerHTML = '<div class="empty">No courses found.</div>';
    return;
  }

  list.innerHTML = filtered.map(course => `
    <div class="course">
      <div class="course-icon">${course.icon}</div>
      <h3>${course.title}</h3>
      <span class="tag">${course.level}</span>
      <p>${course.description}</p>
      <a class="start" href="${course.url}"
         target="_blank" rel="noopener noreferrer">
         Start Learning ↗
      </a>
    </div>
  `).join("");
}

document.getElementById("search").addEventListener("input", renderCourses);

document.querySelectorAll(".filters button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filters button")
      .forEach(b => b.classList.remove("active"));

    button.classList.add("active");
    active = button.dataset.category;
    renderCourses();
  });
});

renderCourses();
