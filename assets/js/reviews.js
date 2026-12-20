
const STORAGE_KEY = "globalai_trainer_reviews";

let activeRating = "all";

function loadReviews(){
  try{
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  }catch{
    return [];
  }
}

let reviews = loadReviews();

function saveReviews(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
}

function escapeHTML(value){
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#039;"
  })[char]);
}

function renderReviews(){

  const search = document
    .getElementById("searchInput")
    .value.toLowerCase();

  const filtered = reviews.filter(review => {

    const text = (
      review.company + " " +
      review.description + " " +
      review.type
    ).toLowerCase();

    const matchSearch = text.includes(search);

    const matchRating =
      activeRating === "all" ||
      (activeRating === "low"
        ? review.rating <= 2
        : review.rating === Number(activeRating));

    return matchSearch && matchRating;
  });

  const list = document.getElementById("reviewList");

  if(!filtered.length){
    list.innerHTML =
      '<div class="empty">No reviews found. Be the first to share your experience!</div>';
    return;
  }

  list.innerHTML = filtered.map(review => `
    <article class="review">

      <div class="company">${escapeHTML(review.type)}</div>

      <h3>${escapeHTML(review.company)}</h3>

      <div class="stars">
        ${"★".repeat(review.rating)}
        <span style="color:#60728c">
        ${"☆".repeat(5-review.rating)}
        </span>
      </div>

      <p>${escapeHTML(review.description)}</p>

      <div class="review-meta">
        ${escapeHTML(review.author)} · ${escapeHTML(review.date)}
      </div>

      <button class="report"
        data-action="report"
        data-id="${review.id}">
        Report Review
      </button>

    </article>
  `).join("");
}

document.getElementById("reviewForm")
.addEventListener("submit", event => {

  event.preventDefault();

  const company = document
    .getElementById("companyName").value.trim();

  const type = document
    .getElementById("reviewType").value;

  const rating = Number(document
    .getElementById("rating").value);

  const description = document
    .getElementById("reviewText").value.trim();

  if(!company || !type || !rating || !description){
    return;
  }

  reviews.unshift({
    id: Date.now().toString(),
    company,
    type,
    rating,
    description,
    author: "Community Member",
    date: new Date().toLocaleDateString()
  });

  saveReviews();

  event.target.reset();

  renderReviews();

  alert("Review submitted successfully in browser preview!");
});

document.getElementById("searchInput")
.addEventListener("input", renderReviews);

document.querySelectorAll(".filters button")
.forEach(button => {

  button.addEventListener("click", () => {

    document.querySelectorAll(".filters button")
      .forEach(b => b.classList.remove("active"));

    button.classList.add("active");

    activeRating = button.dataset.rating;

    renderReviews();
  });
});

document.getElementById("reviewList")
.addEventListener("click", event => {

  const button = event.target.closest(
    'button[data-action="report"]'
  );

  if(!button) return;

  const confirmed = confirm(
    "Do you want to report this review?"
  );

  if(confirmed){
    alert("Report noted in browser preview only. Admin reporting will work after backend integration.");
  }
});

renderReviews();
