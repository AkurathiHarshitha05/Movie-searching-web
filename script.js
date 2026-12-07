// TMDB API configuration
const API_KEY = 'api_key=06416340250bbf9f9dc073db25262208';
const BASE_URL = 'https://api.themoviedb.org/3';
const API_URL = BASE_URL + '/discover/movie?sort_by=popularity.desc&' + API_KEY;
const SEARCH_URL = BASE_URL + '/search/movie?' + API_KEY;
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

const main = document.getElementById('main');
const form = document.getElementById('form');
const search = document.getElementById('search');
const sectionTitle = document.getElementById('section-title');

getMovies(API_URL);

async function getMovies(url) {
    main.innerHTML = '<p class="status-message">Loading movies...</p>';
    try {
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.status_message || 'Unable to load movies.');
        }
        if (!Array.isArray(data.results)) throw new Error('No movie list was returned.');
        showMovies(data.results);
    } catch (error) {
        console.error('Movie loading failed:', error);
        main.innerHTML = '';
        const message = document.createElement('p');
        message.className = 'status-message';
        message.textContent = error.message.includes('Failed to fetch')
            ? 'Could not connect to TMDB. Please check your internet connection.'
            : error.message;
        main.appendChild(message);
    }
}

function showMovies(movies) {
    main.innerHTML = '';
    if (!movies.length) {
        main.innerHTML = '<p class="status-message">No movies found. Try another title.</p>';
        return;
    }

    movies.forEach(movie => {
        const card = document.createElement('article');
        card.className = 'movie';
        const title = movie.title || 'Untitled movie';
        const year = movie.release_date ? movie.release_date.slice(0, 4) : 'Year unavailable';
        const rating = Number(movie.vote_average || 0).toFixed(1);

        const poster = document.createElement(movie.poster_path ? 'img' : 'div');
        if (movie.poster_path) {
            poster.src = IMG_URL + movie.poster_path;
            poster.alt = 'Poster for ' + title;
            poster.loading = 'lazy';
            poster.addEventListener('error', () => {
                const fallback = document.createElement('div');
                fallback.className = 'poster-placeholder';
                fallback.innerHTML = '<span>🎬</span><small>Poster unavailable</small>';
                poster.replaceWith(fallback);
            }, { once: true });
        } else {
            poster.className = 'poster-placeholder';
            poster.innerHTML = '<span>🎬</span><small>Poster unavailable</small>';
        }

        const info = document.createElement('div');
        info.className = 'movie-info';
        const details = document.createElement('div');
        details.className = 'movie-title-group';
        const heading = document.createElement('h3');
        heading.textContent = title;
        const date = document.createElement('p');
        date.className = 'movie-year';
        date.textContent = year;
        details.append(heading, date);

        const score = document.createElement('span');
        score.className = getColor(movie.vote_average);
        score.textContent = '★ ' + rating;
        score.setAttribute('aria-label', 'Rating ' + rating + ' out of 10');
        info.append(details, score);

        const overview = document.createElement('div');
        overview.className = 'overview';
        const label = document.createElement('p');
        label.className = 'overview-label';
        label.textContent = 'OVERVIEW';
        const description = document.createElement('p');
        description.textContent = movie.overview || 'No overview available for this movie.';
        overview.append(label, description);

        card.append(poster, info, overview);
        main.appendChild(card);
    });
}

function getColor(vote) {
    if (vote >= 8) return 'green';
    if (vote >= 5) return 'orange';
    return 'red';
}

form.addEventListener('submit', event => {
    event.preventDefault();
    const term = search.value.trim();
    if (sectionTitle) sectionTitle.textContent = term ? 'Search Results' : 'Popular Movies';
    getMovies(term
        ? SEARCH_URL + '&query=' + encodeURIComponent(term)
        : API_URL);
});