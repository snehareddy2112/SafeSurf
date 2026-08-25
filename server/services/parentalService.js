const config = require('../config');

class ParentalService {
  constructor() {
    this.parentPin = config.PARENT_DEFAULT_PIN;
    this.settings = {
      strictness: 'ultra', // 'ultra' (strict safe search) | 'guided' (flexible)
      screenTimeLimitMinutes: 30, // minutes per session, 0 = unlimited
      voiceSearchEnabled: true,
      readAloudEnabled: true,
      soundEffectsEnabled: true,
      customBlockedTerms: [],
      customAllowedTerms: []
    };

    this.auditLog = [];
  }

  /**
   * Verify parent PIN
   */
  verifyPin(inputPin) {
    if (!inputPin) return false;
    return String(inputPin).trim() === String(this.parentPin).trim();
  }

  /**
   * Generate Math Challenge for Parent Gate
   */
  generateMathChallenge() {
    const num1 = Math.floor(Math.random() * 8) + 3;
    const num2 = Math.floor(Math.random() * 8) + 3;
    return {
      challengeId: Date.now().toString(),
      question: `What is ${num1} × ${num2}? (Grown-ups only)`,
      answer: num1 * num2
    };
  }

  /**
   * Get Current Settings
   */
  getSettings() {
    return {
      ...this.settings,
      hasCustomPin: this.parentPin !== config.PARENT_DEFAULT_PIN
    };
  }

  /**
   * Update Settings
   */
  updateSettings(newSettings = {}) {
    if (newSettings.strictness) this.settings.strictness = newSettings.strictness;
    if (typeof newSettings.screenTimeLimitMinutes === 'number') {
      this.settings.screenTimeLimitMinutes = newSettings.screenTimeLimitMinutes;
    }
    if (typeof newSettings.voiceSearchEnabled === 'boolean') {
      this.settings.voiceSearchEnabled = newSettings.voiceSearchEnabled;
    }
    if (typeof newSettings.readAloudEnabled === 'boolean') {
      this.settings.readAloudEnabled = newSettings.readAloudEnabled;
    }
    if (typeof newSettings.soundEffectsEnabled === 'boolean') {
      this.settings.soundEffectsEnabled = newSettings.soundEffectsEnabled;
    }
    if (Array.isArray(newSettings.customBlockedTerms)) {
      this.settings.customBlockedTerms = newSettings.customBlockedTerms
        .map(t => String(t).toLowerCase().trim())
        .filter(t => t.length > 0);
    }
    if (Array.isArray(newSettings.customAllowedTerms)) {
      this.settings.customAllowedTerms = newSettings.customAllowedTerms
        .map(t => String(t).toLowerCase().trim())
        .filter(t => t.length > 0);
    }
    if (newSettings.newPin && String(newSettings.newPin).length === 4) {
      this.parentPin = String(newSettings.newPin);
    }

    return this.getSettings();
  }

  /**
   * Log search query & safety event
   */
  logSearchEvent(query, safetyResult) {
    this.auditLog.unshift({
      timestamp: new Date().toISOString(),
      query,
      safe: safetyResult.safe,
      reason: safetyResult.reason || 'safe',
      category: safetyResult.category || 'general'
    });

    if (this.auditLog.length > config.MAX_HISTORY_ENTRIES) {
      this.auditLog.pop();
    }
  }

  /**
   * Get Safety Audit Logs
   */
  getAuditLogs() {
    return this.auditLog;
  }

  /**
   * Clear Audit Logs
   */
  clearAuditLogs() {
    this.auditLog = [];
    return true;
  }
}

module.exports = new ParentalService();
