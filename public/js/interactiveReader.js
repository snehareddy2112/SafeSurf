/**
 * Safe Surfing for Kids - In-App Interactive Guide & Simulator Reader
 * Replaces external redirects with fully self-contained kid discovery labs
 */

class InteractiveReaderManager {
  constructor() {
    this.currentContent = null;
  }

  async open(contentId) {
    const modal = document.getElementById('reader-modal');
    if (!modal) return;

    modal.classList.add('open');
    if (window.soundManager) window.soundManager.playPop();

    const body = document.getElementById('reader-modal-body');
    if (body) {
      body.innerHTML = `
        <div style="text-align:center; padding:50px;">
          <div style="font-size:40px; animation:spinSlow 1.5s infinite;">🧪</div>
          <p style="font-family:var(--font-display); font-size:18px; margin-top:10px;">Opening Interactive Discovery Lab...</p>
        </div>
      `;
    }

    try {
      const res = await fetch(`/api/content/${contentId}`);
      if (!res.ok) throw new Error('Content not found');
      this.currentContent = await res.json();
      this.renderContent();
    } catch (e) {
      console.warn('Reader load error:', e);
      if (body) {
        body.innerHTML = `
          <div style="text-align:center; padding:40px;">
            <p style="color:var(--primary); font-family:var(--font-display); font-size:18px;">Oops! Lab content is resting. Please try another card!</p>
          </div>
        `;
      }
    }
  }

  close() {
    const modal = document.getElementById('reader-modal');
    if (modal) modal.classList.remove('open');
    if (window.speechManager) window.speechManager.stopSpeaking();
  }

  renderContent() {
    const body = document.getElementById('reader-modal-body');
    if (!body || !this.currentContent) return;

    const data = this.currentContent;
    let html = '';

    // Hero Banner
    html += `
      <div class="reader-hero-banner">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <span class="step-badge">${data.badge || '✨ Kid Lab'}</span>
            <h2 class="reader-title">${data.title}</h2>
            <p class="reader-subtitle">${data.subtitle}</p>
          </div>
          <button type="button" class="icon-btn" title="Read Aloud" onclick="window.speechManager.speakText('${data.title.replace(/'/g, "\\'")} - ${data.subtitle.replace(/'/g, "\\'")}. ${data.intro.replace(/'/g, "\\'")}')">
            🔊
          </button>
        </div>
        <p style="font-size:15px; line-height:1.5; color:var(--text-main);">${data.intro}</p>
      </div>
    `;

    // Supplies list if experiment
    if (data.supplies && data.supplies.length > 0) {
      html += `
        <h3 style="font-family:var(--font-display); font-size:20px; margin-bottom:10px;">🧪 What You Need:</h3>
        <div class="supplies-grid">
          ${data.supplies.map(s => `
            <div class="supply-item-card">
              <span class="supply-icon">${s.icon}</span>
              <div>
                <div>${s.name}</div>
                <div style="font-size:11px; color:var(--text-muted);">${s.amount}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // Stats if dinosaur/animal
    if (data.stats) {
      html += `
        <h3 style="font-family:var(--font-display); font-size:20px; margin-bottom:10px;">🦖 Creature Stats:</h3>
        <div class="supplies-grid">
          ${Object.entries(data.stats).map(([k, v]) => `
            <div class="supply-item-card">
              <div>
                <strong style="color:var(--primary);">${k}:</strong>
                <div style="font-size:13px;">${v}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // Step by step cards
    if (data.steps && data.steps.length > 0) {
      html += `
        <h3 style="font-family:var(--font-display); font-size:20px; margin-bottom:12px;">📋 Step-by-Step Guide:</h3>
        ${data.steps.map(st => `
          <div class="lab-step-card">
            <span class="step-badge">Step ${st.stepNumber}</span>
            <h4 class="step-title">${st.title}</h4>
            <p class="step-desc">${st.description}</p>
            ${st.tip ? `<div class="step-tip">💡 Kid Tip: ${st.tip}</div>` : ''}
          </div>
        `).join('')}
      `;
    }

    // Planets list if solar system
    if (data.planets && data.planets.length > 0) {
      html += `
        <h3 style="font-family:var(--font-display); font-size:20px; margin-bottom:12px;">🪐 Explore the Planets:</h3>
        <div class="results-grid" style="margin-bottom:24px;">
          ${data.planets.map(p => `
            <div class="lab-step-card">
              <div style="font-size:36px; margin-bottom:6px;">${p.icon}</div>
              <h4 class="step-title">${p.name}</h4>
              <p class="step-desc">${p.facts}</p>
            </div>
          `).join('')}
        </div>
      `;
    }

    // Interactive Simulators Stage
    if (data.interactiveSimulator === 'volcano') {
      html += `
        <div class="simulator-stage-box">
          <h3 style="font-family:var(--font-display); font-size:22px; color:#FFD166; margin-bottom:6px;">🌋 Interactive Eruption Simulator</h3>
          <p style="font-size:14px; color:#D0C8E8; margin-bottom:16px;">Click the button below to mix vinegar and baking soda!</p>
          
          <div style="height:120px; position:relative; display:flex; align-items:flex-end; justify-content:center;">
            <div class="sim-lava-blast" id="sim-lava">🔥🫧💥</div>
            <div class="sim-volcano-mountain"></div>
          </div>

          <button type="button" class="submit-search-btn" style="margin:20px auto 0; background:#FF4B72;" onclick="window.interactiveReader.triggerVolcanoEruption()">
            <span>ERUPT VOLCANO!</span> 🌋
          </button>
        </div>
      `;
    }

    // End-of-Guide Quiz
    if (data.quiz && data.quiz.length > 0) {
      html += `
        <div class="quiz-section">
          <div class="quiz-header">
            <span>⭐</span> Kid Challenge Mini-Quiz (Earn 5 Stars!)
          </div>
          ${data.quiz.map((q, qIdx) => `
            <div style="margin-bottom:16px;">
              <p style="font-family:var(--font-display); font-size:15px; font-weight:700; margin-bottom:8px;">${qIdx + 1}. ${q.question}</p>
              <div>
                ${q.options.map((opt, optIdx) => `
                  <button type="button" class="quiz-option-btn" onclick="window.interactiveReader.checkQuizAnswer(${qIdx}, ${optIdx}, ${q.correct}, this)">
                    ${opt}
                  </button>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    body.innerHTML = html;
  }

  triggerVolcanoEruption() {
    const lava = document.getElementById('sim-lava');
    if (lava) {
      lava.classList.add('erupting');
      if (window.soundManager) window.soundManager.playFanfare();
      setTimeout(() => {
        lava.classList.remove('erupting');
      }, 3500);
    }
  }

  checkQuizAnswer(qIdx, selectedIdx, correctIdx, btnElem) {
    if (selectedIdx === correctIdx) {
      btnElem.classList.add('correct');
      btnElem.innerHTML += ' ✅ (Awesome!)';
      if (window.soundManager) window.soundManager.playFanfare();
      if (window.stickerBook) window.stickerBook.addStars(5);
    } else {
      btnElem.classList.add('wrong');
      btnElem.innerHTML += ' ❌ (Try again!)';
      if (window.soundManager) window.soundManager.playOops();
    }
  }
}

window.interactiveReader = new InteractiveReaderManager();
