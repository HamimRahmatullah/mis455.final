const searchForm = document.getElementById("searchForm");
const mealInput = document.getElementById("mealInput");
const resultLimitInput = document.getElementById("resultLimit");
const searchButton = document.getElementById("searchButton");
const showAllButton = document.getElementById("showAllButton");
const mealResults = document.getElementById("mealResults");
const statusMessage = document.getElementById("statusMessage");
const resultsTitle = document.getElementById("resultsTitle");
const resultsSummary = document.getElementById("resultsSummary");
const resultCount = document.getElementById("resultCount");

let allMeals = [];
let showingAll = false;

document.getElementById("year").textContent = new Date().getFullYear();

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const term = mealInput.value.trim();
  const limit = Number.parseInt(resultLimitInput.value, 10);

  if (!term) {
    showError("Please enter a meal name to search.");
    mealInput.focus();
    return;
  }
  if (!Number.isInteger(limit) || limit < 1) {
    showError("Please enter a result limit of at least 1.");
    resultLimitInput.focus();
    return;
  }

  // A new search always clears the old results and starts at the top.
  allMeals = [];
  showingAll = false;
  mealResults.innerHTML = "";
  showAllButton.hidden = true;
  resultCount.textContent = "";
  resultsTitle.textContent = `Searching for “${term}”`;
  resultsSummary.textContent = "Please wait while we find matching meals.";
  statusMessage.className = "status-message";
  statusMessage.textContent = "Loading meals…";
  searchButton.disabled = true;
  searchButton.textContent = "Searching…";

  window.scrollTo({ top: 0, behavior: "smooth" });

  try {
    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(term)}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("The meal service could not be reached. Please try again.");
    const data = await response.json();
    allMeals = data.meals || [];

    resultsTitle.textContent = `Results for “${term}”`;
    if (allMeals.length === 0) {
      resultsSummary.textContent = "No matching meals were found.";
      statusMessage.textContent = "";
      mealResults.innerHTML = '<div class="col-12"><div class="empty-state">No meals found. Try another search word, such as “chicken” or “ pasta”.</div></div>';
      return;
    }

    const initialCount = Math.min(limit, allMeals.length);
    renderMeals(allMeals.slice(0, initialCount));
    resultsSummary.textContent = `Showing ${initialCount} of ${allMeals.length} meal${allMeals.length === 1 ? "" : "s"} found.`;
    resultCount.textContent = `${allMeals.length} found`;

    if (initialCount < allMeals.length) {
      showAllButton.hidden = false;
      showAllButton.textContent = `Show All (${allMeals.length})`;
    }
    statusMessage.textContent = "";
  } catch (error) {
    allMeals = [];
    showError(error.message || "Something went wrong. Please try again.");
    resultsTitle.textContent = "Search could not be completed";
    resultsSummary.textContent = "";
  } finally {
    searchButton.disabled = false;
    searchButton.textContent = "Search";
  }
});

showAllButton.addEventListener("click", () => {
  if (!allMeals.length) return;
  showingAll = true;
  renderMeals(allMeals);
  resultsSummary.textContent = `Showing all ${allMeals.length} meals returned by TheMealDB.`;
  showAllButton.hidden = true;
});

function renderMeals(meals) {
  mealResults.innerHTML = meals.map((meal) => {
    const instruction = meal.strInstructions?.trim() || "No cooking instructions are available for this meal.";
    const safeInstruction = escapeHTML(instruction);
    return `
      <div class="col-12 col-md-6 col-xl-4">
        <article class="meal-card">
          <img class="meal-image" src="${escapeAttribute(meal.strMealThumb || "")}"
               alt="${escapeAttribute(meal.strMeal || "Meal image")}" loading="lazy"
               onerror="this.style.visibility='hidden'">
          <div class="meal-card-body">
            <div class="meal-id">Meal ID: ${escapeHTML(meal.idMeal || "N/A")}</div>
            <h3 class="meal-name">${escapeHTML(meal.strMeal || "Untitled meal")}</h3>
            <div class="instruction-label">Cooking instructions</div>
            <p class="instruction">${safeInstruction}</p>
          </div>
        </article>
      </div>`;
  }).join("");
}

function showError(message) {
  statusMessage.className = "status-message error";
  statusMessage.textContent = message;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function escapeAttribute(value) {
  return escapeHTML(value);
}
