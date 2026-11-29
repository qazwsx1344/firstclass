/* 모든 렌즈미 서브페이지에서 공통으로 사용하는 검색 오버레이 */
document.addEventListener('DOMContentLoaded', function () {
    const overlay = document.querySelector('#site-search');
    const input = document.querySelector('#site-search-input');
    const header = document.querySelector('.site-header');
    const form = overlay?.querySelector('.search-form');
    if (!overlay || !input || !header || !form) return;

    function syncPosition() {
        if (window.matchMedia('(max-width: 600px)').matches) return;
        const bottom = Math.ceil(header.getBoundingClientRect().bottom);
        overlay.style.setProperty('--search-overlay-top', bottom + 'px');
        overlay.style.setProperty('--search-panel-offset', '0px');
    }

    function openSearch(event) {
        event.preventDefault();
        syncPosition();
        overlay.classList.add('is-open');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.classList.add('search-is-open');
        window.setTimeout(() => input.focus(), 80);
    }

    function closeSearch() {
        overlay.classList.remove('is-open');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('search-is-open');
    }

    document.querySelectorAll('.search-open-button, .mobile-search-button').forEach((button) => {
        button.addEventListener('click', openSearch);
    });
    overlay.querySelectorAll('[data-search-close]').forEach((button) => {
        button.addEventListener('click', closeSearch);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && overlay.classList.contains('is-open')) closeSearch();
    });
    window.addEventListener('resize', syncPosition);
    window.addEventListener('scroll', syncPosition, { passive: true });

    const recentList = overlay.querySelector('.recent-search-list');
    const clearButton = overlay.querySelector('.recent-search-clear');
    const storageKey = 'lensmeRecentSearches';
    const maxItems = 8;

    function getRecent() {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
            return Array.isArray(saved) ? saved.filter((item) => typeof item === 'string') : [];
        } catch (error) {
            return [];
        }
    }

    function renderRecent() {
        const items = getRecent();
        recentList.replaceChildren();
        clearButton.hidden = items.length === 0;
        if (!items.length) {
            const empty = document.createElement('p');
            empty.textContent = '검색어가 없습니다.';
            recentList.appendChild(empty);
            return;
        }
        items.forEach((keyword) => {
            const item = document.createElement('div');
            item.className = 'recent-search-item';
            const searchButton = document.createElement('button');
            searchButton.type = 'button';
            searchButton.className = 'recent-search-keyword';
            searchButton.textContent = keyword;
            searchButton.addEventListener('click', () => {
                input.value = keyword;
                form.requestSubmit();
            });
            const removeButton = document.createElement('button');
            removeButton.type = 'button';
            removeButton.className = 'recent-search-remove';
            removeButton.setAttribute('aria-label', keyword + ' 검색어 삭제');
            removeButton.textContent = '×';
            removeButton.addEventListener('click', () => {
                localStorage.setItem(storageKey, JSON.stringify(getRecent().filter((value) => value !== keyword)));
                renderRecent();
            });
            item.append(searchButton, removeButton);
            recentList.appendChild(item);
        });
    }

    clearButton.addEventListener('click', () => {
        localStorage.removeItem(storageKey);
        renderRecent();
    });
    renderRecent();

    overlay.querySelectorAll('.popular-search-list button').forEach((button) => {
        button.addEventListener('click', () => {
            const wasSelected = button.classList.contains('is-selected');
            overlay.querySelectorAll('.popular-search-list button').forEach((item) => item.classList.remove('is-selected'));
            if (wasSelected) {
                if (input.value === button.textContent.trim()) input.value = '';
            } else {
                button.classList.add('is-selected');
                input.value = button.textContent.trim();
            }
            input.focus();
        });
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const keyword = input.value.trim();
        if (!keyword) {
            input.focus();
            return;
        }
        const next = [keyword, ...getRecent().filter((item) => item !== keyword)].slice(0, maxItems);
        try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch (error) {}
        renderRecent();

        const normalized = keyword.replace(/\\s+/g, '').toLowerCase();
        const seriesMap = [
            { names: ['포그베일'], series: '포그베일' },
            { names: ['루미문', '글림엣지'], series: '루미문 & 글림엣지' },
            { names: ['크림앤스윗'], series: '크림앤스윗' },
            { names: ['클로아'], series: '클로아' },
            { names: ['미니블'], series: '미니블' },
            { names: ['유스', '유스핏', '유스온'], series: '유스 / 유스핏 / 유스온' },
            { names: ['빅클로링', '클로링'], series: '클로링' },
            { names: ['악마원데이', '악마컨택트'], series: '악마 컨택트' }
        ];
        const match = seriesMap.find((item) => item.names.some((name) => normalized.includes(name.replace(/\\s+/g, '').toLowerCase())));
        const destination = match
            ? 'all.html?tab=series&series=' + encodeURIComponent(match.series) + '&from=search'
            : 'all.html?tab=all&keyword=' + encodeURIComponent(keyword) + '&from=search';
        window.location.href = destination;
    });
});
