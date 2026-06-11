const API_KEY = "cd625869783e7940f25083ba4be3e08e";
const BASE_URL = "https://api.themoviedb.org/3";

// Busca filmes pela query fornecida
async function fetchMovies(query = "") {
  try {
    let url = `${BASE_URL}/movie/popular?api_key=${API_KEY}`;
    
    if (query.trim()) {
      url = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`;
    }
    
    const response = await fetch(url);
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("Erro ao buscar filmes:", error);
    showMessage("Erro ao buscar filmes. Tente novamente.");
    return [];
  }
}

// Cria um card para um filme
function createMovieCard(movie) {
  const posterPath = movie.poster_path 
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : "https://via.placeholder.com/500x750?text=Sem+Poster";
  
  const releaseYear = movie.release_date 
    ? new Date(movie.release_date).getFullYear()
    : "N/A";
  
  const synopsis = movie.overview || "Sem descrição disponível";
  const shortSynopsis = synopsis.length > 100 
    ? synopsis.substring(0, 100) + "..." 
    : synopsis;
  
  const card = document.createElement("div");
  card.className = "movie-card";
  card.innerHTML = `
    <img src="${posterPath}" alt="${movie.title}" class="movie-poster">
    <h3>${movie.title}</h3>
    <p class="year">${releaseYear}</p>
    <p class="rating">⭐ ${movie.vote_average.toFixed(1)}</p>
    <p class="synopsis">${shortSynopsis}</p>
  `;
  
  return card;
}

// Renderiza os filmes na página
function renderMovies(movies) {
  const movieList = document.getElementById("movie-list");
  movieList.innerHTML = "";
  
  if (movies.length === 0) {
    showMessage("Nenhum filme encontrado. Tente outra busca.");
    return;
  }
  
  showMessage("");
  movies.forEach(movie => {
    const card = createMovieCard(movie);
    movieList.appendChild(card);
  });
}

// Exibe ou limpa mensagens
function showMessage(text) {
  const messageElement = document.getElementById("message");
  messageElement.textContent = text;
}

// Inicializa a página
async function init() {
  const movies = await fetchMovies();
  renderMovies(movies);
  
  // Event listeners
  const searchInput = document.getElementById("search");
  const searchButton = document.getElementById("btnSearch");
  const filterSelect = document.getElementById("filter");
  
  // Busca ao clicar no botão
  searchButton.addEventListener("click", async () => {
    const query = searchInput.value;
    const movies = await fetchMovies(query);
    renderMovies(movies);
  });
  
  // Busca ao pressionar Enter
  searchInput.addEventListener("keypress", async (e) => {
    if (e.key === "Enter") {
      const query = searchInput.value;
      const movies = await fetchMovies(query);
      renderMovies(movies);
    }
  });
  
  // Filtro por característica
  filterSelect.addEventListener("change", async (e) => {
    const query = searchInput.value || "popular";
    const movies = await fetchMovies(query);
    const filtered = filterMovies(movies, e.target.value);
    renderMovies(filtered);
  });
}

// Filtra filmes por característica
function filterMovies(movies, filterType) {
  if (filterType === "all") return movies;
  
  if (filterType === "rating") {
    return movies.sort((a, b) => b.vote_average - a.vote_average);
  }
  
  if (filterType === "recent") {
    return movies.sort((a, b) => new Date(b.release_date) - new Date(a.release_date));
  }
  
  if (filterType === "year") {
    const currentYear = new Date().getFullYear();
    return movies.filter(m => {
      const year = new Date(m.release_date).getFullYear();
      return year >= currentYear - 5;
    });
  }
  
  return movies;
}

// Inicia quando a página carrega
window.addEventListener("DOMContentLoaded", init);



  