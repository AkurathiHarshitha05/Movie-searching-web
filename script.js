// TMDB API configuration
const API_KEY = 'api_key=06416340250bbf9f9dc073db25262208';
const BASE_URL = 'https://api.themoviedb.org/3';
const API_URL = BASE_URL + '/discover/movie?sort_by=popularity.desc&' + API_KEY;
const SEARCH_URL = BASE_URL + '/search/movie?' + API_KEY;
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

const main = document.getElementById('main');
const form = document.getElementById('form');
const search = document.getElementById('search');

// Load popular movies when the page opens.
getMovies(API_URL);

async function getMovies(url) {
    main.innerHTML = '<p class="status-message">Loading movies...</p>';

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            const message = data.status_message || 'The movie service returned an error.';
            throw new Error('TMDB error (' + response.status + '): ' + message);
        }

        if (!Array.isArray(data.results)) {
            throw new Error('TMDB did not return a movie list. Please check the API key.');
        }

        showMovies(data.results);
    } catch (error) {
        console.error('Movie loading failed:', error);
        main.innerHTML = '';

        const message = document.createElement('p');
        message.className = 'status-message';
        message.textContent = error.message.includes('Failed to fetch')
            ? 'Could not connect to TMDB. Check your internet connection and try again.'
            : error.message + ' Check that the TMDB API key in script.js is valid.';
        main.appendChild(message);
    }
}

function showMovies(movies) {
    main.innerHTML = '';

    if (movies.length === 0) {
        main.innerHTML = '<p class="status-message">No movies found. Try another title.</p>';
        return;
    }

    movies.forEach(movie => {
        const { title, poster_path, vote_average, overview } = movie;
        const movieEl = document.createElement('div');
        movieEl.classList.add('movie');

        movieEl.innerHTML = `
            <img src="${poster_path ? IMG_URL + poster_path : ''}" alt="${title}">
            <div class="movie-info">
                <h3>${title}</h3>
                <span class="${getColor(vote_average)}">${Number(vote_average).toFixed(1)}</span>
            </div>
            <div class="overview">
                ${overview || 'No overview available.'}
            </div>
        `;

        main.appendChild(movieEl);
    });
}

function getColor(vote) {
    if (vote >= 8) return 'green';
    if (vote >= 5) return 'orange';
    return 'red';
}

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const searchTerm = search.value.trim();

    if (searchTerm) {
        getMovies(SEARCH_URL + '&query=' + encodeURIComponent(searchTerm));
    } else {
        getMovies(API_URL);
    }
});