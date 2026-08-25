/**
 * Safe Surfing for Kids - Arcade Mini-Games Hub
 * Dino Fossil Scratch Dig, Cosmic Memory Match, Synthesized Piano & Soundboard
 */

class KidGamesArcade {
  constructor() {
    this.activeGame = 'fossil'; // 'fossil' | 'memory' | 'piano'
    this.memoryCards = [];
    this.flippedCards = [];
    this.matchedPairs = 0;
    this.fossilCanvas = null;
    this.fossilCtx = null;
    this.isScratching = false;
  }

  open(gameName = 'fossil') {
    const modal = document.getElementById('arcade-modal');
    if (!modal) return;
    modal.classList.add('open');
    this.activeGame = gameName;
    this.renderArcade();
    if (window.soundManager) window.soundManager.playPop();
  }

  close() {
    const modal = document.getElementById('arcade-modal');
    if (modal) modal.classList.remove('open');
  }

  switchGame(name) {
    this.activeGame = name;
    this.renderArcade();
    if (window.soundManager) window.soundManager.playPop();
  }

  renderArcade() {
    const tabsContainer = document.getElementById('arcade-tabs');
    const stageContainer = document.getElementById('arcade-stage');
    if (!tabsContainer || !stageContainer) return;

    tabsContainer.innerHTML = `
      <button type="button" class="kid-tab-btn ${this.activeGame === 'fossil' ? 'active' : ''}" onclick="window.kidGames.switchGame('fossil')">
        <span>🦕</span> Dino Fossil Dig
      </button>
      <button type="button" class="kid-tab-btn ${this.activeGame === 'memory' ? 'active' : ''}" onclick="window.kidGames.switchGame('memory')">
        <span>🚀</span> Cosmic Memory Match
      </button>
      <button type="button" class="kid-tab-btn ${this.activeGame === 'piano' ? 'active' : ''}" onclick="window.kidGames.switchGame('piano')">
        <span>🎹</span> Soundboard & Piano
      </button>
    `;

    if (this.activeGame === 'fossil') {
      this.renderFossilGame(stageContainer);
    } else if (this.activeGame === 'memory') {
      this.renderMemoryGame(stageContainer);
    } else if (this.activeGame === 'piano') {
      this.renderPianoGame(stageContainer);
    }
  }

  /* -------------------------------------------------------------
     1. DINO FOSSIL SCRATCH DIG GAME
  ------------------------------------------------------------- */
  renderFossilGame(container) {
    container.innerHTML = `
      <div style="text-align:center; margin-bottom:16px;">
        <h3 style="font-family:var(--font-display); font-size:22px; color:var(--primary);">⛏️ Excavate the Golden T-Rex Fossil!</h3>
        <p style="font-size:14px; color:var(--text-muted);">Scratch away the rock and dirt layer to reveal the ancient skeleton.</p>
      </div>

      <div class="fossil-dig-container">
        <div class="fossil-reward-layer">
          <div>🦖🦴</div>
          <div style="font-family:var(--font-display); font-size:20px; font-weight:700; color:#8C5B00; margin-top:8px;">
            Golden T-Rex Unearthed!
          </div>
        </div>
        <canvas id="fossil-canvas" class="fossil-scratch-canvas"></canvas>
      </div>

      <div style="text-align:center; margin-top:16px;">
        <button type="button" class="quick-pill" style="margin:0 auto;" onclick="window.kidGames.resetFossilGame()">
          🔄 Cover with Dirt & Dig Again
        </button>
      </div>
    `;

    setTimeout(() => this.initFossilCanvas(), 100);
  }

  initFossilCanvas() {
    this.fossilCanvas = document.getElementById('fossil-canvas');
    if (!this.fossilCanvas) return;
    this.fossilCtx = this.fossilCanvas.getContext('2d');

    const rect = this.fossilCanvas.getBoundingClientRect();
    this.fossilCanvas.width = rect.width;
    this.fossilCanvas.height = rect.height;

    // Fill with dirt/rock texture
    this.fossilCtx.fillStyle = '#785A3C';
    this.fossilCtx.fillRect(0, 0, this.fossilCanvas.width, this.fossilCanvas.height);

    // Add rock speckles
    this.fossilCtx.fillStyle = '#5A4228';
    for (let i = 0; i < 400; i++) {
      const rx = Math.random() * this.fossilCanvas.width;
      const ry = Math.random() * this.fossilCanvas.height;
      this.fossilCtx.fillRect(rx, ry, 4, 4);
    }

    // Scratch events
    const scratch = (e) => {
      if (!this.isScratching) return;
      const r = this.fossilCanvas.getBoundingClientRect();
      const x = (e.clientX || (e.touches && e.touches[0].clientX)) - r.left;
      const y = (e.clientY || (e.touches && e.touches[0].clientY)) - r.top;

      this.fossilCtx.globalCompositeOperation = 'destination-out';
      this.fossilCtx.beginPath();
      this.fossilCtx.arc(x, y, 32, 0, Math.PI * 2);
      this.fossilCtx.fill();

      if (window.soundManager) window.soundManager.playPop();
    };

    this.fossilCanvas.onmousedown = () => { this.isScratching = true; };
    window.onmouseup = () => { this.isScratching = false; };
    this.fossilCanvas.onmousemove = scratch;

    this.fossilCanvas.ontouchstart = (e) => { e.preventDefault(); this.isScratching = true; };
    this.fossilCanvas.ontouchend = () => { this.isScratching = false; };
    this.fossilCanvas.ontouchmove = (e) => { e.preventDefault(); scratch(e); };
  }

  resetFossilGame() {
    this.initFossilCanvas();
    if (window.soundManager) window.soundManager.playPop();
  }

  /* -------------------------------------------------------------
     2. COSMIC MEMORY MATCH
  ------------------------------------------------------------- */
  renderMemoryGame(container) {
    const emojis = ['🚀', '🪐', '🦕', '⭐', '🐱', '🌈'];
    const deck = [...emojis, ...emojis].sort(() => 0.5 - Math.random());
    this.memoryCards = deck;
    this.flippedCards = [];
    this.matchedPairs = 0;

    container.innerHTML = `
      <div style="text-align:center; margin-bottom:16px;">
        <h3 style="font-family:var(--font-display); font-size:22px; color:var(--secondary);">✨ Match the Cosmic Pairs!</h3>
        <p style="font-size:14px; color:var(--text-muted);">Flip two cards to find matching space friends.</p>
      </div>

      <div class="memory-grid" id="memory-grid">
        ${deck.map((emoji, idx) => `
          <div class="memory-card" id="mem-card-${idx}" onclick="window.kidGames.flipCard(${idx})">
            ❓
          </div>
        `).join('')}
      </div>

      <div style="text-align:center; margin-top:16px;">
        <button type="button" class="quick-pill" style="margin:0 auto;" onclick="window.kidGames.renderMemoryGame(document.getElementById('arcade-stage'))">
          🔄 New Game
        </button>
      </div>
    `;
  }

  flipCard(idx) {
    if (this.flippedCards.length >= 2) return;
    const cardEl = document.getElementById(`mem-card-${idx}`);
    if (!cardEl || cardEl.classList.contains('flipped') || cardEl.classList.contains('matched')) return;

    cardEl.classList.add('flipped');
    cardEl.textContent = this.memoryCards[idx];
    this.flippedCards.push({ idx, emoji: this.memoryCards[idx], el: cardEl });
    if (window.soundManager) window.soundManager.playBoop();

    if (this.flippedCards.length === 2) {
      const [c1, c2] = this.flippedCards;
      if (c1.emoji === c2.emoji) {
        c1.el.classList.add('matched');
        c2.el.classList.add('matched');
        this.matchedPairs++;
        this.flippedCards = [];
        if (window.soundManager) window.soundManager.playFanfare();
        if (window.stickerBook) window.stickerBook.addStars(2);

        if (this.matchedPairs === 6) {
          setTimeout(() => {
            alert('🎉 You matched all the cosmic pairs! +10 Stars Awarded!');
            if (window.stickerBook) window.stickerBook.addStars(10);
          }, 400);
        }
      } else {
        setTimeout(() => {
          c1.el.classList.remove('flipped');
          c1.el.textContent = '❓';
          c2.el.classList.remove('flipped');
          c2.el.textContent = '❓';
          this.flippedCards = [];
        }, 900);
      }
    }
  }

  /* -------------------------------------------------------------
     3. SYNTHESIZED PIANO & ANIMAL SOUNDBOARD
  ------------------------------------------------------------- */
  renderPianoGame(container) {
    const keys = [
      { note: 'Do', freq: 261.63, label: 'C' },
      { note: 'Re', freq: 293.66, label: 'D' },
      { note: 'Mi', freq: 329.63, label: 'E' },
      { note: 'Fa', freq: 349.23, label: 'F' },
      { note: 'So', freq: 392.00, label: 'G' },
      { note: 'La', freq: 440.00, label: 'A' },
      { note: 'Ti', freq: 493.88, label: 'B' },
      { note: 'Do', freq: 523.25, label: 'C5' }
    ];

    container.innerHTML = `
      <div style="text-align:center; margin-bottom:14px;">
        <h3 style="font-family:var(--font-display); font-size:22px; color:var(--primary);">🎹 Kid Keyboard & Animal Sounds</h3>
        <p style="font-size:14px; color:var(--text-muted);">Press keys to play musical tunes or tap animals to hear their sounds!</p>
      </div>

      <!-- Piano Keys -->
      <div class="piano-keyboard-row">
        ${keys.map((k, idx) => `
          <button type="button" class="piano-key" id="piano-key-${idx}" onclick="window.kidGames.playPianoNote(${k.freq}, this)">
            <span style="font-size:11px; color:#A09BAA;">${k.label}</span>
            <span>${k.note}</span>
          </button>
        `).join('')}
      </div>

      <!-- Animal Soundboard -->
      <div style="margin-top:24px;">
        <h4 style="font-family:var(--font-display); text-align:center; margin-bottom:12px; color:var(--secondary);">🐾 Animal Soundboard:</h4>
        <div class="animal-sound-row">
          <button type="button" class="animal-sound-btn" onclick="window.kidGames.playAnimalSound('lion')">🦁 Roar</button>
          <button type="button" class="animal-sound-btn" onclick="window.kidGames.playAnimalSound('elephant')">🐘 Trumpet</button>
          <button type="button" class="animal-sound-btn" onclick="window.kidGames.playAnimalSound('dolphin')">🐬 Click</button>
          <button type="button" class="animal-sound-btn" onclick="window.kidGames.playAnimalSound('dino')">🦖 T-Rex</button>
          <button type="button" class="animal-sound-btn" onclick="window.kidGames.playAnimalSound('frog')">🐸 Ribbit</button>
          <button type="button" class="animal-sound-btn" onclick="window.kidGames.playAnimalSound('bird')">🦜 Chirp</button>
        </div>
      </div>
    `;
  }

  playPianoNote(freq, btnEl) {
    if (window.soundManager) {
      window.soundManager.init();
      if (window.soundManager.audioCtx) {
        const osc = window.soundManager.audioCtx.createOscillator();
        const gain = window.soundManager.audioCtx.createGain();
        const now = window.soundManager.audioCtx.currentTime;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

        osc.connect(gain);
        gain.connect(window.soundManager.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.65);
      }
    }

    if (btnEl) {
      btnEl.classList.add('playing');
      setTimeout(() => btnEl.classList.remove('playing'), 200);
    }
  }

  playAnimalSound(type) {
    if (window.soundManager) {
      window.soundManager.init();
      if (window.soundManager.audioCtx) {
        const ctx = window.soundManager.audioCtx;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        if (type === 'lion' || type === 'dino') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(160, now);
          osc.frequency.exponentialRampToValueAtTime(55, now + 0.5);
          gain.gain.setValueAtTime(0.35, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
        } else if (type === 'elephant') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.linearRampToValueAtTime(650, now + 0.4);
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
        } else if (type === 'bird' || type === 'dolphin') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(800, now);
          osc.frequency.exponentialRampToValueAtTime(1400, now + 0.15);
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        } else { // frog
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(110, now);
          osc.frequency.linearRampToValueAtTime(90, now + 0.2);
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
        }

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.6);
      }
    }
  }
}

window.kidGames = new KidGamesArcade();
