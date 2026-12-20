
const STORAGE_KEY = "globalai_community_questions";

let activeCategory = "all";

function loadQuestions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

let questions = loadQuestions();

function saveQuestions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function renderQuestions() {
  const search = document
    .getElementById("searchInput")
    .value.toLowerCase();

  const filtered = questions.filter(q => {
    const text = (q.title + " " + q.description).toLowerCase();

    return text.includes(search) &&
      (activeCategory === "all" ||
       q.category === activeCategory);
  });

  const list = document.getElementById("questionList");

  if (!filtered.length) {
    list.innerHTML =
      '<div class="empty">No questions found. Be the first to ask!</div>';
    return;
  }

  list.innerHTML = filtered.map(q => `
    <article class="question">
      <div class="category">${escapeHTML(q.category)}</div>

      <h3>${escapeHTML(q.title)}</h3>

      <p>${escapeHTML(q.description)}</p>

      <div class="meta">
        ${escapeHTML(q.author)} · ${escapeHTML(q.date)}
      </div>

      <div class="actions">
        <button data-action="vote" data-id="${q.id}">
          👍 Helpful (${q.votes})
        </button>

        <button class="report"
          data-action="report" data-id="${q.id}">
          Report
        </button>
      </div>

      <div class="answer-box">
        <strong>Answers (${q.answers.length})</strong>

        ${q.answers.map(a => `
          <div class="answer">
            <strong>${escapeHTML(a.author)}</strong>
            <p>${escapeHTML(a.text)}</p>
          </div>
        `).join("")}

        <form class="answer-form" data-id="${q.id}">
          <textarea name="answer"
            placeholder="Write your answer..."
            maxlength="1500" required></textarea>

          <button type="submit">Post Answer</button>
        </form>
      </div>
    </article>
  `).join("");
}

document.getElementById("questionForm")
.addEventListener("submit", event => {
  event.preventDefault();

  const title = document.getElementById("questionTitle").value.trim();
  const category = document.getElementById("questionCategory").value;
  const description = document.getElementById("questionDescription").value.trim();

  if (!title || !category || !description) return;

  questions.unshift({
    id: Date.now().toString(),
    title,
    category,
    description,
    author: "Community Member",
    date: new Date().toLocaleDateString(),
    votes: 0,
    answers: []
  });

  saveQuestions();
  event.target.reset();
  renderQuestions();
});

document.getElementById("questionList")
.addEventListener("submit", event => {
  if (!event.target.matches(".answer-form")) return;

  event.preventDefault();

  const id = event.target.dataset.id;
  const text = event.target.elements.answer.value.trim();

  if (!text) return;

  const question = questions.find(q => q.id === id);

  if (!question) return;

  question.answers.push({
    author: "Community Member",
    text
  });

  saveQuestions();
  renderQuestions();
});

document.getElementById("questionList")
.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const question = questions.find(
    q => q.id === button.dataset.id
  );

  if (!question) return;

  if (button.dataset.action === "vote") {
    question.votes++;
  }

  if (button.dataset.action === "report") {
    const confirmed = confirm(
      "Report this question for admin review?"
    );

    if (!confirmed) return;

    alert("Report recorded in this browser preview only.");
    return;
  }

  saveQuestions();
  renderQuestions();
});

document.getElementById("searchInput")
.addEventListener("input", renderQuestions);

document.querySelectorAll(".filters button")
.forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filters button")
      .forEach(b => b.classList.remove("active"));

    button.classList.add("active");
    activeCategory = button.dataset.category;

    renderQuestions();
  });
});

renderQuestions();
