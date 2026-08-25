# 🛡️ Safe Surfing for Kids (YouTube Kids Edition) 🌟

A YouTube Kids-inspired Safe Search Engine and Discovery Portal for children. It strictly blocks explicit, violent, and inappropriate content, providing a safe, joyful space for kids to explore educational videos, cartoons, science experiments, animal encyclopedias, games, coding adventures, and stories.

**100% Offline & Rule-Based — Zero External AI API Keys Required!**

---

## ✨ Features

### 🎨 Playful YouTube Kids Design & Experience
- **3 Age Stage Profiles**:
  - 🐣 **Preschool (4 & under)**: Simplified view, nursery rhymes, voice narration, high-contrast cards.
  - 🦁 **Younger (5–8)**: Cartoons, animal adventures, early STEM, drawing, phonics.
  - 🚀 **Older (9–12)**: Coding (Scratch/Roblox), deep space exploration, science experiments, history, quizzes.
- **4 Dynamic Themes**:
  - 🍭 *Candy Forest* (Default Vibrant)
  - 🌌 *Cosmic Galaxy* (Dark Mode with Neon Space Glow)
  - 🌻 *Sunshine Meadow* (Warm Nature & Sunshine)
  - 🌊 *Deep Ocean* (Aqua Teal & Underwater Coral)
- **Interactive Web Audio Sound Effects**: Synthesized real-time sound effects (bubble pops, star chimes, celebration fanfares, friendly boops) without any missing audio file issues.
- **Voice Search & Read-Aloud**:
  - 🎙️ Web Speech API kid voice recognition.
  - 🔊 Cheerful text-to-speech read-aloud button on every card and daily trivia fact.
- **Interactive Doodle & Sticker Studio**: Built-in drawing canvas with rainbow brushes, stamps (⭐, 🦕, 🚀, 🐱, 👑), eraser, and image export.
- **Daily Mystery Trivia & Riddles**: Engaging fun facts and curiosities to spark learning every day.

---

### 🛡️ Multi-Tier Content Safety Engine (Zero AI API Dependency)
1. **L33tspeak & Obfuscation Decoder**: Automatically unmasks symbol substitutions (`@` $\to$ `a`, `0` $\to$ `o`, `$` $\to$ `s`, etc.), eliminates zero-width/invisible unicode, and collapses spaced obfuscations (`p o r n`, `s . e . x`).
2. **Exhaustive Multi-Category Blocklist**: Covers adult content, violence, weapons, self-harm, cyberbullying, hate speech, drugs, and gambling scams.
3. **Phonetic & Levenshtein Kid Typo Corrector**: Handles common kid misspellings (*"dinusaur"* $\to$ *"dinosaur"*, *"pikashu"* $\to$ *"pikachu"*, *"solr systm"* $\to$ *"solar system"*) and provides seamless auto-fallback results.
4. **Positive Redirection "Oops!" Screen**: Friendly Mascot Buddy (*Captain Safety*) gently blocks harmful queries and redirects kids to 3 safe, thrilling alternatives.
5. **Safe Video Embed Player**: Restricts video embeds to `youtube-nocookie.com` with zero external tracking, zero ads, disabled external comments, and no external recommended links.

---

### 🔒 Parental Controls & Dashboard
- **Math Gate / 4-Digit PIN**: Grown-up gate using arithmetic challenges (e.g., *"What is 7 × 8?"*) or custom PIN (Default: `1234`).
- **Screen Time Session Limiter**: Configurable session timer (15m, 30m, 45m, 60m, or off) with an animated "Bedtime / Take a Break" screen.
- **Custom Blocklist & Allowlist**: Parents can add/remove specific keywords or domains.
- **Safety Audit Log**: Real-time log of searched queries and blocked incident reports.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or newer)
- npm (v9 or newer)

### Installation & Launch
```bash
# 1. Clone repository
git clone https://github.com/snehareddy2112/safe-surfing-for-kids.git
cd safe-surfing-for-kids

# 2. Install dependencies
npm install

# 3. Start the safe portal
npm start
```

Open your browser and navigate to:
```
http://localhost:4000
```

---

## 📁 Project Architecture

```
safe-surfing-for-kids/
├── package.json
├── README.md
├── server/
│   ├── app.js                     # Express server & REST API endpoints
│   ├── config.js                  # App configuration & safety thresholds
│   ├── services/
│   │   ├── safetyEngine.js        # Rule-based safety engine & l33tspeak decoder
│   │   ├── searchEngine.js        # Multi-field BM25 ranking & explore feed generator
│   │   ├── spellCorrector.js      # Phonetic Soundex & Levenshtein kid spell corrector
│   │   └── parentalService.js     # Parent gate, PIN, screen timer & audit logs
│   └── data/
│       ├── blockedTerms.json      # Categorized blocklist & l33tspeak map
│       ├── categories.json        # 8 Kid categories with icons & color palettes
│       ├── knowledgeBase.json     # Curated educational websites, articles & guides
│       ├── kidVideos.json         # Curated safe YouTube videos (SciShow, Bluey, etc.)
│       └── trivia.json            # Kid fun facts, jokes & brain teasers
└── public/
    ├── index.html                 # Main YouTube Kids responsive web application
    ├── css/
    │   ├── style.css              # Design tokens, typography, media cards & layout
    │   ├── themes.css             # 4 Dynamic themes (Candy, Galaxy, Meadow, Ocean)
    │   └── animations.css         # Keyframe animations, bouncing mascot & clouds
    └── js/
        ├── soundManager.js        # Web Audio API real-time sound effects
        ├── speechManager.js       # Web Speech API voice search & text-to-speech
        ├── doodlePad.js           # HTML5 kid doodle canvas & sticker stamps
        ├── parentModal.js         # Parental controls gate & dashboard
        └── app.js                 # Master application controller & state
```

---

## 🧪 Testing

Run the automated integration test suite:
```bash
node test_suite.js
```
Expected output:
```
=== RESULTS: 16 PASSED, 0 FAILED ===
```

---

## 📜 License
MIT License. Built for safe, joyful learning for children worldwide.
