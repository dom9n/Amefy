document.addEventListener('DOMContentLoaded', () => {
    loadRecommended();

    const searchInput = document.querySelector('.search-input');
    const overlay = document.getElementById('searchOverlay');
    const suggestionsEl = document.getElementById('searchSuggestions');
    const artistsEl = document.getElementById('searchArtists');
    const searchWrap = document.getElementById('searchDropdownWrap');

    let debounceTimer;

    const hideOverlay = () => {
        overlay.classList.remove('active');
    };

    const handleSearchInput = (value) => {
        const q = value.trim();
        clearTimeout(debounceTimer);
        if (!q) {
            hideOverlay();
            suggestionsEl.innerHTML = '';
            artistsEl.innerHTML = '';
            return;
        }
        debounceTimer = setTimeout(() => doSearch(q), 300);
    };

    searchInput.addEventListener('input', (e) => {
        handleSearchInput(e.target.value);
    });

    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') hideOverlay();
    });

    document.addEventListener('click', (e) => {
        if (overlay.classList.contains('active') &&
            searchWrap &&
            !searchWrap.contains(e.target)) {
            hideOverlay();
        }
    });

    function doSearch(q) {
        overlay.classList.add('active');
        const apiUrl = window.location.protocol === 'file:'
            ? 'http://localhost:3000/api/search'
            : '/api/search';

        suggestionsEl.innerHTML = '<p class="search-overlay-loading">Поиск...</p>';
        artistsEl.innerHTML = '';

        fetch(`${apiUrl}?q=${encodeURIComponent(q)}`)
            .then(res => {
                if (!res.ok) throw new Error(res.status);
                return res.json();
            })
            .then(data => {
                const collection = data.collection || [];
                const tracks = collection.filter(x => x.kind === 'track' || (x.urn && x.urn.includes('track')));
                const users = collection.filter(x => x.kind === 'user' || (x.urn && x.urn.includes('user')));

                const suggestions = [q];
                tracks.slice(0, 4).forEach(t => {
                    if (t.title && t.title !== q) suggestions.push(t.title);
                });
                const unique = [...new Set(suggestions)].slice(0, 4);

                suggestionsEl.innerHTML = unique.map(text => `
                    <div class="search-suggestion-item" data-query="${escapeHtml(text)}">
                        <svg class="search-icon-sm" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                            <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                        </svg>
                        <span>${highlightQuery(text, q)}</span>
                    </div>
                `).join('');

                artistsEl.innerHTML = users.length ? '<div class="search-section-label">Исполнители</div>' + users.slice(0, 5).map(user => `
                    <div class="search-artist-item" data-user-id="${user.id || ''}">
                        <div class="search-artist-info">
                            <img class="search-artist-avatar" src="${user.avatar_url || ''}" alt="">
                            <div>
                                <div class="search-artist-name">${escapeHtml(user.username || user.full_name || 'Исполнитель')}</div>
                                <div class="search-artist-label">Исполнитель</div>
                            </div>
                        </div>
                        <button type="button" class="search-artist-follow">Подписаться</button>
                    </div>
                `).join('') : '';

                if (!unique.length && !users.length) {
                    suggestionsEl.innerHTML = '<p class="search-overlay-empty">Ничего не найдено</p>';
                }

                suggestionsEl.querySelectorAll('.search-suggestion-item').forEach(el => {
                    el.addEventListener('click', () => {
                        searchInput.value = el.dataset.query;
                        doSearch(el.dataset.query);
                    });
                });

                artistsEl.querySelectorAll('.search-artist-follow').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        btn.textContent = btn.classList.toggle('following') ? 'Отписаться' : 'Подписаться';
                    });
                });
            })
            .catch(err => {
                console.error(err);
                suggestionsEl.innerHTML = '<p class="search-overlay-empty">Ошибка поиска. Запусти сервер.</p>';
            });
    }

    function highlightQuery(text, q) {
        if (!q) return escapeHtml(text);
        const re = new RegExp(`(${escapeRe(q)})`, 'gi');
        return escapeHtml(text).replace(re, '<b>$1</b>');
    }

    function escapeRe(s) {
        return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
});

function loadRecommended() {
    const container = document.getElementById('featuredTracks');
    if (!container) return;
    const apiUrl = window.location.protocol === 'file:'
        ? 'http://localhost:3000/api/recommended'
        : '/api/recommended';
    fetch(apiUrl)
        .then(res => res.ok ? res.json() : Promise.reject())
        .then(data => {
            const tracks = (data.collection || []).slice(0, 8);
            container.innerHTML = tracks.map(t => `
                <div class="track-row">
                    <img class="track-cover" src="${t.artwork_url || ''}" alt="">
                    <div class="track-info">
                        <span class="track-name">${escapeHtml(t.title || 'Без названия')}</span>
                        <span class="track-artist">${escapeHtml(t.user?.username || '')}</span>
                    </div>
                </div>
            `).join('');
        })
        .catch((err) => {
            const msg = window.location.protocol === 'file:'
                ? 'Запусти сервер (start.bat) и открой http://localhost:3000/empty.html'
                : 'Не удалось загрузить треки. Проверь, что сервер запущен.';
            container.innerHTML = '<p class="card-empty">' + msg + '</p>';
        });
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
