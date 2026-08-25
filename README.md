# 🛡️ Safe Surfing for Kids (YouTube Kids Edition) 🌟

A YouTube Kids-inspired Safe Search Engine and Discovery Portal for children. It strictly blocks explicit, violent, and inappropriate content, providing a safe, joyful space for kids to explore educational videos, interactive science labs, animal encyclopedias, arcade games, 25 coloring pages, 10 illustrated storybooks, 15 curiosity questions, and the Curiosity Mystery Wheel—**all with zero external redirects!**

**100% Offline & Rule-Based — Zero External AI API Keys Required!**

---

## ✨ Features

### 🎨 Playful YouTube Kids Design & Experience
- **3 Age Stage Profiles**:
  - 🐣 **Preschool (4 & under)**: Simplified view, nursery rhymes, voice narration, high-contrast cards.
  - 🦁 **Younger (5–8)**: Cartoons, animal adventures, early STEM, drawing, phonics.
  - 🚀 **Older (9–12)**: Coding, deep space exploration, science experiments, history, quizzes.
- **4 Dynamic Themes**:
  - 🍭 *Candy Forest* (Default Vibrant)
  - 🌌 *Cosmic Galaxy* (Dark Mode with Neon Space Glow)
  - 🌻 *Sunshine Meadow* (Warm Nature & Sunshine)
  - 🌊 *Deep Ocean* (Aqua Teal & Underwater Coral)
- **Interactive Web Audio Sound Effects**: Synthesized real-time sound effects (bubble pops, star chimes, celebration fanfares, friendly boops, animal roars, 8-key piano) with zero missing audio files.
- **Voice Search & Read-Aloud**:
  - 🎙️ Web Speech API kid voice recognition.
  - 🔊 Cheerful text-to-speech read-aloud button on every card, storybook, and curiosity question.

---

### 🎨 25 Vector Coloring Book Templates (Flood-Fill Studio)
- 🦕 **Prehistoric**: *Roaring T-Rex*, *Spiky Stegosaurus*, *Three-Horned Triceratops*
- 🚀 **Space**: *Cosmic Space Rocket*, *Friendly Martian Alien*, *Space Astronaut*, *Planet Saturn & Rings*
- 🦄 **Fantasy & Magic**: *Magical Rainbow Unicorn*, *Fairytale Princess Castle*, *Wizard Hat & Wand*, *Superhero Emblem Shield*
- 🐾 **Cute Animals**: *Cute Fluffy Kitten*, *Playful Puppy Dog*, *Safari King Lion*, *Cute Bamboo Panda*, *Flying Flower Butterfly*, *Ocean Jumping Dolphin*, *Giant Sea Turtle*, *Happy Pond Frog*
- 🏎️ **Vehicles & Tech**: *Friendly Robot Friend*, *Giant Monster Truck*, *Super Fast Race Car*, *Deep Sea Yellow Submarine*
- 🍦 **Treats & Nature**: *Triple-Scoop Ice Cream Sundae*, *Cheerful Rainbow Cloud*

---

### 📚 10 Illustrated Read-Along Bedtime Storybooks
- Interactive storybooks with scene illustrations, sound cues, and read-aloud narration:
  1. *✨ The Little Star That Wanted to Dance*
  2. *🦕 Barnaby the Brave Little Dinosaur*
  3. *🦉 Oliver the Owl Who Loved the Daytime*
  4. *☁️ Captain Clara and the Cloud Island*
  5. *🤖 Beep-Boop: The Robot Who Learned to Laugh*
  6. *🐠 Coral & the Whispering Sea Turtle*
  7. *🐉 Drake the Dragon Who Loved Marshmallows*
  8. *🚀 Maya and the Lunar Rover*
  9. *🎨 The Magic Paintbrush of Whispering Woods*
  10. *🧁 The Mystery of the Missing Cupcake*

---

### ❓ 15 "Why?" Wonder Box Curiosity Questions
- Answers real kid questions with simple summaries, detailed science explanations, voice narration, and **"Try This At Home"** challenges:
  - *Why is the sky blue?*
  - *How do heavy airplanes fly?*
  - *Why do we dream?*
  - *How do chameleons change color?*
  - *How do fish breathe underwater?*
  - *Why do stars twinkle?*
  - *How do cats land on their feet?*
  - *Why is the ocean salty?*
  - *What makes popcorn pop?*
  - *How do birds migrate without GPS?*
  - *Why do onions make us cry?*
  - *How do trees talk to each other?*
  - *Why do zebras have stripes?*
  - *How do touchscreens work?*
  - *Why do fireflies glow?*

---

### 🎡 Interactive "Curiosity Wheel of Wonder"
- Interactive HTML5 Canvas mystery wheel where kids click **SPIN!** to win bonus stars, unlock secret quests, and explore surprise science experiments!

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

## ☁️ 1-Click Cloud Deployment

### Deploy to Vercel
1. Import repository on [Vercel](https://vercel.com).
2. The included [`vercel.json`](vercel.json) handles automatic serverless Express routing.
3. Click **Deploy**!

### Deploy to Render / Railway / Koyeb
1. Connect your GitHub repository.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Set Environment Variable `PORT=4000` (or leave default).

---

## 🧪 Testing

Run the automated integration test suite:
```bash
node test_suite.js
```
Expected output:
```
=== RESULTS: 12 PASSED, 0 FAILED ===
```

---

## 📜 License
MIT License. Built for safe, joyful learning for children worldwide.
