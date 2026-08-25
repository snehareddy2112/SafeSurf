const path = require('path');
const express = require('express');
const cors = require('cors');
const compression = require('compression');

const config = require('./config');
const safetyEngine = require('./services/safetyEngine');
const searchEngine = require('./services/searchEngine');
const parentalService = require('./services/parentalService');

const app = express();

// Performance & security middlewares
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cache-control & security headers
app.use((req, res, next) => {
  res.header('X-Content-Type-Options', 'nosniff');
  res.header('X-Frame-Options', 'SAMEORIGIN');
  res.header('Cache-Control', 'no-cache');
  next();
});

// Serve static frontend assets
app.use(express.static(config.PUBLIC_DIR));

// ==========================================
// 1. SAFETY CHECK ENDPOINT
// ==========================================
app.post('/api/check-safety', (req, res) => {
  try {
    const { query } = req.body;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ safe: false, reason: 'invalid_query' });
    }

    const parentSettings = parentalService.getSettings();
    const safetyResult = safetyEngine.checkSafety(query, parentSettings);
    
    // Log search event
    parentalService.logSearchEvent(query, safetyResult);

    res.json({
      query,
      safe: safetyResult.safe,
      reason: safetyResult.reason,
      category: safetyResult.category,
      positiveAlternatives: safetyResult.positiveAlternatives || [],
      confidence: safetyResult.confidence
    });
  } catch (error) {
    console.error('Safety Check API Error:', error);
    res.status(500).json({ safe: false, reason: 'server_error' });
  }
});

// ==========================================
// 2. SEARCH ENDPOINT
// ==========================================
app.post('/api/search', (req, res) => {
  try {
    const {
      query = '',
      ageGroup = 'younger', // 'preschool' | 'younger' | 'older'
      category = 'all',
      type = 'all' // 'all' | 'videos' | 'articles' | 'games'
    } = req.body;

    const parentSettings = parentalService.getSettings();
    
    // Safety check first
    if (query && query.trim()) {
      const safetyResult = safetyEngine.checkSafety(query, parentSettings);
      parentalService.logSearchEvent(query, safetyResult);

      if (!safetyResult.safe) {
        return res.json({
          safe: false,
          reason: safetyResult.reason,
          category: safetyResult.category,
          positiveAlternatives: safetyResult.positiveAlternatives || [],
          results: [],
          totalResults: 0
        });
      }
    }

    // Perform safe search
    const searchResponse = searchEngine.search({
      query,
      ageGroup,
      category,
      type
    });

    res.json({
      safe: true,
      ...searchResponse
    });
  } catch (error) {
    console.error('Search API Error:', error);
    res.status(500).json({ safe: false, error: 'Failed to perform search' });
  }
});

// ==========================================
// 3. EXPLORE & DISCOVERY FEED
// ==========================================
app.get('/api/explore', (req, res) => {
  try {
    const ageGroup = req.query.ageGroup || 'younger';
    const category = req.query.category || 'all';
    const feed = searchEngine.getExploreFeed(ageGroup, category);
    res.json(feed);
  } catch (error) {
    console.error('Explore API Error:', error);
    res.status(500).json({ error: 'Failed to fetch explore feed' });
  }
});

// ==========================================
// 4. CATEGORIES ENDPOINT
// ==========================================
app.get('/api/categories', (req, res) => {
  try {
    res.json(searchEngine.categories);
  } catch (error) {
    console.error('Categories API Error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// ==========================================
// 5. DAILY TRIVIA & FUN FACTS
// ==========================================
app.get('/api/trivia', (req, res) => {
  try {
    const randomTrivia = searchEngine.trivia[Math.floor(Math.random() * searchEngine.trivia.length)];
    res.json(randomTrivia);
  } catch (error) {
    console.error('Trivia API Error:', error);
    res.status(500).json({ error: 'Failed to fetch trivia' });
  }
});

// ==========================================
// 6. IN-APP INTERACTIVE CONTENT & LABS
// ==========================================
app.get('/api/content/:id', (req, res) => {
  try {
    const interactiveData = require('./data/interactiveContent.json');
    const item = interactiveData.find(c => c.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Interactive content not found' });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load interactive content' });
  }
});

// ==========================================
// 7. ILLUSTRATED READ-ALONG STORYBOOKS
// ==========================================
app.get('/api/stories', (req, res) => {
  try {
    const stories = require('./data/stories.json');
    res.json(stories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load stories' });
  }
});

app.get('/api/stories/:id', (req, res) => {
  try {
    const stories = require('./data/stories.json');
    const story = stories.find(s => s.id === req.params.id);
    if (!story) return res.status(404).json({ error: 'Story not found' });
    res.json(story);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load story' });
  }
});

// ==========================================
// 8. "WHY?" CURIOSITY WONDER BOX
// ==========================================
app.get('/api/wonder-box', (req, res) => {
  try {
    const wonderBox = require('./data/wonderBox.json');
    res.json(wonderBox);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load wonder box' });
  }
});

// ==========================================
// 9. COLORING BOOK TEMPLATES
// ==========================================
app.get('/api/coloring-templates', (req, res) => {
  try {
    const templates = require('./data/coloringTemplates.json');
    res.json(templates);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load coloring templates' });
  }
});

// ==========================================
// 6. PARENTAL CONTROLS ENDPOINTS
// ==========================================
app.get('/api/parent/math-challenge', (req, res) => {
  try {
    const challenge = parentalService.generateMathChallenge();
    res.json(challenge);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate challenge' });
  }
});

app.post('/api/parent/verify-gate', (req, res) => {
  try {
    const { pin, mathAnswer, expectedAnswer } = req.body;
    let unlocked = false;

    if (pin && parentalService.verifyPin(pin)) {
      unlocked = true;
    } else if (mathAnswer !== undefined && expectedAnswer !== undefined) {
      if (parseInt(mathAnswer, 10) === parseInt(expectedAnswer, 10)) {
        unlocked = true;
      }
    }

    if (unlocked) {
      return res.json({ success: true, settings: parentalService.getSettings() });
    } else {
      return res.status(401).json({ success: false, error: 'Incorrect PIN or answer' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: 'Verification failed' });
  }
});

app.get('/api/parent/settings', (req, res) => {
  try {
    res.json(parentalService.getSettings());
  } catch (error) {
    res.status(500).json({ error: 'Failed to load settings' });
  }
});

app.post('/api/parent/settings', (req, res) => {
  try {
    const updated = parentalService.updateSettings(req.body);
    res.json({ success: true, settings: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update settings' });
  }
});

app.get('/api/parent/logs', (req, res) => {
  try {
    res.json(parentalService.getAuditLogs());
  } catch (error) {
    res.status(500).json({ error: 'Failed to load audit logs' });
  }
});

app.post('/api/parent/logs/clear', (req, res) => {
  try {
    parentalService.clearAuditLogs();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to clear logs' });
  }
});

// Catch-all for SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(config.PUBLIC_DIR, 'index.html'));
});

// Start Server
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(config.PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 ${config.APP_NAME} v${config.VERSION}`);
    console.log(`🌐 Kid Safe Portal live at: http://localhost:${config.PORT}`);
    console.log(`🛡️  Safety Filter: Multi-tier offline rule-based engine`);
    console.log(`====================================================`);
  });
}

module.exports = app;