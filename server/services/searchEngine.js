const knowledgeBase = require('../data/knowledgeBase.json');
const kidVideos = require('../data/kidVideos.json');
const categories = require('../data/categories.json');
const trivia = require('../data/trivia.json');
const spellCorrector = require('./spellCorrector');

class SearchEngine {
  constructor() {
    this.knowledgeBase = knowledgeBase;
    this.kidVideos = kidVideos;
    this.categories = categories;
    this.trivia = trivia;
  }

  /**
   * Primary Search Function
   * @param {Object} options { query, ageGroup, category, type }
   */
  search(options = {}) {
    const {
      query = '',
      ageGroup = 'younger',
      category = 'all',
      type = 'all' // 'all' | 'videos' | 'articles' | 'games'
    } = options;

    const cleanQuery = query.toLowerCase().trim();
    const queryTokens = cleanQuery ? cleanQuery.split(/\s+/).filter(t => t.length > 0) : [];
    
    // Check spelling correction
    const didYouMean = cleanQuery ? spellCorrector.suggestCorrection(cleanQuery) : null;

    // Filter Knowledge Base items
    let articleResults = this.knowledgeBase.filter(item => {
      // Age filter
      if (ageGroup && item.ageGroups && !item.ageGroups.includes(ageGroup)) {
        return false;
      }
      // Category filter
      if (category && category !== 'all' && item.category !== category) {
        return false;
      }
      // Type filter
      if (type === 'videos') return false;
      if (type === 'games' && item.type !== 'game') return false;
      if (type === 'articles' && (item.type === 'game' || item.type === 'tool')) return false;

      return true;
    });

    // Filter Video items
    let videoResults = this.kidVideos.filter(item => {
      // Age filter
      if (ageGroup && item.ageGroups && !item.ageGroups.includes(ageGroup)) {
        return false;
      }
      // Category filter
      if (category && category !== 'all' && item.category !== category) {
        return false;
      }
      // Type filter
      if (type === 'articles' || type === 'games') return false;

      return true;
    });

    // If query provided, compute match score
    if (queryTokens.length > 0) {
      let matchedArticles = this.scoreAndFilter(articleResults, queryTokens, cleanQuery);
      let matchedVideos = this.scoreAndFilter(videoResults, queryTokens, cleanQuery);

      // If 0 direct matches and didYouMean exists, search using corrected query
      if (matchedArticles.length === 0 && matchedVideos.length === 0 && didYouMean) {
        const correctedTokens = didYouMean.toLowerCase().split(/\s+/).filter(t => t.length > 0);
        matchedArticles = this.scoreAndFilter(articleResults, correctedTokens, didYouMean.toLowerCase());
        matchedVideos = this.scoreAndFilter(videoResults, correctedTokens, didYouMean.toLowerCase());
      }

      articleResults = matchedArticles;
      videoResults = matchedVideos;
    }

    // Combine and sort
    const allResults = [
      ...videoResults.map(v => ({ ...v, contentType: 'video' })),
      ...articleResults.map(a => ({ ...a, contentType: a.type || 'article' }))
    ].sort((a, b) => (b.score || 0) - (a.score || 0));

    // Get related topics
    const relatedTopics = this.getRelatedTopics(cleanQuery, category);

    // Pick a random fun fact
    const funFact = this.trivia[Math.floor(Math.random() * this.trivia.length)];

    return {
      query: cleanQuery,
      didYouMean,
      totalResults: allResults.length,
      ageGroup,
      category,
      results: allResults,
      videoCount: videoResults.length,
      articleCount: articleResults.length,
      relatedTopics,
      funFact
    };
  }

  scoreAndFilter(items, tokens, fullQuery) {
    const scored = [];

    for (const item of items) {
      let score = 0;
      const titleLower = (item.title || '').toLowerCase();
      const descLower = (item.description || '').toLowerCase();
      const channelLower = (item.channel || '').toLowerCase();
      const tags = (item.tags || []).map(t => t.toLowerCase());

      // Exact full query match bonus
      if (titleLower.includes(fullQuery)) score += 30;
      if (tags.some(t => t === fullQuery)) score += 25;
      if (descLower.includes(fullQuery)) score += 10;

      // Token matching
      for (const token of tokens) {
        if (titleLower.includes(token)) score += 10;
        if (tags.some(t => t.includes(token))) score += 8;
        if (descLower.includes(token)) score += 3;
        if (channelLower.includes(token)) score += 5;
      }

      if (score > 0) {
        scored.push({
          ...item,
          score
        });
      }
    }

    return scored.sort((a, b) => b.score - a.score);
  }

  /**
   * Curated Explore Feed for Homepage
   */
  getExploreFeed(ageGroup = 'younger', category = 'all') {
    const filteredVideos = this.kidVideos.filter(v => {
      const matchAge = !ageGroup || (v.ageGroups && v.ageGroups.includes(ageGroup));
      const matchCat = category === 'all' || v.category === category;
      return matchAge && matchCat;
    });

    const filteredArticles = this.knowledgeBase.filter(a => {
      const matchAge = !ageGroup || (a.ageGroups && a.ageGroups.includes(ageGroup));
      const matchCat = category === 'all' || a.category === category;
      return matchAge && matchCat;
    });

    const randomTrivia = this.trivia[Math.floor(Math.random() * this.trivia.length)];

    return {
      heroFeatured: filteredVideos[0] || filteredArticles[0],
      trendingVideos: filteredVideos.slice(0, 6),
      interactiveActivities: filteredArticles.slice(0, 8),
      categories: this.categories.filter(c => !ageGroup || c.ageGroups.includes(ageGroup)),
      dailyTrivia: randomTrivia
    };
  }

  getRelatedTopics(query, category) {
    const suggestions = [];
    if (category && category !== 'all') {
      const catObj = this.categories.find(c => c.id === category);
      if (catObj && catObj.tags) {
        catObj.tags.slice(0, 4).forEach(t => suggestions.push(t));
      }
    }

    if (suggestions.length < 4) {
      const defaults = ["Dinosaur Fossils", "Volcano Lava", "Space Rockets", "Drawing Pokemon", "Numberblocks"];
      defaults.forEach(d => {
        if (!suggestions.includes(d) && suggestions.length < 5) {
          suggestions.push(d);
        }
      });
    }

    return suggestions;
  }
}

module.exports = new SearchEngine();
