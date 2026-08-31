import { SEASONS, COLOR_PALETTES } from '../theme/SeasonManager.js';
import { createIcons, Sparkles, Sun, Moon, CloudRain, Snowflake, Flower2, Volume2, VolumeX, Share2, Download, Sliders, RefreshCw, Layers, Check, Copy, Zap, User, Eye, Edit3, Scan, Mail, Box, QrCode, Armchair, Bed } from 'lucide';

/**
 * UI Manager
 * Connects DOM elements, inputs, season buttons, tree studio, export dialogs,
 * and URL State / View-Only Presentation Mode.
 */
export class UIManager {
  constructor(sceneManager, themeManager, soundSynth) {
    this.scene = sceneManager;
    this.theme = themeManager;
    this.sound = soundSynth;

    this.selectedTreeType = 'sakura';
    this.canopyRadius = 11.8;
    this.leafCount = 3500;
    this.leafSize = 0.68;
    this.branchComplexity = 1.0;
    this.windStrength = 1.0;

    // URL & View Mode State
    this.qrId = 'qr_' + Math.random().toString(36).substring(2, 8);
    this.isViewMode = false;

    this.init();
  }

  init() {
    this._parseInitialURL();
    this.bindModeToggle();
    this.bindViewMode();
    this.bindInput();
    this.bindSeasons();
    this.bindPalettes();
    this.bindDayNight();
    this.bindPerformanceMode();
    this.bindExplorerMode();
    this.bindAudio();
    this.bindCustomizer();
    this.bindExport();

    createIcons({
      icons: {
        Sparkles,
        Sun,
        Moon,
        CloudRain,
        Snowflake,
        Flower2,
        Volume2,
        VolumeX,
        Share2,
        Download,
        Sliders,
        RefreshCw,
        Layers,
        Check,
        Copy,
        Zap,
        User,
        Eye,
        Edit3,
        Scan,
        Mail,
        Box,
        QrCode,
        Armchair,
        Bed,
      },
    });
  }

  _parseInitialURL() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('id')) {
      this.qrId = params.get('id');
    }
    const idEl = document.getElementById('qr-id-text');
    if (idEl) idEl.innerText = this.qrId;

    // 1. Synchronize Season
    const season = params.get('season');
    if (season && SEASONS[season]) {
      this.theme.currentSeason = season;
      document.querySelectorAll('.season-tab-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.season === season);
      });
    }

    // 2. Synchronize Day / Night Lighting
    const isNight = params.get('night') === '1' || params.get('night') === 'true';
    this.theme.isNight = isNight;
    document.body.classList.toggle('night-mode', isNight);
    const dayNightBtn = document.getElementById('daynight-toggle-btn');
    if (dayNightBtn) {
      dayNightBtn.classList.toggle('night-active', isNight);
      dayNightBtn.innerHTML = `<i data-lucide="${isNight ? 'sun' : 'moon'}"></i>`;
    }

    // 3. Synchronize Color Palette / Particle Colors
    const paletteId = params.get('palette');
    if (paletteId) {
      const palette = COLOR_PALETTES.find(p => p.id === paletteId);
      if (palette) {
        this.theme.customPalette = palette;
        document.querySelectorAll('.palette-dot').forEach((dot, idx) => {
          dot.classList.toggle('active', COLOR_PALETTES[idx]?.id === paletteId);
        });
      }
    }

    // Notify theme changes to Sky, Lighting, Weather Particles & Island
    this.theme.notify();

    // 4. Custom Tree & Foliage parameters
    let customTree = false;
    if (params.get('tree')) { this.selectedTreeType = params.get('tree'); customTree = true; }
    if (params.get('radius')) { this.canopyRadius = parseFloat(params.get('radius')); customTree = true; }
    if (params.get('leafCount')) { this.leafCount = parseInt(params.get('leafCount'), 10); customTree = true; }
    if (params.get('leafSize')) { this.leafSize = parseFloat(params.get('leafSize')); customTree = true; }
    if (params.get('branch')) { this.branchComplexity = parseFloat(params.get('branch')); customTree = true; }
    if (params.get('wind')) { this.windStrength = parseFloat(params.get('wind')); customTree = true; }

    if (customTree) {
      this.applyTreeSettings();
    }

    // 5. Build QR content with full active theme state
    const data = params.get('data') || params.get('text');
    const input = document.getElementById('qr-url-input');
    if (data) {
      if (input) input.value = data;
      this.scene.setQRContent(data);
    } else {
      this.scene.setQRContent('https://gmail.com');
    }

    // 6. Camera Orientation Restoration
    const th = parseFloat(params.get('th'));
    const ph = parseFloat(params.get('ph'));
    if (!isNaN(th) && !isNaN(ph)) {
      this.scene.setCameraOrientation(th, ph);
    }

    // 7. Exploration in View Mode Flag
    const exploreParam = params.get('explore');
    this.allowExploreInView = exploreParam !== '0' && exploreParam !== 'false';

    const viewExploreBtn = document.getElementById('view-explore-btn');
    if (viewExploreBtn) {
      viewExploreBtn.style.display = this.allowExploreInView ? 'flex' : 'none';
    }

    // 8. View-Only Presentation Mode
    const mode = params.get('mode') || (params.get('view') === '1' ? 'view' : 'edit');
    if (mode === 'view') {
      this.setViewMode(true, false);
    } else {
      this._updateURL('edit');
    }
  }

  generateExportLink() {
    const input = document.getElementById('qr-url-input');
    const text = input ? input.value.trim() : 'https://gmail.com';
    const season = this.theme.activeConfig.id;
    const isNight = this.theme.isNight;
    const cam = this.scene.getCameraOrientation();

    const params = new URLSearchParams();
    params.set('id', this.qrId);
    params.set('data', text);
    params.set('season', season);
    if (isNight) params.set('night', '1');
    if (this.theme.customPalette) params.set('palette', this.theme.customPalette.id);

    // Exploration allowed flag
    if (this.allowExploreInView) {
      params.set('explore', '1');
    }

    // Include custom tree parameters if modified
    if (this.selectedTreeType !== 'sakura') params.set('tree', this.selectedTreeType);
    if (this.canopyRadius !== 11.8) params.set('radius', this.canopyRadius);
    if (this.leafCount !== 3500) params.set('leafCount', this.leafCount);
    if (this.leafSize !== 0.68) params.set('leafSize', this.leafSize);
    if (this.branchComplexity !== 1.0) params.set('branch', this.branchComplexity);
    if (this.windStrength !== 1.0) params.set('wind', this.windStrength);

    // Camera Orientation
    if (cam) {
      params.set('th', Math.round(cam.theta * 1000) / 1000);
      params.set('ph', Math.round(cam.phi * 1000) / 1000);
    }

    // Locked View-Only Mode for embedding & showcase
    params.set('mode', 'view');

    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  }

  _updateURL(mode = this.isViewMode ? 'view' : 'edit') {
    const input = document.getElementById('qr-url-input');
    const text = input ? input.value.trim() : 'https://gmail.com';
    const season = this.theme.activeConfig.id;
    const isNight = this.theme.isNight;
    const cam = this.scene.getCameraOrientation();

    const params = new URLSearchParams();
    params.set('id', this.qrId);
    params.set('data', text);
    params.set('season', season);
    if (isNight) params.set('night', '1');
    if (this.theme.customPalette) params.set('palette', this.theme.customPalette.id);
    if (this.allowExploreInView) params.set('explore', '1');

    if (this.selectedTreeType !== 'sakura') params.set('tree', this.selectedTreeType);
    if (this.canopyRadius !== 11.8) params.set('radius', this.canopyRadius);
    if (this.leafCount !== 3500) params.set('leafCount', this.leafCount);
    if (this.leafSize !== 0.68) params.set('leafSize', this.leafSize);
    if (this.branchComplexity !== 1.0) params.set('branch', this.branchComplexity);
    if (this.windStrength !== 1.0) params.set('wind', this.windStrength);

    if (cam) {
      params.set('th', Math.round(cam.theta * 1000) / 1000);
      params.set('ph', Math.round(cam.phi * 1000) / 1000);
    }

    params.set('mode', mode);

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', newUrl);

    const idEl = document.getElementById('qr-id-text');
    if (idEl) idEl.innerText = this.qrId;
  }

  setViewMode(isView, updateHistory = true) {
    this.isViewMode = isView;
    document.body.classList.toggle('view-only-mode', isView);

    if (updateHistory) {
      this._updateURL(isView ? 'view' : 'edit');
    }
  }

  bindViewMode() {
    const headerShareBtn = document.getElementById('header-share-btn');
    const enterViewBtn = document.getElementById('enter-view-btn');
    const topQRToggleBtn = document.getElementById('top-qr-toggle-btn');
    const viewExploreBtn = document.getElementById('view-explore-btn');
    const bottomToggleBtn = document.getElementById('view-toggle-btn');
    const explorerBtn = document.getElementById('explorer-toggle-btn');
    const hud = document.getElementById('explorer-hud');

    if (viewExploreBtn) {
      viewExploreBtn.style.display = this.allowExploreInView ? 'flex' : 'none';
      viewExploreBtn.addEventListener('click', () => {
        const isExplorer = this.scene.toggleExplorerMode();
        viewExploreBtn.classList.toggle('qr-active', isExplorer);
        if (explorerBtn) {
          explorerBtn.classList.toggle('active', isExplorer);
          explorerBtn.querySelector('span').innerText = isExplorer ? 'Exit Explore' : 'Explore';
        }
        if (hud) hud.classList.toggle('hidden', !isExplorer);
        const actionBar = document.getElementById('explorer-action-bar');
        if (actionBar) actionBar.classList.toggle('hidden', !isExplorer);
        const benchPrompt = document.getElementById('bench-prompt');
        if (benchPrompt && !isExplorer) benchPrompt.classList.add('hidden');
        this.sound.playChime(isExplorer ? 660 : 440, 0.3, 0.05);
      });
    }

    if (headerShareBtn) {
      headerShareBtn.addEventListener('click', () => {
        const link = this.generateExportLink();
        navigator.clipboard.writeText(link);
        const originalText = headerShareBtn.querySelector('span').innerText;
        headerShareBtn.querySelector('span').innerText = 'Link Copied!';
        headerShareBtn.classList.add('active');
        this.sound.playChime(770, 0.35, 0.05);

        setTimeout(() => {
          headerShareBtn.querySelector('span').innerText = originalText;
          headerShareBtn.classList.remove('active');
        }, 2000);
      });
    }

    if (enterViewBtn) {
      enterViewBtn.addEventListener('click', () => {
        this.setViewMode(!this.isViewMode);
        this.sound.playChime(680, 0.3, 0.04);
      });
    }

    if (topQRToggleBtn) {
      topQRToggleBtn.addEventListener('click', async () => {
        const isQR = await this.scene.toggleQRMode();
        topQRToggleBtn.classList.toggle('qr-active', isQR);
        topQRToggleBtn.innerHTML = `<i data-lucide="${isQR ? 'box' : 'scan'}"></i>`;
        createIcons({ icons: { Box, Scan } });

        if (bottomToggleBtn) {
          bottomToggleBtn.innerText = isQR ? 'Tap to see the tree' : 'Tap the tree to see QR code';
          bottomToggleBtn.classList.toggle('qr-active', isQR);
        }
      });
    }
  }

  bindExplorerMode() {
    const btn = document.getElementById('explorer-toggle-btn');
    const viewExploreBtn = document.getElementById('view-explore-btn');
    const hud = document.getElementById('explorer-hud');
    const actionBar = document.getElementById('explorer-action-bar');
    const benchPrompt = document.getElementById('bench-prompt');
    const sitBtn = document.getElementById('sit-action-btn');
    const sitLabel = document.getElementById('sit-btn-label');
    const lieBtn = document.getElementById('lie-action-btn');
    const lieLabel = document.getElementById('lie-btn-label');

    const updateExplorerUI = (isActive) => {
      if (btn) {
        btn.classList.toggle('active', isActive);
        btn.querySelector('span').innerText = isActive ? 'Exit Explore' : 'Explore';
      }
      if (viewExploreBtn) viewExploreBtn.classList.toggle('qr-active', isActive);
      if (hud) hud.classList.toggle('hidden', !isActive);
      if (actionBar) actionBar.classList.toggle('hidden', !isActive);
      if (benchPrompt && !isActive) benchPrompt.classList.add('hidden');
    };

    if (btn) {
      btn.addEventListener('click', () => {
        const isExplorer = this.scene.toggleExplorerMode();
        updateExplorerUI(isExplorer);
        this.sound.playChime(isExplorer ? 660 : 440, 0.3, 0.05);
      });
    }

    if (sitBtn) {
      sitBtn.addEventListener('click', () => {
        if (this.scene.playerController) {
          this.scene.playerController.toggleSit();
          this.sound.playChime(580, 0.25, 0.04);
        }
      });
    }

    if (lieBtn) {
      lieBtn.addEventListener('click', () => {
        if (this.scene.playerController) {
          this.scene.playerController.toggleLieDown();
          this.sound.playChime(480, 0.25, 0.04);
        }
      });
    }

    if (this.scene.playerController) {
      this.scene.playerController.onNearBench = (bench) => {
        if (benchPrompt) {
          if (bench && this.scene.playerController.posture === 'stand') {
            benchPrompt.classList.remove('hidden');
          } else {
            benchPrompt.classList.add('hidden');
          }
        }
      };

      this.scene.playerController.onPostureChange = (posture, isBench) => {
        if (sitBtn && sitLabel) {
          const isSitting = posture === 'sit';
          sitBtn.classList.toggle('active', isSitting);
          sitLabel.innerText = isSitting ? (isBench ? 'Stand Up' : 'Stand Up') : (isBench ? 'Sit on Bench' : 'Sit');
        }
        if (lieBtn && lieLabel) {
          const isLying = posture === 'lie';
          lieBtn.classList.toggle('active', isLying);
          lieLabel.innerText = isLying ? 'Get Up' : 'Lie Down';
        }
      };
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.scene.playerController?.isActive) {
        this.scene.toggleExplorerMode();
        updateExplorerUI(false);
        this.sound.playChime(440, 0.3, 0.05);
      }
    });
  }

  bindPerformanceMode() {
    const btn = document.getElementById('perf-toggle-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const isPerf = this.scene.togglePerformanceMode();
      btn.classList.toggle('active', isPerf);
      btn.querySelector('span').innerText = isPerf ? 'Eco: ON' : 'Performance';
      this.sound.playChime(isPerf ? 520 : 780, 0.25, 0.04);
    });
  }

  bindDayNight() {
    const btn = document.getElementById('daynight-toggle-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const isNight = this.theme.toggleDayNight();
      btn.innerHTML = `<i data-lucide="${isNight ? 'sun' : 'moon'}"></i>`;
      btn.classList.toggle('night-active', isNight);
      document.body.classList.toggle('night-mode', isNight);
      this.sound.playChime(isNight ? 440 : 880, 0.4, 0.05);

      this._updateURL();

      createIcons({
        icons: { Sun, Moon },
      });
    });
  }

  bindModeToggle() {
    const toggleBtn = document.getElementById('view-toggle-btn');
    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', async () => {
      const isQR = await this.scene.toggleQRMode();
      toggleBtn.innerText = isQR ? 'Tap to see the tree' : 'Tap the tree to see QR code';
      toggleBtn.classList.toggle('qr-active', isQR);
    });
  }

  bindInput() {
    const input = document.getElementById('qr-url-input');
    if (!input) return;

    let debounceTimer;
    input.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const val = e.target.value.trim();
        this.scene.setQRContent(val || 'https://gmail.com');
        this._updateURL();
      }, 350);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        clearTimeout(debounceTimer);
        const val = input.value.trim();
        this.scene.setQRContent(val || 'https://gmail.com');
        this._updateURL();
        input.blur();
      }
    });
  }

  bindSeasons() {
    const seasonKeys = ['spring', 'summer', 'autumn', 'winter'];
    seasonKeys.forEach(seasonId => {
      const btn = document.querySelector(`[data-season="${seasonId}"]`);
      if (!btn) return;

      btn.addEventListener('click', () => {
        document.querySelectorAll('.season-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        this.theme.setSeason(seasonId);
        this.sound.setSeason(seasonId);
        this.sound.playChime(600, 0.4, 0.05);

        const cfg = this.theme.activeConfig;
        this.scene.setTreeCustomization({
          foliageColors: cfg.treeColors,
          trunkColor: cfg.trunkColor,
        });

        this._updateURL();
      });
    });
  }

  bindPalettes() {
    const container = document.getElementById('color-swatches');
    if (!container) return;

    container.innerHTML = '';
    COLOR_PALETTES.forEach((palette, idx) => {
      const dot = document.createElement('button');
      dot.className = `palette-dot ${idx === 0 ? 'active' : ''}`;
      dot.style.backgroundColor = palette.color;
      dot.title = palette.name;
      dot.setAttribute('aria-label', palette.name);

      dot.addEventListener('click', () => {
        document.querySelectorAll('.palette-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');

        this.theme.setPalette(palette.id);
        const cfg = this.theme.activeConfig;
        this.scene.setTreeCustomization({
          foliageColors: cfg.treeColors,
        });
        this.sound.playChime(700 + idx * 80, 0.3, 0.04);
        this._updateURL();
      });

      container.appendChild(dot);
    });
  }

  bindAudio() {
    const audioBtn = document.getElementById('audio-toggle-btn');
    if (!audioBtn) return;

    audioBtn.addEventListener('click', () => {
      const isPlaying = this.sound.toggle();
      audioBtn.classList.toggle('playing', isPlaying);
      audioBtn.innerHTML = isPlaying
        ? '<i data-lucide="volume-2"></i>'
        : '<i data-lucide="volume-x"></i>';
      createIcons({ icons: { Volume2, VolumeX } });
    });
  }

  bindCustomizer() {
    const customizerToggle = document.getElementById('customizer-toggle-btn');
    const customizerDrawer = document.getElementById('customizer-drawer');
    const closeDrawerBtn = document.getElementById('close-drawer-btn');

    if (customizerToggle && customizerDrawer) {
      customizerToggle.addEventListener('click', () => {
        customizerDrawer.classList.toggle('open');
      });
    }

    if (closeDrawerBtn && customizerDrawer) {
      closeDrawerBtn.addEventListener('click', () => {
        customizerDrawer.classList.remove('open');
      });
    }

    // Species Cards
    const treeCards = document.querySelectorAll('.tree-style-card');
    treeCards.forEach(card => {
      card.addEventListener('click', () => {
        treeCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');

        this.selectedTreeType = card.dataset.treeType;
        this.applyTreeSettings();
      });
    });

    // Canopy Radius / QR Coverage Slider
    const canopySlider = document.getElementById('canopy-radius-slider');
    const canopyVal = document.getElementById('canopy-radius-val');
    if (canopySlider && canopyVal) {
      canopySlider.addEventListener('input', (e) => {
        this.canopyRadius = parseFloat(e.target.value);
        canopyVal.innerText = `${Math.round((this.canopyRadius / 10) * 100)}% Coverage`;
        this.applyTreeSettings();
      });
    }

    // Leaf Count Slider
    const leafCountSlider = document.getElementById('leaf-count-slider');
    const leafCountVal = document.getElementById('leaf-count-val');
    if (leafCountSlider && leafCountVal) {
      leafCountSlider.addEventListener('input', (e) => {
        this.leafCount = parseInt(e.target.value);
        leafCountVal.innerText = `${this.leafCount.toLocaleString()} Leaves`;
        this.applyTreeSettings();
      });
    }

    // Leaf Size Slider
    const leafSizeSlider = document.getElementById('leaf-size-slider');
    const leafSizeVal = document.getElementById('leaf-size-val');
    if (leafSizeSlider && leafSizeVal) {
      leafSizeSlider.addEventListener('input', (e) => {
        this.leafSize = parseFloat(e.target.value);
        leafSizeVal.innerText = `${this.leafSize.toFixed(2)}`;
        this.applyTreeSettings();
      });
    }

    // Branch Complexity Slider
    const branchSlider = document.getElementById('branch-comp-slider');
    const branchVal = document.getElementById('branch-comp-val');
    if (branchSlider && branchVal) {
      branchSlider.addEventListener('input', (e) => {
        this.branchComplexity = parseFloat(e.target.value);
        branchVal.innerText = `${Math.round(this.branchComplexity * 100)}%`;
        this.applyTreeSettings();
      });
    }

    // Wind Dynamics Slider
    const windSlider = document.getElementById('wind-slider');
    const windVal = document.getElementById('wind-val');
    if (windSlider && windVal) {
      windSlider.addEventListener('input', (e) => {
        this.windStrength = parseFloat(e.target.value);
        windVal.innerText = `${Math.round(this.windStrength * 100)}%`;
        this.applyTreeSettings();
      });
    }
  }

  applyTreeSettings() {
    const cfg = this.theme.activeConfig;
    this.scene.setTreeCustomization({
      treeType: this.selectedTreeType,
      canopyRadius: this.canopyRadius,
      leafCount: this.leafCount,
      leafSize: this.leafSize,
      branchComplexity: this.branchComplexity,
      windStrength: this.windStrength,
      foliageColors: cfg.treeColors,
      trunkColor: cfg.trunkColor,
    });
    this._updateURL();
  }

  bindExport() {
    const exportBtn = document.getElementById('export-btn');
    const exportModal = document.getElementById('export-modal');
    const closeExportBtn = document.getElementById('close-export-btn');

    if (exportBtn && exportModal) {
      exportBtn.addEventListener('click', () => {
        exportModal.classList.add('open');
      });
    }

    if (closeExportBtn && exportModal) {
      closeExportBtn.addEventListener('click', () => {
        exportModal.classList.remove('open');
      });
    }

    const downloadQRBtn = document.getElementById('download-scannable-btn');
    if (downloadQRBtn) {
      downloadQRBtn.addEventListener('click', () => {
        this.scene.exportImage('scannable');
        exportModal?.classList.remove('open');
      });
    }

    const downloadDioramaBtn = document.getElementById('download-diorama-btn');
    if (downloadDioramaBtn) {
      downloadDioramaBtn.addEventListener('click', () => {
        this.scene.exportImage('diorama-3d');
        exportModal?.classList.remove('open');
      });
    }

    const copyViewBtn = document.getElementById('copy-view-link-btn');
    if (copyViewBtn) {
      copyViewBtn.addEventListener('click', () => {
        const input = document.getElementById('qr-url-input');
        const text = input ? input.value.trim() : 'https://gmail.com';
        const params = new URLSearchParams({
          id: this.qrId,
          data: text,
          season: this.theme.activeConfig.id,
          mode: 'view',
        });
        if (this.theme.isNight) params.set('night', '1');

        const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
        navigator.clipboard.writeText(shareUrl);
        copyViewBtn.querySelector('span').innerText = 'View Link Copied!';
        setTimeout(() => {
          copyViewBtn.querySelector('span').innerText = 'Copy View-Only Link';
        }, 1800);
      });
    }

    const copyEditBtn = document.getElementById('copy-edit-link-btn');
    if (copyEditBtn) {
      copyEditBtn.addEventListener('click', () => {
        const input = document.getElementById('qr-url-input');
        const text = input ? input.value.trim() : 'https://gmail.com';
        const params = new URLSearchParams({
          id: this.qrId,
          data: text,
          season: this.theme.activeConfig.id,
          mode: 'edit',
        });
        if (this.theme.isNight) params.set('night', '1');

        const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
        navigator.clipboard.writeText(shareUrl);
        copyEditBtn.querySelector('span').innerText = 'Edit Link Copied!';
        setTimeout(() => {
          copyEditBtn.querySelector('span').innerText = 'Copy Editable Link';
        }, 1800);
      });
    }
  }
}
