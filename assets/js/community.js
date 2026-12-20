
const STORAGE_KEY = "globalai_community_questions";
const VOTE_KEY = "globalai_community_votes";
const REPORT_KEY = "globalai_community_reports";

let activeCategory = "all";

function readStorage(key, fallback) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return data ?? fallback;
  } catch {
    return fallback;
  }
}

let questions = readStorage(STORAGE_KEY, []);
let votes = readStorage(VOTE_KEY, []);
let reports = readStorage(REPORT_KEY, []);

if (!Array.isArray(questions)) questions = [];
if (!Array.isArray(votes)) votes = [];
if (!Array.isArray(reports)) reports = [];

questions = questions.map(q => ({
  ...q,
  votes: Number(q.votes) || 0,
  answers: Array.isArray(q.answers) ? q.answers : []
}));

function saveQuestions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
}

function saveVotes() {
  localStorage.setItem(VOTE_KEY, JSON.stringify(votes));
}

function saveReports() {
  localStorage.setItem(REPORT_KEY, JSON.stringify(reports));
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function renderQuestions() {
  const searchInput = document.getElementById("searchInput");
  const list = document.getElementById("questionList");

  if (!searchInput || !list) return;

  const search = searchInput.value.trim().toLowerCase();

  const filtered = questions.filter(q => {
    const text = (q.title + " " + q.description).toLowerCase();

    return text.includes(search) &&
      (activeCategory === "all" ||
       q.category === activeCategory);
  });

  if (!filtered.length) {
    list.innerHTML =
      '<div class="empty">No questions found. Be the first to ask!</div>';
    return;
  }

  list.innerHTML = filtered.map(q => {
    const alreadyVoted = votes.includes(String(q.id));
    const alreadyReported = reports.includes(String(q.id));

    return `
      <article class="question">
        <div class="category">${escapeHTML(q.category)}</div>

        <h3>${escapeHTML(q.title)}</h3>

        <p>${escapeHTML(q.description)}</p>

        <div class="meta">
          ${escapeHTML(q.author)} · ${escapeHTML(q.date)}
        </div>

        <div class="actions">
          <button
            data-action="vote"
            data-id="${escapeHTML(q.id)}"
            ${alreadyVoted ? "disabled" : ""}>
            ${alreadyVoted ? "✓ Voted" : "👍 Helpful"} (${q.votes})
          </button>

          <button
            class="report"
            data-action="report"
            data-id="${escapeHTML(q.id)}"
            ${alreadyReported ? "disabled" : ""}>
            ${alreadyReported ? "Reported" : "Report"}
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

          <form class="answer-form" data-id="${escapeHTML(q.id)}">
            <textarea
              name="answer"
              placeholder="Write your answer..."
              maxlength="1500"
              required></textarea>

            <button type="submit">Post Answer</button>
          </form>
        </div>
      </article>
    `;
  }).join("");
}

// Post a new question
document.getElementById("questionForm")
.addEventListener("submit", event => {
  event.preventDefault();

  const title = document.getElementById("questionTitle").value.trim();
  const category = document.getElementById("questionCategory").value;
  const description = document.getElementById("questionDescription").value.trim();

  if (!title || !category || !description) {
    alert("Please complete all question fields.");
    return;
  }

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

// Post an answer
document.getElementById("questionList")
.addEventListener("submit", event => {
  if (!event.target.matches(".answer-form")) return;

  event.preventDefault();

  const id = event.target.dataset.id;
  const answerText = event.target.elements.answer.value.trim();

  if (!answerText) return;

  const question = questions.find(q => q.id === id);
  if (!question) return;

  question.answers.push({
    author: "Community Member",
    text: answerText
  });

  saveQuestions();
  renderQuestions();
});

// Helpful vote and report
document.getElementById("questionList")
.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button || button.disabled) return;

  const id = button.dataset.id;
  const question = questions.find(q => q.id === id);

  if (!question) return;

  if (button.dataset.action === "vote") {
    if (votes.includes(id)) return;

    question.votes++;
    votes.push(id);

    saveVotes();
    saveQuestions();
    renderQuestions();
  }

  if (button.dataset.action === "report") {
    if (reports.includes(id)) return;

    const confirmed = confirm(
      "Report this question for admin review?"
    );

    if (!confirmed) return;

    reports.push(id);
    saveReports();

    alert("Report saved in this browser preview. Admin review is not connected yet.");

    renderQuestions();
  }
});

// Search
document.getElementById("searchInput")
.addEventListener("input", renderQuestions);

// Category filters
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
