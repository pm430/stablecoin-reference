// Stablecoin Reference — site-wide client script
// All Liquid-injected config is read from data-* attributes on <body>.

(function() {
  'use strict';

  function readTheme() {
    try { return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'; }
    catch (_) { return 'light'; }
  }

  // Theme: apply stored preference ASAP to avoid FOUC
  (function() {
    var t = readTheme();
    document.documentElement.setAttribute('data-theme', t);
  })();

  function updateThemeBtns(t) {
    document.querySelectorAll('.theme-btn').forEach(function(b) {
      b.classList.toggle('active', b.dataset.theme === t);
    });
  }

  document.addEventListener('DOMContentLoaded', function() {
    var body = document.body;
    var baseurl = (body && body.dataset.baseurl) || '';

    // --- Theme toggle -------------------------------------------------
    var currentTheme = readTheme();
    updateThemeBtns(currentTheme);

    document.querySelectorAll('.theme-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var next = btn.dataset.theme;
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (_) { /* theme remains applied */ }
        updateThemeBtns(next);
      });
    });

    // --- Mobile sidebar ----------------------------------------------
    var menuBtn = document.getElementById('menuBtn');
    var sidebar = document.getElementById('sidebar');
    var overlay = document.getElementById('sidebarOverlay');

    function toggleSidebar() {
      if (!sidebar || !overlay) return;
      sidebar.classList.toggle('open');
      overlay.classList.toggle('open');
      if (menuBtn) {
        menuBtn.setAttribute('aria-expanded', sidebar.classList.contains('open'));
      }
    }

    if (menuBtn) menuBtn.addEventListener('click', toggleSidebar);
    if (overlay) overlay.addEventListener('click', toggleSidebar);

    // --- Code block copy button --------------------------------------
    document.querySelectorAll('.post-content pre').forEach(function(pre) {
      var wrapper = document.createElement('div');
      wrapper.className = 'code-wrapper';
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);

      var btn = document.createElement('button');
      btn.className = 'copy-btn';
      btn.textContent = 'Copy';
      wrapper.appendChild(btn);

      btn.addEventListener('click', function() {
        var codeNode = pre.querySelector('code');
        if (!codeNode || !navigator.clipboard) return;
        navigator.clipboard.writeText(codeNode.innerText).then(function() {
          btn.textContent = 'Copied!';
          setTimeout(function() { btn.textContent = 'Copy'; }, 2000);
        });
      });
    });

    // --- Reading progress bar & back-to-top --------------------------
    var progressBar = document.getElementById('progressBar');
    var btt = document.getElementById('backToTop');

    window.addEventListener('scroll', function() {
      var winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      var height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      var scrolled = height > 0 ? (winScroll / height) * 100 : 0;
      if (progressBar) progressBar.style.width = scrolled + '%';

      if (btt) {
        if (winScroll > 300) btt.classList.add('show');
        else btt.classList.remove('show');
      }
    }, { passive: true });

    if (btt) {
      btt.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Search is a same-origin, static index; no external service or user input injection.
    var searchModal = document.getElementById('searchModal');
    var modalInput = document.getElementById('modalSearchInput');
    var modalResults = document.getElementById('modalSearchResults');
    var searchClose = document.getElementById('searchClose');
    var sidebarSearch = document.querySelector('.sidebar-search');
    var returnFocus, index = null, loading = false, loadFailed = false;
    function searchStatus(message) {
      modalResults.replaceChildren();
      var p = document.createElement('p');
      p.className = 'search-status';
      p.textContent = message;
      modalResults.appendChild(p);
    }
    function showResults() {
      if (!index) {
        searchStatus(loadFailed ? '검색 자료를 불러오지 못했습니다. 창을 닫고 다시 열어 주세요.' : '검색 자료를 불러오는 중입니다.');
        return;
      }
      var query = modalInput.value.trim().toLowerCase();
      if (!query) { searchStatus('검색어를 입력하세요.'); return; }
      var tokens = query.split(/\s+/);
      var matched = index.filter(function(row) {
        var haystack = [row.title, row.category, row.tags, row.excerpt].join(' ').toLowerCase();
        return tokens.every(function(token) { return haystack.includes(token); });
      });
      modalResults.replaceChildren();
      if (!matched.length) { searchStatus('결과를 찾을 수 없습니다.'); return; }
      matched.slice(0, 50).forEach(function(row) {
        var link = document.createElement('a');
        link.className = 'search-result-item';
        link.href = row.url;
        var title = document.createElement('span');
        title.className = 'search-result-title';
        title.textContent = row.title;
        var meta = document.createElement('span');
        meta.className = 'search-result-meta';
        meta.textContent = [row.category, row.date].filter(Boolean).join(' · ');
        link.append(title, meta);
        link.addEventListener('click', function() {
          closeSearch();
          if (sidebar && sidebar.classList.contains('open')) toggleSidebar();
        });
        modalResults.appendChild(link);
      });
    }
    function fetchIndex() {
      if (index || loading) return;
      loading = true; loadFailed = false;
      fetch(baseurl + '/search.json').then(function(response) {
        if (!response.ok) throw new Error('index unavailable');
        return response.json();
      }).then(function(rows) {
        if (!Array.isArray(rows)) throw new Error('invalid index');
        index = rows.filter(function(row) {
          if (!row || typeof row.title !== 'string' || typeof row.url !== 'string') return false;
          try {
            var target = new URL(row.url, location.origin);
            return target.origin === location.origin && target.pathname.startsWith(baseurl + '/');
          } catch (_) { return false; }
        });
      }).catch(function() { loadFailed = true; }).finally(function() {
        loading = false; showResults();
      });
    }
    function openSearch() {
      if (!searchModal || searchModal.classList.contains('open')) return;
      returnFocus = document.activeElement;
      searchModal.classList.add('open');
      sidebarSearch.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      fetchIndex(); showResults(); modalInput.focus();
    }
    function closeSearch() {
      if (!searchModal) return;
      searchModal.classList.remove('open');
      sidebarSearch.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (returnFocus && returnFocus.focus) returnFocus.focus();
    }
    if (sidebarSearch) sidebarSearch.addEventListener('click', openSearch);
    if (searchClose) searchClose.addEventListener('click', closeSearch);
    if (modalInput) modalInput.addEventListener('input', showResults);
    if (searchModal) {
      searchModal.addEventListener('click', function(e) {
        if (e.target === searchModal) closeSearch();
      });
      searchModal.addEventListener('keydown', function(e) {
        var links = Array.from(modalResults.querySelectorAll('a'));
        var focus = document.activeElement;
        var i = links.indexOf(focus);
        if (e.key === 'ArrowDown' && links.length) {
          e.preventDefault(); links[(i + 1) % links.length].focus();
        } else if (e.key === 'ArrowUp' && links.length) {
          e.preventDefault(); (i <= 0 ? modalInput : links[i - 1]).focus();
        } else if (e.key === 'Enter' && focus === modalInput && links.length) {
          e.preventDefault(); links[0].click();
        } else if (e.key === 'Tab') {
          var focusables = [modalInput, searchClose].concat(links);
          var pos = focusables.indexOf(focus);
          if (e.shiftKey && pos <= 0) { e.preventDefault(); focusables[focusables.length - 1].focus(); }
          else if (!e.shiftKey && pos === focusables.length - 1) { e.preventDefault(); modalInput.focus(); }
        }
      });
    }
    document.addEventListener('keydown', function(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); openSearch();
      } else if (e.key === 'Escape') {
        if (searchModal && searchModal.classList.contains('open')) closeSearch();
        else if (sidebar && sidebar.classList.contains('open')) toggleSidebar();
      }
    });

    // CSP allows only same-origin external scripts. TOC and glossary must live here.
    var content = document.querySelector('article .post-content');
    var tocList = document.getElementById('tocList');
    var postToc = document.getElementById('postToc');
    if (content && tocList && postToc) {
      var headers = Array.from(content.querySelectorAll('h2,h3'));
      if (headers.length > 1) {
        postToc.style.display = 'block';
        headers.forEach(function(header, n) {
          var id = header.id || 'header-' + n;
          header.id = id;
          var li = document.createElement('li');
          li.className = 'toc-' + header.tagName.toLowerCase();
          var a = document.createElement('a');
          a.href = '#' + id;
          a.textContent = header.textContent;
          li.appendChild(a); tocList.appendChild(li);
        });
        if (typeof IntersectionObserver === 'function') {
          var observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
              if (entry.isIntersecting) tocList.querySelectorAll('a').forEach(function(link) {
                link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
              });
            });
          }, {rootMargin: '-10% 0px -80% 0px'});
          headers.forEach(function(header) { observer.observe(header); });
        }
      }
    }
    var glossarySearch = document.getElementById('glossarySearch');
    if (glossarySearch) {
      var catButtons = Array.from(document.querySelectorAll('.glossary-cat-btn'));
      var cards = Array.from(document.querySelectorAll('.glossary-card'));
      var noResults = document.getElementById('noResults');
      var currentCategory = 'all';
      function filterCards() {
        var query = glossarySearch.value.trim().toLowerCase();
        var count = 0;
        cards.forEach(function(card) {
          var match = (currentCategory === 'all' || card.dataset.category === currentCategory) &&
            (!query || [card.dataset.term, card.dataset.en, card.dataset.desc].join(' ').includes(query));
          card.style.display = match ? 'flex' : 'none';
          if (match) count++;
        });
        noResults.style.display = count ? 'none' : 'block';
      }
      glossarySearch.addEventListener('input', filterCards);
      catButtons.forEach(function(btn) {
        btn.setAttribute('aria-pressed', btn.dataset.category === currentCategory);
        btn.addEventListener('click', function() {
          currentCategory = btn.dataset.category;
          catButtons.forEach(function(b) {
            var active = b === btn;
            b.classList.toggle('active', active);
            b.setAttribute('aria-pressed', active);
          });
          filterCards();
        });
      });
      function revealHash() {
        var id;
        try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
        var target = document.getElementById(id);
        if (!target || !cards.includes(target)) return;
        glossarySearch.value = '';
        currentCategory = 'all';
        catButtons.forEach(function(b) {
          var active = b.dataset.category === 'all';
          b.classList.toggle('active', active); b.setAttribute('aria-pressed', active);
        });
        filterCards();
        target.scrollIntoView({block: 'start'});
      }
      window.addEventListener('hashchange', revealHash);
      revealHash();
    }
  });
})();
