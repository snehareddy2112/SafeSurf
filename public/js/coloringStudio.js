/**
 * Safe Surfing for Kids - Dedicated Coloring Studio & Templates
 * Supports 25 Vector Templates, Bucket Fill, Freehand Brush, and Stickers
 */

class ColoringStudioManager {
  constructor() {
    this.templates = [];
    this.currentTemplate = null;
    this.activeColor = '#FF4B72';
    this.activeCategory = 'All';
    this.tool = 'bucket'; // 'bucket' | 'brush'
    this.colors = [
      '#FF4B72', '#FF8A00', '#FFD166', '#00C389', 
      '#00B4D8', '#3B82F6', '#7952FC', '#E91E63',
      '#8D5B4C', '#222222', '#FFFFFF', '#A5B4FC'
    ];
  }

  async init() {
    try {
      const res = await fetch('/api/coloring-templates');
      this.templates = await res.json();
      this.currentTemplate = this.templates[0];
    } catch (e) {
      console.warn('Failed to load coloring templates:', e);
    }
  }

  open() {
    const modal = document.getElementById('coloring-modal');
    if (!modal) return;
    modal.classList.add('open');
    this.renderStudio();
    if (window.soundManager) window.soundManager.playPop();
  }

  close() {
    const modal = document.getElementById('coloring-modal');
    if (modal) modal.classList.remove('open');
  }

  setCategoryFilter(cat) {
    this.activeCategory = cat;
    this.renderStudio();
    if (window.soundManager) window.soundManager.playPop();
  }

  renderStudio() {
    const templateList = document.getElementById('coloring-template-choices');
    const colorSwatches = document.getElementById('coloring-swatches');
    const categoryPillsContainer = document.getElementById('coloring-category-pills');

    // Render category filters
    if (categoryPillsContainer) {
      const cats = ['All', 'Prehistoric', 'Space', 'Fantasy', 'Animals', 'Vehicles & Tech', 'Yummy Treats', 'Nature'];
      categoryPillsContainer.innerHTML = cats.map(c => `
        <button type="button" class="quick-pill ${this.activeCategory === c ? 'active' : ''}" style="${this.activeCategory === c ? 'background:var(--primary); color:white;' : ''}" onclick="window.coloringStudio.setCategoryFilter('${c}')">
          ${c}
        </button>
      `).join('');
    }

    // Filter templates
    const filtered = this.templates.filter(tpl => {
      if (this.activeCategory === 'All') return true;
      return tpl.category === this.activeCategory;
    });

    // Render templates sidebar
    if (templateList) {
      templateList.innerHTML = filtered.map(tpl => `
        <div class="template-card-choice ${this.currentTemplate?.id === tpl.id ? 'active' : ''}" onclick="window.coloringStudio.selectTemplate('${tpl.id}')">
          <span style="font-size:26px;">${tpl.icon}</span>
          <div style="flex:1;">
            <div style="font-family:var(--font-display); font-size:14px; font-weight:700;">${tpl.name}</div>
            <div style="font-size:11px; color:var(--text-muted);">${tpl.category}</div>
          </div>
        </div>
      `).join('');
    }

    // Render color swatches
    if (colorSwatches) {
      colorSwatches.innerHTML = this.colors.map(c => `
        <button type="button" style="width:32px; height:32px; background:${c}; border:${this.activeColor === c ? '3px solid #2C2738' : '2px solid white'}; border-radius:50%; cursor:pointer; box-shadow:var(--shadow-sm); transform:${this.activeColor === c ? 'scale(1.18)' : 'scale(1)'};" onclick="window.coloringStudio.setColor('${c}')"></button>
      `).join('');
    }

    this.renderCurrentSVG();
  }

  selectTemplate(id) {
    const found = this.templates.find(t => t.id === id);
    if (found) {
      this.currentTemplate = found;
      this.renderStudio();
      if (window.soundManager) window.soundManager.playPop();
    }
  }

  setColor(c) {
    this.activeColor = c;
    this.renderStudio();
    if (window.soundManager) window.soundManager.playBoop();
  }

  renderCurrentSVG() {
    const container = document.getElementById('coloring-canvas-svg');
    if (!container || !this.currentTemplate) return;

    let svgElements = '';
    this.currentTemplate.elements.forEach((elem, index) => {
      if (elem.type === 'path') {
        svgElements += `<path d="${elem.d}" fill="${elem.fill || '#FFFFFF'}" stroke="${elem.stroke}" stroke-width="${elem.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" class="colorable-segment" data-idx="${index}" />`;
      } else if (elem.type === 'circle') {
        svgElements += `<circle cx="${elem.cx}" cy="${elem.cy}" r="${elem.r}" fill="${elem.fill || '#FFFFFF'}" stroke="${elem.stroke}" stroke-width="${elem.strokeWidth}" class="colorable-segment" data-idx="${index}" />`;
      } else if (elem.type === 'rect') {
        svgElements += `<rect x="${elem.x}" y="${elem.y}" width="${elem.width}" height="${elem.height}" rx="${elem.rx || 0}" fill="${elem.fill || '#FFFFFF'}" stroke="${elem.stroke}" stroke-width="${elem.strokeWidth}" class="colorable-segment" data-idx="${index}" />`;
      }
    });

    container.innerHTML = `
      <svg viewBox="0 0 400 400" width="100%" height="100%" style="background:#FFFFFF;">
        ${svgElements}
      </svg>
    `;

    // Attach click listeners to segments for Flood Fill Bucket
    container.querySelectorAll('.colorable-segment').forEach(seg => {
      seg.addEventListener('click', (e) => {
        const idx = parseInt(seg.getAttribute('data-idx'), 10);
        this.currentTemplate.elements[idx].fill = this.activeColor;
        seg.setAttribute('fill', this.activeColor);
        if (window.soundManager) window.soundManager.playPop();
      });
    });
  }

  resetCurrentTemplate() {
    if (!this.currentTemplate) return;
    this.currentTemplate.elements.forEach(elem => {
      elem.fill = '#FFFFFF';
    });
    this.renderCurrentSVG();
    if (window.soundManager) window.soundManager.playOops();
  }

  saveArtwork() {
    if (window.stickerBook) {
      window.stickerBook.addStars(10);
    }
    const msg = document.getElementById('coloring-save-toast');
    if (msg) {
      msg.style.display = 'block';
      setTimeout(() => { msg.style.display = 'none'; }, 3000);
    }
    if (window.soundManager) window.soundManager.playFanfare();
  }
}

window.coloringStudio = new ColoringStudioManager();
