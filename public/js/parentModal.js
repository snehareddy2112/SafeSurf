/**
 * Safe Surfing for Kids - Parental Controls & Dashboard Controller
 */

class ParentModal {
  constructor() {
    this.isUnlocked = false;
    this.currentChallenge = null;
    this.settings = null;
    this.logs = [];
  }

  async open() {
    const modal = document.getElementById('parent-modal');
    if (!modal) return;

    modal.classList.add('open');
    if (window.soundManager) window.soundManager.playPop();

    if (!this.isUnlocked) {
      await this.showGate();
    } else {
      await this.showDashboard();
    }
  }

  close() {
    const modal = document.getElementById('parent-modal');
    if (modal) modal.classList.remove('open');
  }

  /**
   * Show Gate Challenge (Math Challenge or PIN)
   */
  async showGate() {
    const gateContainer = document.getElementById('parent-gate-view');
    const dashContainer = document.getElementById('parent-dash-view');
    if (!gateContainer || !dashContainer) return;

    gateContainer.style.display = 'block';
    dashContainer.style.display = 'none';

    try {
      const res = await fetch('/api/parent/math-challenge');
      this.currentChallenge = await res.json();

      const qElem = document.getElementById('math-question-text');
      if (qElem && this.currentChallenge) {
        qElem.textContent = this.currentChallenge.question;
      }
    } catch (e) {
      console.warn('Failed to load challenge:', e);
    }
  }

  /**
   * Submit Gate Verification
   */
  async verifyGate() {
    const answerInput = document.getElementById('parent-math-answer');
    const pinInput = document.getElementById('parent-pin-input');
    const errorElem = document.getElementById('parent-gate-error');

    const answer = answerInput ? answerInput.value.trim() : '';
    const pin = pinInput ? pinInput.value.trim() : '';

    try {
      const res = await fetch('/api/parent/verify-gate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pin: pin || undefined,
          mathAnswer: answer || undefined,
          expectedAnswer: this.currentChallenge ? this.currentChallenge.answer : undefined
        })
      });

      const data = await res.json();
      if (data.success) {
        this.isUnlocked = true;
        this.settings = data.settings;
        if (errorElem) errorElem.style.display = 'none';
        if (window.soundManager) window.soundManager.playFanfare();
        await this.showDashboard();
      } else {
        if (errorElem) {
          errorElem.textContent = 'Incorrect answer or PIN. Please try again.';
          errorElem.style.display = 'block';
        }
        if (window.soundManager) window.soundManager.playOops();
      }
    } catch (e) {
      if (errorElem) {
        errorElem.textContent = 'Verification error. Please retry.';
        errorElem.style.display = 'block';
      }
    }
  }

  /**
   * Show Dashboard with loaded settings & logs
   */
  async showDashboard() {
    const gateContainer = document.getElementById('parent-gate-view');
    const dashContainer = document.getElementById('parent-dash-view');
    if (!gateContainer || !dashContainer) return;

    gateContainer.style.display = 'none';
    dashContainer.style.display = 'block';

    await this.loadSettings();
    await this.loadLogs();
  }

  async loadSettings() {
    try {
      const res = await fetch('/api/parent/settings');
      this.settings = await res.json();
      this.populateSettingsUI();
    } catch (e) {
      console.warn('Failed to load settings:', e);
    }
  }

  populateSettingsUI() {
    if (!this.settings) return;

    // Strictness
    const strictSelect = document.getElementById('parent-strictness-select');
    if (strictSelect) strictSelect.value = this.settings.strictness || 'ultra';

    // Screen Time
    const screenSelect = document.getElementById('parent-screentime-select');
    if (screenSelect) screenSelect.value = String(this.settings.screenTimeLimitMinutes ?? 30);

    // Custom lists
    this.renderCustomTags('custom-blocked-tags', this.settings.customBlockedTerms || [], 'blocked');
    this.renderCustomTags('custom-allowed-tags', this.settings.customAllowedTerms || [], 'allowed');
  }

  renderCustomTags(containerId, list, type) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    list.forEach((item, index) => {
      const tag = document.createElement('span');
      tag.className = 'parent-tag-chip';
      tag.innerHTML = `
        <span>${item}</span>
        <button type="button" class="tag-remove-btn" data-type="${type}" data-idx="${index}">&times;</button>
      `;
      container.appendChild(tag);
    });

    // Remove buttons
    container.querySelectorAll('.tag-remove-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.target.getAttribute('data-idx'), 10);
        const t = e.target.getAttribute('data-type');
        if (t === 'blocked') {
          this.settings.customBlockedTerms.splice(idx, 1);
        } else {
          this.settings.customAllowedTerms.splice(idx, 1);
        }
        this.saveSettings();
      });
    });
  }

  addTag(type) {
    const inputId = type === 'blocked' ? 'add-blocked-input' : 'add-allowed-input';
    const input = document.getElementById(inputId);
    if (!input || !input.value.trim()) return;

    const val = input.value.trim().toLowerCase();
    input.value = '';

    if (type === 'blocked') {
      if (!this.settings.customBlockedTerms.includes(val)) {
        this.settings.customBlockedTerms.push(val);
      }
    } else {
      if (!this.settings.customAllowedTerms.includes(val)) {
        this.settings.customAllowedTerms.push(val);
      }
    }

    this.saveSettings();
  }

  async saveSettings() {
    const strictSelect = document.getElementById('parent-strictness-select');
    const screenSelect = document.getElementById('parent-screentime-select');
    const newPinInput = document.getElementById('parent-new-pin');

    const payload = {
      strictness: strictSelect ? strictSelect.value : this.settings.strictness,
      screenTimeLimitMinutes: screenSelect ? parseInt(screenSelect.value, 10) : this.settings.screenTimeLimitMinutes,
      customBlockedTerms: this.settings.customBlockedTerms,
      customAllowedTerms: this.settings.customAllowedTerms,
      newPin: newPinInput && newPinInput.value.trim().length === 4 ? newPinInput.value.trim() : undefined
    };

    try {
      const res = await fetch('/api/parent/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        this.settings = data.settings;
        this.populateSettingsUI();
        if (newPinInput) newPinInput.value = '';
        
        // Update live screen timer in app
        if (window.app && typeof window.app.updateScreenTimerLimit === 'function') {
          window.app.updateScreenTimerLimit(this.settings.screenTimeLimitMinutes);
        }

        const msg = document.getElementById('settings-save-success');
        if (msg) {
          msg.style.display = 'block';
          setTimeout(() => { msg.style.display = 'none'; }, 2500);
        }
        if (window.soundManager) window.soundManager.playPop();
      }
    } catch (e) {
      console.warn('Failed to save settings:', e);
    }
  }

  async loadLogs() {
    try {
      const res = await fetch('/api/parent/logs');
      this.logs = await res.json();
      this.renderLogs();
    } catch (e) {
      console.warn('Failed to load logs:', e);
    }
  }

  renderLogs() {
    const container = document.getElementById('parent-logs-list');
    if (!container) return;

    if (!this.logs || this.logs.length === 0) {
      container.innerHTML = `<p style="color:var(--text-muted); font-size:14px; text-align:center; padding:12px;">No search history yet.</p>`;
      return;
    }

    container.innerHTML = this.logs.map(log => {
      const timeStr = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const badge = log.safe 
        ? `<span style="background:var(--success-light); color:var(--success); padding:3px 8px; border-radius:12px; font-weight:700; font-size:11px;">Safe</span>`
        : `<span style="background:var(--primary-light); color:var(--primary); padding:3px 8px; border-radius:12px; font-weight:700; font-size:11px;">Blocked: ${log.reason}</span>`;

      return `
        <div style="display:flex; align-items:center; justify-content:space-between; padding:8px 12px; border-bottom:1px solid var(--border-color); font-size:13px;">
          <div>
            <strong style="color:var(--text-main);">${log.query}</strong>
            <span style="color:var(--text-muted); margin-left:8px; font-size:11px;">${timeStr}</span>
          </div>
          <div>${badge}</div>
        </div>
      `;
    }).join('');
  }

  async clearLogs() {
    try {
      await fetch('/api/parent/logs/clear', { method: 'POST' });
      this.logs = [];
      this.renderLogs();
      if (window.soundManager) window.soundManager.playPop();
    } catch (e) {
      console.warn('Failed to clear logs:', e);
    }
  }
}

window.parentModal = new ParentModal();
