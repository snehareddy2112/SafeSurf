/**
 * Safe Surfing for Kids - Interactive Doodle Pad & Sticker Canvas
 */

class DoodlePad {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.isDrawing = false;
    this.color = '#FF4B72';
    this.brushSize = 8;
    this.tool = 'brush'; // 'brush' | 'rainbow' | 'eraser' | 'sticker'
    this.selectedSticker = '⭐';
    this.hue = 0;
    this.lastX = 0;
    this.lastY = 0;
  }

  init() {
    this.canvas = document.getElementById('doodle-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    this.setupListeners();
  }

  resizeCanvas() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      // Save current content
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = this.canvas.width;
      tempCanvas.height = this.canvas.height;
      const tempCtx = tempCanvas.getContext('2d');
      tempCtx.drawImage(this.canvas, 0, 0);

      this.canvas.width = rect.width;
      this.canvas.height = rect.height;

      // Restore white background
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.drawImage(tempCanvas, 0, 0);
    }
  }

  setupListeners() {
    if (!this.canvas) return;

    const start = (e) => {
      this.isDrawing = true;
      const pos = this.getPos(e);
      this.lastX = pos.x;
      this.lastY = pos.y;

      if (this.tool === 'sticker') {
        this.placeSticker(pos.x, pos.y);
      } else {
        this.draw(e);
      }
    };

    const move = (e) => {
      if (!this.isDrawing) return;
      if (this.tool !== 'sticker') {
        this.draw(e);
      }
    };

    const stop = () => {
      this.isDrawing = false;
    };

    // Mouse events
    this.canvas.addEventListener('mousedown', start);
    this.canvas.addEventListener('mousemove', move);
    this.canvas.addEventListener('mouseup', stop);
    this.canvas.addEventListener('mouseleave', stop);

    // Touch events for tablets/phones
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      start(e.touches[0]);
    }, { passive: false });

    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      move(e.touches[0]);
    }, { passive: false });

    this.canvas.addEventListener('touchend', stop);
  }

  getPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  draw(e) {
    const pos = this.getPos(e);
    this.ctx.beginPath();
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.moveTo(this.lastX, this.lastY);
    this.ctx.lineTo(pos.x, pos.y);

    if (this.tool === 'eraser') {
      this.ctx.strokeStyle = '#FFFFFF';
      this.ctx.lineWidth = this.brushSize * 2.5;
    } else if (this.tool === 'rainbow') {
      this.ctx.strokeStyle = `hsl(${this.hue}, 100%, 50%)`;
      this.ctx.lineWidth = this.brushSize;
      this.hue = (this.hue + 8) % 360;
    } else {
      this.ctx.strokeStyle = this.color;
      this.ctx.lineWidth = this.brushSize;
    }

    this.ctx.stroke();
    this.lastX = pos.x;
    this.lastY = pos.y;
  }

  placeSticker(x, y) {
    this.ctx.font = `${this.brushSize * 4}px sans-serif`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(this.selectedSticker, x, y);
    if (window.soundManager) window.soundManager.playPop();
  }

  setColor(c) {
    this.color = c;
    this.tool = 'brush';
  }

  setRainbow() {
    this.tool = 'rainbow';
  }

  setEraser() {
    this.tool = 'eraser';
  }

  setSticker(s) {
    this.selectedSticker = s;
    this.tool = 'sticker';
  }

  setSize(s) {
    this.brushSize = s;
  }

  clear() {
    if (!this.ctx || !this.canvas) return;
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    if (window.soundManager) window.soundManager.playOops();
  }

  download() {
    if (!this.canvas) return;
    const link = document.createElement('a');
    link.download = `my-kid-art-${Date.now()}.png`;
    link.href = this.canvas.toDataURL('image/png');
    link.click();
    if (window.soundManager) window.soundManager.playFanfare();
  }
}

window.doodlePad = new DoodlePad();
