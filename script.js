const API_KEY = "202d6312"; // your OMDb key
const API_URL = "https://www.omdbapi.com/";

async function searchMovies() {
  const title = document.getElementById("searchTitle").value.trim();
  const year = document.getElementById("searchYear").value.trim();
  const resultsDiv = document.getElementById("results");
  resultsDiv.innerHTML = "";

  if (!title) {
    resultsDiv.textContent = "Please enter a movie title.";
    return;
  }

  let query = `${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(title)}`;
  if (year) query += `&y=${encodeURIComponent(year)}`;

  try {
    const res = await fetch(query);
    const data = await res.json();

    if (data.Response === "False") {
      resultsDiv.textContent = data.Error || "No results found.";
      return;
    }

    for (const item of data.Search) {
      const detail = await fetch(`${API_URL}?apikey=${API_KEY}&i=${item.imdbID}`).then(r=>r.json());
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <img src="${detail.Poster !== "N/A" ? detail.Poster : "https://via.placeholder.com/200x300?text=No+Image"}">
        <h3>${detail.Title} (${detail.Year})</h3>
        <p>Genre: ${detail.Genre}</p>
        <p>Director: ${detail.Director}</p>
        <p>IMDB: ${detail.imdbRating}</p>
        <button onclick="addToWatchlist('${detail.imdbID}')">➕ Add to Watchlist</button>
      `;
      resultsDiv.appendChild(card);
    }
  } catch (err) {
    console.error(err);
    resultsDiv.textContent = "Error fetching data.";
  }
}

// ---------- Watchlist ----------
function addToWatchlist(id) {
  let list = JSON.parse(localStorage.getItem("watchlist") || "[]");
  if (!list.includes(id)) list.push(id);
  localStorage.setItem("watchlist", JSON.stringify(list));
  renderWatchlist();
}

async function renderWatchlist() {
  const watchlistDiv = document.getElementById("watchlist");
  watchlistDiv.innerHTML = "";
  const list = JSON.parse(localStorage.getItem("watchlist") || "[]");

  for (const id of list) {
    const data = await fetch(`${API_URL}?apikey=${API_KEY}&i=${id}`).then(r=>r.json());
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${data.Poster !== "N/A" ? data.Poster : "https://via.placeholder.com/200x300"}">
      <h3>${data.Title}</h3>
      <p>${data.Genre}</p>
      <button onclick="removeFromWatchlist('${id}')">❌ Remove</button>
    `;
    watchlistDiv.appendChild(card);
  }
}

function removeFromWatchlist(id) {
  let list = JSON.parse(localStorage.getItem("watchlist") || "[]");
  list = list.filter(x => x !== id);
  localStorage.setItem("watchlist", JSON.stringify(list));
  renderWatchlist();
}

window.onload = renderWatchlist;
