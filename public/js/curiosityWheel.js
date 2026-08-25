/**
 * Safe Surfing for Kids - Curiosity Mystery Wheel ("Wheel of Wonder")
 * An interactive canvas spinner that sparks curiosity with rewards and adventures
 */

class CuriosityWheelManager {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.isSpinning = false;
    this.currentAngle = 0;
    this.spinVelocity = 0;
    this.segments = [
      { label: "🎨 Draw Dino", icon: "🦖", color: "#FF4B72", type: "coloring", targetId: "tpl-trex", stars: 10 },
      { label: "❓ Why Sky Blue?", icon: "🌤️", color: "#00B4D8", type: "wonder", targetId: "why-sky-blue", stars: 5 },
      { label: "🌟 Star Jackpot!", icon: "⭐", color: "#FFB800", type: "stars", stars: 25 },
      { label: "📚 Little Star Story", icon: "✨", color: "#7952FC", type: "story", targetId: "story-little-star", stars: 10 },
      { label: "🌋 Volcano Lab", icon: "🧪", color: "#EF4444", type: "lab", targetId: "diy-volcano-experiment", stars: 10 },
      { label: "🦕 Fossil Dig", icon: "⛏️", color: "#00C389", type: "arcade", targetId: "fossil", stars: 10 },
      { label: "🎹 Piano Melody", icon: "🎶", color: "#EC4899", type: "arcade", targetId: "piano", stars: 5 },
      { label: "🚀 Space Rocket", icon: "🌌", color: "#3B82F6", type: "coloring", targetId: "tpl-rocket", stars: 10 }
    ];
  }

  open() {
    const modal = document.getElementById('wheel-modal');
    if (!modal) return;
    modal.classList.add('open');
    if (window.soundManager) window.soundManager.playPop();
    setTimeout(() => this.initCanvas(), 100);
  }

  close() {
    const modal = document.getElementById('wheel-modal');
    if (modal) modal.classList.remove('open');
  }

  initCanvas() {
    this.canvas = document.getElementById('wheel-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.drawWheel();
  }

  drawWheel() {
    if (!this.ctx || !this.canvas) return;
    const width = this.canvas.width;
    const height = this.canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = width / 2 - 16;
    const numSegments = this.segments.length;
    const anglePerSeg = (Math.PI * 2) / numSegments;

    this.ctx.clearRect(0, 0, width, height);

    this.ctx.save();
    this.ctx.translate(centerX, centerY);
    this.ctx.rotate(this.currentAngle);

    for (let i = 0; i < numSegments; i++) {
      const seg = this.segments[i];
      const startAngle = i * anglePerSeg;
      const endAngle = (i + 1) * anglePerSeg;

      // Draw segment wedge
      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);
      this.ctx.arc(0, 0, radius, startAngle, endAngle);
      this.ctx.closePath();
      this.ctx.fillStyle = seg.color;
      this.ctx.fill();
      this.ctx.lineWidth = 3;
      this.ctx.strokeStyle = "#FFFFFF";
      this.ctx.stroke();

      // Draw text & icon
      this.ctx.save();
      this.ctx.rotate(startAngle + anglePerSeg / 2);
      this.ctx.textAlign = "right";
      this.ctx.fillStyle = "#FFFFFF";
      this.ctx.font = "bold 15px 'Fredoka', cursive, sans-serif";
      this.ctx.fillText(`${seg.icon} ${seg.label}`, radius - 20, 6);
      this.ctx.restore();
    }

    this.ctx.restore();

    // Draw center hub pin
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, 24, 0, Math.PI * 2);
    this.ctx.fillStyle = "#FFFFFF";
    this.ctx.fill();
    this.ctx.lineWidth = 4;
    this.ctx.strokeStyle = "#2C2738";
    this.ctx.stroke();
    this.ctx.font = "bold 16px sans-serif";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText("🎡", centerX, centerY);

    // Draw fixed top pointer arrow
    this.ctx.beginPath();
    this.ctx.moveTo(centerX - 14, 6);
    this.ctx.lineTo(centerX + 14, 6);
    this.ctx.lineTo(centerX, 28);
    this.ctx.closePath();
    this.ctx.fillStyle = "#FFB800";
    this.ctx.fill();
    this.ctx.lineWidth = 2;
    this.ctx.strokeStyle = "#2C2738";
    this.ctx.stroke();
  }

  spin() {
    if (this.isSpinning) return;
    this.isSpinning = true;

    const resultBox = document.getElementById('wheel-result-card');
    if (resultBox) resultBox.style.display = 'none';

    // Random spin power between 5 and 9 full rotations
    const totalSpinTime = 4200; // ms
    const initialVelocity = 0.35 + Math.random() * 0.25;
    this.spinVelocity = initialVelocity;

    const startTime = Date.now();
    let lastTickAngle = this.currentAngle;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = elapsed / totalSpinTime;

      if (progress < 1) {
        // Smooth cubic deceleration
        const easeOut = 1 - Math.pow(progress, 3);
        const currentSpeed = initialVelocity * easeOut;
        this.currentAngle += currentSpeed;

        // Sound tick on segment pass
        if (Math.abs(this.currentAngle - lastTickAngle) > 0.4) {
          if (window.soundManager) window.soundManager.playBoop();
          lastTickAngle = this.currentAngle;
        }

        this.drawWheel();
        requestAnimationFrame(animate);
      } else {
        this.isSpinning = false;
        this.drawWheel();
        this.calculateWinner();
      }
    };

    requestAnimationFrame(animate);
  }

  calculateWinner() {
    const numSegments = this.segments.length;
    const anglePerSeg = (Math.PI * 2) / numSegments;
    const normalizedAngle = (Math.PI * 2 - (this.currentAngle % (Math.PI * 2))) % (Math.PI * 2);
    // Pointer is at the top (3*PI/2)
    const pointerOffset = (Math.PI * 1.5) % (Math.PI * 2);
    const winIndex = Math.floor(((normalizedAngle + pointerOffset) % (Math.PI * 2)) / anglePerSeg);

    const winner = this.segments[winIndex] || this.segments[0];

    // Award stars in sticker book
    if (window.stickerBook && winner.stars) {
      window.stickerBook.addStars(winner.stars);
    }
    if (window.soundManager) window.soundManager.playFanfare();

    this.showReward(winner);
  }

  showReward(winner) {
    const resultBox = document.getElementById('wheel-result-card');
    if (!resultBox) return;

    resultBox.style.display = 'block';
    resultBox.innerHTML = `
      <div style="font-size:48px; margin-bottom:6px;">${winner.icon}</div>
      <h4 style="font-family:var(--font-display); font-size:22px; color:var(--primary); margin-bottom:6px;">
        ${winner.label}!
      </h4>
      <p style="font-size:15px; font-weight:600; color:var(--text-main); margin-bottom:14px;">
        🎉 You won <span style="color:#FFB800;">+${winner.stars} Stars</span> and unlocked this exciting quest!
      </p>

      <button type="button" class="submit-search-btn" style="margin:0 auto;" onclick="window.curiosityWheel.launchQuest('${winner.type}', '${winner.targetId || ''}')">
        <span>Play & Explore Quest Now!</span> 🚀
      </button>
    `;
  }

  launchQuest(type, targetId) {
    this.close();

    if (type === 'coloring' && window.coloringStudio) {
      window.coloringStudio.open();
      if (targetId) window.coloringStudio.selectTemplate(targetId);
    } else if (type === 'wonder' && window.wonderBox) {
      window.wonderBox.open();
      if (targetId) window.wonderBox.showDetail(targetId);
    } else if (type === 'story' && window.storyReader) {
      window.storyReader.open();
      if (targetId) window.storyReader.openStory(targetId);
    } else if (type === 'lab' && window.interactiveReader) {
      window.interactiveReader.open(targetId);
    } else if (type === 'arcade' && window.kidGames) {
      window.kidGames.open(targetId || 'fossil');
    }
  }
}

window.curiosityWheel = new CuriosityWheelManager();
