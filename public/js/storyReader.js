/**
 * Safe Surfing for Kids - Illustrated Read-Along Bedtime Storybooks
 */

class StoryReaderManager {
  constructor() {
    this.stories = [];
    this.currentStory = null;
    this.currentPageIdx = 0;
  }

  async init() {
    try {
      const res = await fetch('/api/stories');
      this.stories = await res.json();
    } catch (e) {
      console.warn('Stories load error:', e);
    }
  }

  open() {
    const modal = document.getElementById('story-modal');
    if (!modal) return;
    modal.classList.add('open');
    this.renderStoryList();
    if (window.soundManager) window.soundManager.playPop();
  }

  close() {
    const modal = document.getElementById('story-modal');
    if (modal) modal.classList.remove('open');
    if (window.speechManager) window.speechManager.stopSpeaking();
  }

  renderStoryList() {
    const listContainer = document.getElementById('story-list-view');
    const bookContainer = document.getElementById('story-book-view');
    if (!listContainer || !bookContainer) return;

    listContainer.style.display = 'block';
    bookContainer.style.display = 'none';

    listContainer.innerHTML = `
      <div style="text-align:center; margin-bottom:20px;">
        <h3 style="font-family:var(--font-display); font-size:26px; color:var(--primary);">📚 Bedtime Illustrated Storybooks</h3>
        <p style="font-size:15px; color:var(--text-muted);">Pick a storybook to read along with lovely voices and magical sounds!</p>
      </div>

      <div class="results-grid">
        ${this.stories.map(s => `
          <div class="media-card" onclick="window.storyReader.openStory('${s.id}')">
            <div class="card-thumbnail-wrapper" style="background:${s.themeColor || '#7952FC'}; display:flex; align-items:center; justify-content:center;">
              <div style="font-size:72px; padding:30px 0;">${s.coverIcon || '📖'}</div>
              <div class="card-badge-top">${s.badge || '✨ Story'}</div>
            </div>
            <div class="card-body">
              <h4 class="card-title">${s.title}</h4>
              <p class="card-description">${s.pages[0]?.text || ''}</p>
              <div class="card-footer">
                <span class="card-channel">⏱ ${s.readTime || '3 min'}</span>
                <span style="font-family:var(--font-display); font-size:13px; font-weight:700; color:var(--primary);">Read Story ➡️</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  openStory(storyId) {
    const story = this.stories.find(s => s.id === storyId);
    if (!story) return;

    this.currentStory = story;
    this.currentPageIdx = 0;

    const listContainer = document.getElementById('story-list-view');
    const bookContainer = document.getElementById('story-book-view');
    if (!listContainer || !bookContainer) return;

    listContainer.style.display = 'none';
    bookContainer.style.display = 'block';

    this.renderCurrentPage();
  }

  renderCurrentPage() {
    const bookContainer = document.getElementById('story-book-view');
    if (!bookContainer || !this.currentStory) return;

    const page = this.currentStory.pages[this.currentPageIdx];
    const totalPages = this.currentStory.pages.length;

    // Trigger sound cue
    if (page.soundCue && window.soundManager) {
      if (page.soundCue === 'chime') window.soundManager.playChime();
      else if (page.soundCue === 'fanfare') window.soundManager.playFanfare();
      else if (page.soundCue === 'pop') window.soundManager.playPop();
      else if (page.soundCue === 'boop') window.soundManager.playBoop();
    }

    bookContainer.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
        <button type="button" class="quick-pill" onclick="window.storyReader.renderStoryList()">
          ⬅️ Back to Stories
        </button>
        <span style="font-family:var(--font-display); font-weight:700; color:var(--text-muted);">
          Page ${this.currentPageIdx + 1} of ${totalPages}
        </span>
        <button type="button" class="icon-btn" title="Read Page Aloud" onclick="window.speechManager.speakText('${page.text.replace(/'/g, "\\'")}')">
          🔊
        </button>
      </div>

      <div class="storybook-container">
        <div class="storybook-art-page">
          <div style="animation:bounceSlow 3s infinite ease-in-out;">${page.image || '✨'}</div>
        </div>
        <div class="storybook-text-page">
          <h4 style="font-family:var(--font-display); font-size:22px; color:var(--secondary); margin-bottom:12px;">${page.title}</h4>
          <p class="storybook-text-sentence">${page.text}</p>
        </div>
      </div>

      <!-- Turn Page Controls -->
      <div style="display:flex; justify-content:space-between; margin-top:20px;">
        <button type="button" class="submit-search-btn" style="background:#A09BAA;" ${this.currentPageIdx === 0 ? 'disabled style="opacity:0.4; cursor:not-allowed;"' : ''} onclick="window.storyReader.prevPage()">
          ⬅️ Previous Page
        </button>
        <button type="button" class="submit-search-btn" onclick="window.storyReader.nextPage()">
          ${this.currentPageIdx === totalPages - 1 ? 'Finish & Celebrate 🎉' : 'Next Page ➡️'}
        </button>
      </div>
    `;

    // Auto-read page text
    if (window.speechManager) {
      window.speechManager.speakText(page.text);
    }
  }

  nextPage() {
    if (!this.currentStory) return;
    if (this.currentPageIdx < this.currentStory.pages.length - 1) {
      this.currentPageIdx++;
      this.renderCurrentPage();
      if (window.soundManager) window.soundManager.playPop();
    } else {
      // Completed story
      if (window.stickerBook) window.stickerBook.addStars(10);
      alert('🎉 You finished the storybook! +10 Stars added to your Sticker Album!');
      this.renderStoryList();
    }
  }

  prevPage() {
    if (this.currentPageIdx > 0) {
      this.currentPageIdx--;
      this.renderCurrentPage();
      if (window.soundManager) window.soundManager.playPop();
    }
  }
}

window.storyReader = new StoryReaderManager();
