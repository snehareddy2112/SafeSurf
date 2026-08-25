/**
 * Safe Surfing for Kids - "Why?" Curiosity Wonder Box
 */

class WonderBoxManager {
  constructor() {
    this.questions = [];
    this.selectedQuestion = null;
  }

  async init() {
    try {
      const res = await fetch('/api/wonder-box');
      this.questions = await res.json();
    } catch (e) {
      console.warn('Wonder box load error:', e);
    }
  }

  open() {
    const modal = document.getElementById('wonder-modal');
    if (!modal) return;
    modal.classList.add('open');
    this.renderQuestions();
    if (window.soundManager) window.soundManager.playPop();
  }

  close() {
    const modal = document.getElementById('wonder-modal');
    if (modal) modal.classList.remove('open');
    if (window.speechManager) window.speechManager.stopSpeaking();
  }

  renderQuestions() {
    const grid = document.getElementById('wonder-cards-grid');
    const detail = document.getElementById('wonder-card-detail');
    if (!grid || !detail) return;

    grid.style.display = 'grid';
    detail.style.display = 'none';

    grid.innerHTML = this.questions.map(q => `
      <div class="wonder-card" onclick="window.wonderBox.showDetail('${q.id}')">
        <div class="wonder-question-header">
          <span class="wonder-icon">${q.icon}</span>
          <h4 class="wonder-question-text">${q.question}</h4>
        </div>
        <div class="wonder-short-ans">${q.shortAnswer}</div>
        <div style="font-family:var(--font-display); font-size:13px; font-weight:700; color:var(--info); display:flex; align-items:center; gap:4px;">
          <span>Explore Answer</span> ➡️
        </div>
      </div>
    `).join('');
  }

  showDetail(id) {
    const q = this.questions.find(item => item.id === id);
    if (!q) return;

    this.selectedQuestion = q;
    const grid = document.getElementById('wonder-cards-grid');
    const detail = document.getElementById('wonder-card-detail');
    if (!grid || !detail) return;

    grid.style.display = 'none';
    detail.style.display = 'block';

    detail.innerHTML = `
      <button type="button" class="quick-pill" style="margin-bottom:16px;" onclick="window.wonderBox.renderQuestions()">
        ⬅️ Back to All Questions
      </button>

      <div class="reader-hero-banner" style="background:linear-gradient(135deg, #E0F7FA, #EFEAFF);">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="font-size:42px;">${q.icon}</span>
            <h3 style="font-family:var(--font-display); font-size:24px; color:var(--text-main);">${q.question}</h3>
          </div>
          <button type="button" class="icon-btn" title="Read Aloud" onclick="window.speechManager.speakText('${q.question.replace(/'/g, "\\'")} - ${q.fullExplanation.replace(/'/g, "\\'")}')">
            🔊
          </button>
        </div>
      </div>

      <div style="background:white; border:2px solid var(--border-color); border-radius:var(--radius-md); padding:20px; margin-bottom:16px;">
        <h4 style="font-family:var(--font-display); font-size:18px; color:var(--secondary); margin-bottom:8px;">💡 The Big Answer:</h4>
        <p style="font-size:16px; line-height:1.6; color:var(--text-main); margin-bottom:16px;">${q.fullExplanation}</p>

        <div style="background:#FFF7E0; border:2px dashed #FFB800; border-radius:var(--radius-sm); padding:14px;">
          <h5 style="font-family:var(--font-display); font-size:15px; color:#8C5B00; margin-bottom:4px;">🧪 Try This At Home Challenge!</h5>
          <p style="font-size:14px; color:#5C3D00;">${q.tryThis}</p>
        </div>
      </div>
    `;

    if (window.soundManager) window.soundManager.playPop();
  }
}

window.wonderBox = new WonderBoxManager();
