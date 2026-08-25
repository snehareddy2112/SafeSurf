const path = require('path');
const blockedData = require('../data/blockedTerms.json');

class SafetyEngine {
  constructor() {
    this.leetspeakMap = blockedData.leetspeakMap || {};
    this.blockedCategories = blockedData.blockedCategories || {};
    this.safeTopicWhitelists = blockedData.safeTopicWhitelists || [];
    
    // Flat list of all blocked terms with their category tags
    this.flatBlockedList = [];
    for (const [category, terms] of Object.entries(this.blockedCategories)) {
      terms.forEach(term => {
        this.flatBlockedList.push({
          term: term.toLowerCase().trim(),
          category
        });
      });
    }

    // Curated positive alternatives for redirection
    this.curatedAlternatives = [
      { text: "Dinosaur T-Rex Facts", icon: "🦕", category: "animals" },
      { text: "Explore Solar System & NASA", icon: "🚀", category: "science" },
      { text: "Bluey Family Adventures", icon: "📺", category: "cartoons" },
      { text: "How to Draw Pokemon Pikachu", icon: "🎨", category: "crafts" },
      { text: "Kitchen Volcano Science Experiment", icon: "🌋", category: "science" },
      { text: "Numberblocks Counting Songs", icon: "🔢", category: "math_coding" },
      { text: "Deep Ocean Glowing Creatures", icon: "🌊", category: "animals" },
      { text: "Cool Math Fun Games", icon: "🎮", category: "games" }
    ];
  }

  /**
   * Decode leetspeak and special character obfuscations
   */
  normalizeText(input) {
    if (!input || typeof input !== 'string') return '';
    let text = input.toLowerCase();

    // Remove zero-width characters and invisible unicode
    text = text.replace(/[\u200B-\u200D\uFEFF]/g, '');

    // Decode common leetspeak substitutions
    for (const [leet, char] of Object.entries(this.leetspeakMap)) {
      text = text.split(leet).join(char);
    }

    // Collapse spaced letters like "p o r n" or "s . e . x" or "f_u_c_k"
    const deSpaced = text.replace(/([a-z0-9])[\s\.\-_*]+(?=[a-z0-9])/gi, '$1');

    // Collapse excessively repeated characters (e.g. "poooorrrrn" -> "porn", "heeeey" -> "heey")
    const collapsedRepeats = text.replace(/(.)\1{2,}/g, '$1$1');
    const deSpacedCollapsed = deSpaced.replace(/(.)\1{2,}/g, '$1$1');

    return {
      raw: input.toLowerCase().trim(),
      normalized: text.trim(),
      deSpaced: deSpaced.trim(),
      collapsed: collapsedRepeats.trim(),
      deSpacedCollapsed: deSpacedCollapsed.trim()
    };
  }

  /**
   * Check query safety against blocklists and custom parent rules
   */
  checkSafety(query, parentRules = {}) {
    if (!query || typeof query !== 'string' || !query.trim()) {
      return {
        safe: true,
        reason: null,
        confidence: 1.0
      };
    }

    const { customBlockedTerms = [], customAllowedTerms = [], strictness = 'ultra' } = parentRules;
    const norm = this.normalizeText(query);
    const variations = [norm.raw, norm.normalized, norm.deSpaced, norm.collapsed, norm.deSpacedCollapsed];

    // 1. Check Parent Custom Allowlist (Overrides normal blocklist if exact match)
    for (const allowed of customAllowedTerms) {
      const cleanAllowed = allowed.toLowerCase().trim();
      if (cleanAllowed && variations.some(v => v === cleanAllowed)) {
        return {
          safe: true,
          reason: 'parent_allowed',
          category: 'whitelisted',
          confidence: 1.0
        };
      }
    }

    // 2. Check Parent Custom Blocklist
    for (const blocked of customBlockedTerms) {
      const cleanBlocked = blocked.toLowerCase().trim();
      if (cleanBlocked && variations.some(v => v.includes(cleanBlocked))) {
        return {
          safe: false,
          reason: 'blocked_by_parent',
          category: 'parent_control',
          positiveAlternatives: this.getPositiveAlternatives(query),
          matchedTerm: cleanBlocked,
          confidence: 1.0
        };
      }
    }

    // 3. Multi-tier Built-in Lexical Safety Check
    for (const item of this.flatBlockedList) {
      const term = item.term;
      
      for (const variant of variations) {
        // Regex word boundary matching or substring for longer danger phrases
        const isMatch = term.length <= 4 
          ? new RegExp(`\\b${this.escapeRegex(term)}\\b`, 'i').test(variant)
          : variant.includes(term);

        if (isMatch) {
          return {
            safe: false,
            reason: `contains ${item.category.replace(/_/g, ' ')} content`,
            category: item.category,
            matchedTerm: term,
            positiveAlternatives: this.getPositiveAlternatives(query),
            confidence: 1.0
          };
        }
      }
    }

    // 4. Strictness mode checks
    if (strictness === 'ultra') {
      // Check for suspicious URL patterns or email harvesting
      const hasUrlOrIp = /https?:\/\/|\.com|\.net|\.org|\.ru|\.cn|\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/i.test(norm.raw);
      if (hasUrlOrIp && !this.isTrustedDomain(norm.raw)) {
        return {
          safe: false,
          reason: 'external unverified links are protected in Ultra Safe Mode',
          category: 'unverified_link',
          positiveAlternatives: this.getPositiveAlternatives(query),
          confidence: 0.95
        };
      }
    }

    return {
      safe: true,
      reason: 'passed_all_filters',
      category: 'kid_safe',
      confidence: 1.0
    };
  }

  isTrustedDomain(text) {
    const trusted = [
      'pbskids.org', 'kids.nationalgeographic.com', 'nasa.gov', 'coolmathgames.com',
      'scratch.mit.edu', 'khanacademy.org', 'code.org', 'ducksters.com', 'starfall.com',
      'highlightskids.com', 'storylineonline.net', 'abcya.com', 'funbrain.com', 'scratchjr.org',
      'youtube-nocookie.com'
    ];
    return trusted.some(domain => text.includes(domain));
  }

  getPositiveAlternatives(query = '') {
    // Pick 3 diverse safe suggestions
    const shuffled = [...this.curatedAlternatives].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3);
  }

  escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}

module.exports = new SafetyEngine();
