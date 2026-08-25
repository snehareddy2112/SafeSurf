const knowledgeBase = require('../data/knowledgeBase.json');
const kidVideos = require('../data/kidVideos.json');
const categories = require('../data/categories.json');

class SpellCorrector {
  constructor() {
    this.dictionary = new Set();
    this.commonKidAliases = {
      "dinusaur": "dinosaur",
      "dinosaurs": "dinosaur",
      "dinasor": "dinosaur",
      "dinosor": "dinosaur",
      "pikashu": "pikachu",
      "pikacho": "pikachu",
      "pepa pig": "peppa pig",
      "peppa": "peppa pig",
      "paw patrol": "paw patrol",
      "popatrol": "paw patrol",
      "cocomlon": "cocomelon",
      "cocolmon": "cocomelon",
      "spidrman": "spider-man",
      "spyderman": "spider-man",
      "volkano": "volcano",
      "volkanos": "volcano",
      "numbrblocks": "numberblocks",
      "number blocks": "numberblocks",
      "kartuns": "cartoons",
      "carton": "cartoons",
      "solr systm": "solar system",
      "solor system": "solar system",
      "scince": "science",
      "experimints": "experiments",
      "planits": "planets",
      "animuls": "animals",
      "origomy": "origami",
      "mincraft": "minecraft",
      "roblx": "roblox",
      "skratsh": "scratch",
      "pokimon": "pokemon",
      "bluely": "bluey",
      "bluyi": "bluey",
      "baby sherk": "baby shark"
    };

    this.initializeDictionary();
  }

  initializeDictionary() {
    // Populate dictionary from knowledge base tags, titles, and categories
    const addTokens = (str) => {
      if (!str) return;
      str.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).forEach(word => {
        if (word.length > 2) this.dictionary.add(word);
      });
    };

    categories.forEach(c => {
      addTokens(c.name);
      addTokens(c.description);
      if (c.tags) c.tags.forEach(addTokens);
    });

    knowledgeBase.forEach(item => {
      addTokens(item.title);
      addTokens(item.description);
      if (item.tags) item.tags.forEach(addTokens);
    });

    kidVideos.forEach(v => {
      addTokens(v.title);
      addTokens(v.channel);
      addTokens(v.description);
      if (v.tags) v.tags.forEach(addTokens);
    });
  }

  /**
   * Soundex phonetic algorithm
   */
  soundex(str) {
    const s = str.toUpperCase().replace(/[^A-Z]/g, '');
    if (!s) return '';
    const firstChar = s[0];
    const map = {
      B: '1', F: '1', P: '1', V: '1',
      C: '2', G: '2', J: '2', K: '2', Q: '2', S: '2', X: '2', Z: '2',
      D: '3', T: '3',
      L: '4',
      M: '5', N: '5',
      R: '6'
    };
    
    let res = firstChar;
    let prevCode = map[firstChar] || '0';

    for (let i = 1; i < s.length && res.length < 4; i++) {
      const code = map[s[i]] || '0';
      if (code !== '0' && code !== prevCode) {
        res += code;
      }
      prevCode = code;
    }

    return (res + '000').slice(0, 4);
  }

  /**
   * Levenshtein Distance
   */
  levenshtein(a, b) {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = [];

    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            matrix[i][j - 1] + 1,     // insertion
            matrix[i - 1][j] + 1      // deletion
          );
        }
      }
    }
    return matrix[b.length][a.length];
  }

  /**
   * Check and suggest kid query corrections
   */
  suggestCorrection(query) {
    if (!query || typeof query !== 'string') return null;
    const clean = query.toLowerCase().trim();

    // 1. Direct kid alias map check
    if (this.commonKidAliases[clean]) {
      return this.commonKidAliases[clean];
    }

    // Check multi-word tokens
    const words = clean.split(/\s+/);
    let hasCorrection = false;
    const correctedWords = words.map(w => {
      if (this.commonKidAliases[w]) {
        hasCorrection = true;
        return this.commonKidAliases[w];
      }

      if (this.dictionary.has(w) || w.length <= 3) {
        return w;
      }

      // Check Soundex & Levenshtein
      const wSoundex = this.soundex(w);
      let bestMatch = null;
      let minDistance = Infinity;

      for (const dictWord of this.dictionary) {
        const dist = this.levenshtein(w, dictWord);
        const matchSound = this.soundex(dictWord) === wSoundex;

        if (dist <= 2 && (dist < minDistance || (dist === minDistance && matchSound))) {
          minDistance = dist;
          bestMatch = dictWord;
        }
      }

      if (bestMatch && minDistance <= 2) {
        hasCorrection = true;
        return bestMatch;
      }

      return w;
    });

    return hasCorrection ? correctedWords.join(' ') : null;
  }
}

module.exports = new SpellCorrector();
