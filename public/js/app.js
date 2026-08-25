/**
 * Safe Surfing for Kids - Master Application Controller
 * YouTube Kids Edition with 25 Drawings, 10 Storybooks, 15 Curiosity Questions,
 * Curiosity Mystery Wheel, and Zero External 404s/Redirects!
 */

class KidsPortalApp {
  constructor() {
    this.ageGroup = localStorage.getItem('kids_age_group') || 'younger';
    this.currentTheme = localStorage.getItem('kids_theme') || 'candy-forest';
    this.currentCategory = 'all';
    this.currentQuery = '';
    this.categories = [];
    
    // Screen timer
    this.sessionStartTime = Date.now();
    this.timeLimitMinutes = 30;
    this.timerInterval = null;

    // Theme list for cycling
    this.themes = ['candy-forest', 'cosmic-galaxy', 'sunshine-meadow', 'deep-ocean'];
  }

  async init() {
    this.applyTheme(this.currentTheme);
    this.setupEventListeners();
    this.startScreenTimer();

    // Initialize sub-managers
    if (window.doodlePad) window.doodlePad.init();
    if (window.coloringStudio) await window.coloringStudio.init();
    if (window.wonderBox) await window.wonderBox.init();
    if (window.storyReader) await window.storyReader.init();
    if (window.stickerBook) window.stickerBook.updateStarsUI();

    // Fetch categories and explore feed
    await this.fetchCategories();
    await this.loadExploreFeed();
  }

  /* -------------------------------------------------------------
     THEMES & UI STATE
  ------------------------------------------------------------- */
  applyTheme(themeName) {
    if (!this.themes.includes(themeName)) themeName = 'candy-forest';
    document.body.setAttribute('data-theme', themeName);
    this.currentTheme = themeName;
    localStorage.setItem('kids_theme', themeName);

    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      const icons = {
        'candy-forest': '🍭',
        'cosmic-galaxy': '🌌',
        'sunshine-meadow': '🌻',
        'deep-ocean': '🌊'
      };
      themeBtn.textContent = icons[themeName] || '🎨';
    }
  }

  cycleTheme() {
    const nextIdx = (this.themes.indexOf(this.currentTheme) + 1) % this.themes.length;
    this.applyTheme(this.themes[nextIdx]);
    if (window.soundManager) window.soundManager.playPop();
  }

  setAgeGroup(group) {
    if (['preschool', 'younger', 'older'].includes(group)) {
      this.ageGroup = group;
      localStorage.setItem('kids_age_group', group);

      document.querySelectorAll('.age-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-age') === group);
      });

      if (window.soundManager) window.soundManager.playChime();
      
      // Refresh current feed or search
      if (this.currentQuery) {
        this.performSearch(this.currentQuery);
      } else {
        this.loadExploreFeed();
      }
    }
  }

  /* -------------------------------------------------------------
     SCREEN TIME SESSION LIMITER
  ------------------------------------------------------------- */
  startScreenTimer() {
    fetch('/api/parent/settings')
      .then(res => res.json())
      .then(data => {
        if (data && typeof data.screenTimeLimitMinutes === 'number') {
          this.timeLimitMinutes = data.screenTimeLimitMinutes;
        }
      })
      .catch(() => {});

    if (this.timerInterval) clearInterval(this.timerInterval);

    this.timerInterval = setInterval(() => {
      if (this.timeLimitMinutes <= 0) return;

      const elapsedMs = Date.now() - this.sessionStartTime;
      const elapsedMinutes = elapsedMs / (1000 * 60);

      if (elapsedMinutes >= this.timeLimitMinutes) {
        this.triggerBedtimeScreen();
      }
    }, 15000);
  }

  updateScreenTimerLimit(newLimitMinutes) {
    this.timeLimitMinutes = newLimitMinutes;
    this.sessionStartTime = Date.now();
    const overlay = document.getElementById('bedtime-overlay');
    if (overlay) overlay.classList.remove('active');
  }

  triggerBedtimeScreen() {
    const overlay = document.getElementById('bedtime-overlay');
    if (overlay) {
      overlay.classList.add('active');
      if (window.soundManager) window.soundManager.playOops();
    }
  }

  dismissBedtimeScreen() {
    const overlay = document.getElementById('bedtime-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      this.sessionStartTime = Date.now();
    }
  }

  /* -------------------------------------------------------------
     DATA FETCHING & RENDERING
  ------------------------------------------------------------- */
  async fetchCategories() {
    try {
      const res = await fetch('/api/categories');
      this.categories = await res.json();
      this.renderCategoryPills();
    } catch (e) {
      console.warn('Failed to load categories:', e);
    }
  }

  renderCategoryPills() {
    const container = document.getElementById('categories-container');
    if (!container) return;

    let html = `
      <button type="button" class="category-card-pill ${this.currentCategory === 'all' ? 'active' : ''}" data-cat="all">
        <span class="category-icon">🌟</span>
        <span>All Adventures</span>
      </button>
    `;

    this.categories.forEach(cat => {
      const isActive = this.currentCategory === cat.id ? 'active' : '';
      html += `
        <button type="button" class="category-card-pill ${isActive}" data-cat="${cat.id}" style="--cat-color: ${cat.color};">
          <span class="category-icon">${cat.icon}</span>
          <span>${cat.name}</span>
        </button>
      `;
    });

    container.innerHTML = html;

    container.querySelectorAll('.category-card-pill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const catId = btn.getAttribute('data-cat');
        this.selectCategory(catId);
      });
    });
  }

  selectCategory(catId) {
    this.currentCategory = catId;
    this.renderCategoryPills();
    if (window.soundManager) window.soundManager.playPop();

    if (this.currentQuery) {
      this.performSearch(this.currentQuery);
    } else {
      this.loadExploreFeed();
    }
  }

  async loadExploreFeed() {
    const resultsContainer = document.getElementById('results-container');
    const blockedContainer = document.getElementById('blocked-container');
    if (blockedContainer) blockedContainer.style.display = 'none';
    if (!resultsContainer) return;

    resultsContainer.innerHTML = `
      <div style="text-align:center; padding:40px;">
        <div style="font-size:36px; animation:spinSlow 2s infinite;">🎡</div>
        <p style="font-family:var(--font-display); font-size:18px; color:var(--text-muted); margin-top:10px;">Loading fun kid adventures...</p>
      </div>
    `;

    try {
      const res = await fetch(`/api/explore?ageGroup=${this.ageGroup}&category=${this.currentCategory}`);
      const feed = await res.json();
      this.renderExploreFeed(feed);
    } catch (e) {
      console.warn('Explore feed error:', e);
    }
  }

  renderExploreFeed(feed) {
    const container = document.getElementById('results-container');
    if (!container) return;

    let html = '';

    // Curiosity Mystery Wheel Hero Card
    html += `
      <div class="trivia-banner" style="background:linear-gradient(135deg, #FFE6EC, #FFF2E2); border:2px dashed var(--accent); cursor:pointer;" onclick="window.curiosityWheel.open()">
        <div class="trivia-icon" style="animation:spinSlow 12s infinite linear;">🎡</div>
        <div class="trivia-content">
          <div class="trivia-topic" style="color:#B27000;">✨ Interactive Wonder Game</div>
          <div class="trivia-fact">Spin the <strong>Curiosity Wheel of Wonder</strong> to win mystery quests, riddles, and bonus stars!</div>
        </div>
        <button type="button" class="submit-search-btn" style="background:var(--accent); color:#2C2738;" onclick="event.stopPropagation(); window.curiosityWheel.open()">
          <span>SPIN WHEEL!</span> 🎯
        </button>
      </div>
    `;

    // Trivia Banner
    if (feed.dailyTrivia) {
      html += `
        <div class="trivia-banner">
          <div class="trivia-icon">${feed.dailyTrivia.icon || '💡'}</div>
          <div class="trivia-content">
            <div class="trivia-topic">${feed.dailyTrivia.topic}</div>
            <div class="trivia-fact">${feed.dailyTrivia.fact}</div>
          </div>
          <button type="button" class="icon-btn card-listen-btn" title="Listen" onclick="window.speechManager.speakText('${feed.dailyTrivia.fact.replace(/'/g, "\\'")}')">
            🔊
          </button>
        </div>
      `;
    }

    // Trending Safe Videos Section
    if (feed.trendingVideos && feed.trendingVideos.length > 0) {
      html += `
        <div class="section-header">
          <h2 class="section-title"><span>🎬</span> Popular Video Adventures</h2>
        </div>
        <div class="results-grid" style="margin-bottom: 36px;">
          ${feed.trendingVideos.map(v => this.buildMediaCard(v, 'video')).join('')}
        </div>
      `;
    }

    // In-App Interactive Discovery Labs & Guides
    if (feed.interactiveActivities && feed.interactiveActivities.length > 0) {
      html += `
        <div class="section-header">
          <h2 class="section-title"><span>🧪</span> In-App Science Labs & Interactive Guides</h2>
        </div>
        <div class="results-grid">
          ${feed.interactiveActivities.map(a => this.buildMediaCard(a, a.type || 'article')).join('')}
        </div>
      `;
    }

    container.innerHTML = html;
    this.attachCardEventListeners();
  }

  /* -------------------------------------------------------------
     SEARCH EXECUTION & RENDERING
  ------------------------------------------------------------- */
  async performSearch(rawQuery) {
    const query = (rawQuery || '').trim();
    const searchInput = document.getElementById('search-input');
    const clearBtn = document.getElementById('search-clear-btn');
    const blockedContainer = document.getElementById('blocked-container');
    const resultsContainer = document.getElementById('results-container');

    if (searchInput) searchInput.value = query;
    if (clearBtn) clearBtn.style.display = query ? 'flex' : 'none';
    this.currentQuery = query;

    if (!query) {
      this.loadExploreFeed();
      return;
    }

    resultsContainer.innerHTML = `
      <div style="text-align:center; padding:40px;">
        <div style="font-size:36px; animation:spinSlow 1.5s infinite;">🔍</div>
        <p style="font-family:var(--font-display); font-size:18px; color:var(--text-muted); margin-top:10px;">Searching safe kid adventures...</p>
      </div>
    `;

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          ageGroup: this.ageGroup,
          category: this.currentCategory
        })
      });

      const data = await res.json();

      if (!data.safe) {
        if (window.soundManager) window.soundManager.playOops();
        this.renderBlockedScreen(data);
        return;
      }

      if (blockedContainer) blockedContainer.style.display = 'none';
      if (window.soundManager) window.soundManager.playChime();
      this.renderSearchResults(data);

    } catch (e) {
      console.error('Search error:', e);
      resultsContainer.innerHTML = `
        <div style="text-align:center; padding:40px;">
          <p style="font-family:var(--font-display); color:var(--primary); font-size:18px;">Oops! Could not connect to safe search. Please retry!</p>
        </div>
      `;
    }
  }

  renderBlockedScreen(data) {
    const resultsContainer = document.getElementById('results-container');
    const blockedContainer = document.getElementById('blocked-container');
    if (!blockedContainer) return;

    if (resultsContainer) resultsContainer.innerHTML = '';
    blockedContainer.style.display = 'block';

    const reasonText = data.reason || 'This search contains restricted content';
    const alternatives = data.positiveAlternatives || [];

    blockedContainer.innerHTML = `
      <div class="blocked-safe-container">
        <div class="mascot-shield-avatar">🛡️</div>
        <h2 class="blocked-title">Let's Try a Fun & Safe Adventure!</h2>
        <p class="blocked-subtitle">Captain Safety protected this search (${reasonText}). Check out these super fun safe things to explore:</p>

        <div class="positive-alternatives-title">✨ Recommended Kid Adventures:</div>
        <div class="alternatives-grid">
          ${alternatives.map(alt => `
            <div class="alternative-card" onclick="window.app.performSearch('${alt.text.replace(/'/g, "\\'")}')">
              <span class="alternative-icon">${alt.icon || '🚀'}</span>
              <span>${alt.text}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  renderSearchResults(data) {
    const container = document.getElementById('results-container');
    if (!container) return;

    let html = '';

    if (data.didYouMean && data.didYouMean.toLowerCase() !== data.query.toLowerCase()) {
      html += `
        <div style="background:var(--secondary-light); border:2px solid var(--secondary); border-radius:var(--radius-pill); padding:10px 20px; margin-bottom:20px; display:inline-flex; align-items:center; gap:8px; cursor:pointer;" onclick="window.app.performSearch('${data.didYouMean.replace(/'/g, "\\'")}')">
          <span style="font-size:18px;">✨</span>
          <span style="font-family:var(--font-display); font-size:15px; font-weight:700; color:var(--secondary);">
            Did you mean: <u style="text-decoration-thickness: 2px;">${data.didYouMean}</u>?
          </span>
        </div>
      `;
    }

    if (!data.results || data.results.length === 0) {
      html += `
        <div style="text-align:center; padding:50px 20px; max-width:500px; margin:0 auto;">
          <div style="font-size:60px; margin-bottom:12px;">🎈</div>
          <h3 style="font-family:var(--font-display); font-size:24px; color:var(--text-main); margin-bottom:8px;">No Results Found</h3>
          <p style="color:var(--text-muted); font-size:15px; margin-bottom:20px;">Try searching for something exciting like "Dinosaur", "Planets", "Cartoons", or "Volcano"!</p>
          <button type="button" class="submit-search-btn" style="margin:0 auto;" onclick="window.app.exploreRandom()">
            <span>🎲 Surprise Me!</span>
          </button>
        </div>
      `;
    } else {
      html += `
        <div class="section-header">
          <h2 class="section-title">
            <span>🔍</span> Results for "${data.query}" 
            <span style="font-size:14px; font-weight:600; color:var(--text-muted); margin-left:8px;">(${data.totalResults} safe items)</span>
          </h2>
        </div>
        <div class="results-grid">
          ${data.results.map(item => this.buildMediaCard(item, item.contentType || 'article')).join('')}
        </div>
      `;
    }

    container.innerHTML = html;
    this.attachCardEventListeners();
  }

  buildMediaCard(item, type) {
    const isVideo = type === 'video';
    const safeTitle = (item.title || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
    const safeDesc = (item.description || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
    
    // Use SVG thumbnail if provided, or generated fallback
    const thumbnail = item.thumbnail || this.generateSafeCardSVG(item.title, item.category);

    return `
      <div class="media-card" data-id="${item.id}" data-type="${type}" data-video-id="${item.youtubeId || ''}" data-title="${safeTitle}" data-desc="${safeDesc}">
        <div class="card-thumbnail-wrapper">
          <img src="${thumbnail}" alt="${safeTitle}" class="card-thumbnail" loading="lazy" onerror="this.src='${this.generateSafeCardSVG(item.title, item.category)}'">
          ${isVideo ? `
            <div class="card-play-overlay">
              <div class="play-circle-icon">▶</div>
            </div>
            ${item.duration ? `<div class="card-duration-badge">⏱ ${item.duration}</div>` : ''}
          ` : `
            <div class="card-play-overlay">
              <div class="play-circle-icon" style="background:var(--secondary);">🧪</div>
            </div>
          `}
          <div class="card-badge-top">${item.badge || '✨ Kid Safe'}</div>
        </div>
        <div class="card-body">
          <div>
            <h3 class="card-title">${item.title}</h3>
            <p class="card-description">${item.description}</p>
          </div>
          <div class="card-footer">
            <span class="card-channel">${isVideo ? `📺 ${item.channel || 'Kid Tube'}` : `🧪 In-App Interactive Lab`}</span>
            <button type="button" class="card-listen-btn" title="Read aloud" onclick="event.stopPropagation(); window.speechManager.speakText('${safeTitle}')">
              🔊
            </button>
          </div>
        </div>
      </div>
    `;
  }

  generateSafeCardSVG(title = 'Kid Adventure', category = 'science') {
    const catGradients = {
      science: ['%237952FC', '%234F46E5', '🚀'],
      animals: ['%2300C389', '%23059669', '🦕'],
      cartoons: ['%23FF4B72', '%23E11D48', '📺'],
      math_coding: ['%233B82F6', '%231D4ED8', '💻'],
      crafts: ['%23FF8A00', '%23D97706', '🎨'],
      stories: ['%239C27B0', '%237C3AED', '📚'],
      music: ['%23EC4899', '%23BE185D', '🎵'],
      games: ['%2300B4D8', '%230891B2', '🧩']
    };

    const [c1, c2, icon] = catGradients[category] || ['%237952FC', '%23FF4B72', '✨'];
    const shortTitle = title.length > 24 ? title.substring(0, 24) + '...' : title;

    return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='225' viewBox='0 0 400 225'><defs><linearGradient id='bg' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='${c1}'/><stop offset='100%' stop-color='${c2}'/></linearGradient></defs><rect width='100%' height='100%' fill='url(%23bg)'/><text x='50%' y='45%' font-size='60' text-anchor='middle' dominant-baseline='central'>${icon}</text><text x='50%' y='80%' font-size='17' font-family='sans-serif' font-weight='bold' fill='white' text-anchor='middle'>${encodeURIComponent(shortTitle)}</text></svg>`;
  }

  attachCardEventListeners() {
    document.querySelectorAll('.media-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-id');
        const type = card.getAttribute('data-type');
        const videoId = card.getAttribute('data-video-id');
        const title = card.getAttribute('data-title');
        const desc = card.getAttribute('data-desc');

        if (type === 'video' && videoId) {
          this.openVideoPlayerModal(videoId, title, desc);
        } else {
          if (window.interactiveReader) {
            window.interactiveReader.open(id);
          }
        }
      });
    });
  }

  /* -------------------------------------------------------------
     SAFE VIDEO MODAL VIEWER
  ------------------------------------------------------------- */
  openVideoPlayerModal(youtubeId, title, desc) {
    const modal = document.getElementById('video-modal');
    const playerContainer = document.getElementById('video-player-embed');
    const titleElem = document.getElementById('video-modal-title');
    const descElem = document.getElementById('video-modal-desc');

    if (!modal || !playerContainer) return;

    playerContainer.innerHTML = `
      <iframe 
        src="https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3" 
        title="${title}" 
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
        allowfullscreen>
      </iframe>
    `;

    if (titleElem) titleElem.textContent = title;
    if (descElem) descElem.textContent = desc;

    modal.classList.add('open');
    if (window.soundManager) window.soundManager.playPop();
  }

  closeVideoModal() {
    const modal = document.getElementById('video-modal');
    const playerContainer = document.getElementById('video-player-embed');
    if (playerContainer) playerContainer.innerHTML = '';
    if (modal) modal.classList.remove('open');
    if (window.speechManager) window.speechManager.stopSpeaking();
  }

  /* -------------------------------------------------------------
     SURPRISE EXPLORATION
  ------------------------------------------------------------- */
  exploreRandom() {
    const funTopics = [
      "Dinosaur T-Rex", "Volcano Eruption", "Space Planets", "Pikachu Drawing",
      "Baby Animals", "Numberblocks", "Bluey", "Deep Ocean Whales", "Magic Science Experiments"
    ];
    const picked = funTopics[Math.floor(Math.random() * funTopics.length)];
    if (window.soundManager) window.soundManager.playFanfare();
    this.performSearch(picked);
  }

  /* -------------------------------------------------------------
     VOICE SEARCH HOOK
  ------------------------------------------------------------- */
  triggerVoiceSearch() {
    const voiceBtn = document.getElementById('voice-search-btn');
    if (!voiceBtn) return;

    if (window.speechManager.isListening) {
      window.speechManager.stopListening();
      voiceBtn.classList.remove('listening');
      return;
    }

    voiceBtn.classList.add('listening');

    window.speechManager.startListening(
      (transcript) => {
        voiceBtn.classList.remove('listening');
        if (transcript) {
          this.performSearch(transcript);
        }
      },
      (err) => {
        voiceBtn.classList.remove('listening');
      },
      () => {
        voiceBtn.classList.remove('listening');
      }
    );
  }

  /* -------------------------------------------------------------
     SETUP EVENT LISTENERS
  ------------------------------------------------------------- */
  setupEventListeners() {
    // Brand click -> reset to home
    const brand = document.getElementById('brand-home-btn');
    if (brand) {
      brand.addEventListener('click', () => {
        const searchInput = document.getElementById('search-input');
        if (searchInput) searchInput.value = '';
        this.currentQuery = '';
        this.currentCategory = 'all';
        this.renderCategoryPills();
        this.loadExploreFeed();
        if (window.soundManager) window.soundManager.playPop();
      });
    }

    // Search Input & Submit
    const searchInput = document.getElementById('search-input');
    const searchForm = document.getElementById('search-form');
    const clearBtn = document.getElementById('search-clear-btn');

    if (searchForm) {
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (searchInput) this.performSearch(searchInput.value);
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        if (clearBtn) clearBtn.style.display = e.target.value ? 'flex' : 'none';
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        clearBtn.style.display = 'none';
        this.currentQuery = '';
        this.loadExploreFeed();
        if (window.soundManager) window.soundManager.playPop();
      });
    }

    // Voice search button
    const voiceBtn = document.getElementById('voice-search-btn');
    if (voiceBtn) {
      voiceBtn.addEventListener('click', () => this.triggerVoiceSearch());
    }

    // Theme Toggle
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => this.cycleTheme());
    }

    // Sound Mute Toggle
    const soundBtn = document.getElementById('sound-toggle-btn');
    if (soundBtn) {
      const updateSoundIcon = () => {
        soundBtn.textContent = window.soundManager.isMuted() ? '🔇' : '🔊';
      };
      updateSoundIcon();
      soundBtn.addEventListener('click', () => {
        window.soundManager.toggleMute();
        updateSoundIcon();
      });
    }

    // Age Buttons
    document.querySelectorAll('.age-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const age = btn.getAttribute('data-age');
        this.setAgeGroup(age);
      });
    });

    // Parent Gate Button
    const parentBtn = document.getElementById('parent-gate-open-btn');
    if (parentBtn) {
      parentBtn.addEventListener('click', () => {
        if (window.parentModal) window.parentModal.open();
      });
    }

    // Modal Close Buttons
    document.querySelectorAll('.modal-close-trigger').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.closeVideoModal();
        if (window.interactiveReader) window.interactiveReader.close();
        if (window.coloringStudio) window.coloringStudio.close();
        if (window.kidGames) window.kidGames.close();
        if (window.wonderBox) window.wonderBox.close();
        if (window.storyReader) window.storyReader.close();
        if (window.stickerBook) window.stickerBook.closeStickerModal();
        if (window.curiosityWheel) window.curiosityWheel.close();
        if (window.parentModal) window.parentModal.close();
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new KidsPortalApp();
  window.app.init();
});
