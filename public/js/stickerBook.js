/**
 * Safe Surfing for Kids - Rewards & Sticker Album Manager
 */

class StickerBookManager {
  constructor() {
    this.stars = parseInt(localStorage.getItem('kids_reward_stars') || '15', 10);
    this.stickers = JSON.parse(localStorage.getItem('kids_stickers') || '["⭐", "🦕", "🚀", "🐱", "🌈", "👑", "🧁", "🐬", "🌴", "⚡"]');
    this.placedStickers = JSON.parse(localStorage.getItem('kids_placed_stickers') || '[]');
    this.currentScenery = 'space'; // 'space' | 'ocean' | 'jungle'
  }

  getStars() {
    return this.stars;
  }

  addStars(amount = 5) {
    this.stars += amount;
    localStorage.setItem('kids_reward_stars', this.stars);
    this.updateStarsUI();
    if (window.soundManager) window.soundManager.playFanfare();
  }

  updateStarsUI() {
    document.querySelectorAll('.star-count-display').forEach(el => {
      el.textContent = this.stars;
    });
  }

  openStickerModal() {
    const modal = document.getElementById('sticker-modal');
    if (!modal) return;
    modal.classList.add('open');
    this.renderAlbum();
    if (window.soundManager) window.soundManager.playPop();
  }

  closeStickerModal() {
    const modal = document.getElementById('sticker-modal');
    if (modal) modal.classList.remove('open');
  }

  renderAlbum() {
    const scenery = document.getElementById('sticker-scenery-stage');
    const dock = document.getElementById('sticker-dock-tray');
    if (!scenery || !dock) return;

    // Background themes
    const sceneries = {
      space: 'linear-gradient(180deg, #0B081E 0%, #251845 60%, #00F0FF 100%)',
      ocean: 'linear-gradient(180deg, #0284C7 0%, #0369A1 50%, #0F172A 100%)',
      jungle: 'linear-gradient(180deg, #FEF3C7 0%, #10B981 60%, #064E3B 100%)'
    };

    scenery.style.background = sceneries[this.currentScenery] || sceneries.space;

    // Render placed stickers
    scenery.innerHTML = this.placedStickers.map((item, idx) => `
      <div class="sticker-scenery-item" style="top:${item.top}px; left:${item.left}px;" data-idx="${idx}">
        ${item.emoji}
      </div>
    `).join('');

    // Render dock
    dock.innerHTML = this.stickers.map(emoji => `
      <button type="button" class="sticker-dock-item" onclick="window.stickerBook.placeStickerOnStage('${emoji}')">
        ${emoji}
      </button>
    `).join('');
  }

  setScenery(sceneName) {
    this.currentScenery = sceneName;
    this.renderAlbum();
    if (window.soundManager) window.soundManager.playPop();
  }

  placeStickerOnStage(emoji) {
    const scenery = document.getElementById('sticker-scenery-stage');
    if (!scenery) return;

    const rect = scenery.getBoundingClientRect();
    const top = Math.floor(Math.random() * (rect.height - 80)) + 20;
    const left = Math.floor(Math.random() * (rect.width - 80)) + 20;

    this.placedStickers.push({ emoji, top, left });
    localStorage.setItem('kids_placed_stickers', JSON.stringify(this.placedStickers));
    this.renderAlbum();
    if (window.soundManager) window.soundManager.playPop();
  }

  clearAlbum() {
    this.placedStickers = [];
    localStorage.setItem('kids_placed_stickers', JSON.stringify(this.placedStickers));
    this.renderAlbum();
    if (window.soundManager) window.soundManager.playOops();
  }
}

window.stickerBook = new StickerBookManager();
