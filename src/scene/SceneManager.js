import * as THREE from 'three';
import gsap from 'gsap';
import { QREngine } from '../qrEngine.js';
import { VoxelGrid } from './VoxelGrid.js';
import { TreeBuilder } from './TreeBuilder.js';
import { ParkIsland } from './ParkIsland.js';
import { CelestialSky } from './CelestialSky.js';
import { WeatherParticles } from './WeatherParticles.js';
import { CameraController } from './CameraController.js';
import { PlayerController } from './PlayerController.js';

/**
 * Scene Manager — Master Controller
 *
 * Orchestrates:
 * - Dynamic 3D Floating Island Park (Pagoda, Waterfall, Torii Gate, Lanterns)
 * - Central Anamorphic QR Courtyard & Sakura Tree
 * - Celestial Sun/Moon & Day/Night transitions
 * - Seamless 3D <-> QR top-down morphs
 * - Interactive 3D Avatar Explorer Mode
 */
export class SceneManager {
  constructor(canvasContainer, themeManager, soundSynth) {
    this.container = canvasContainer;
    this.themeManager = themeManager;
    this.soundSynth = soundSynth;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.dirLight = null;
    this.ambLight = null;
    this.hemiLight = null;

    this.parkIsland = null;
    this.celestialSky = null;
    this.voxelGrid = null;
    this.treeBuilder = null;
    this.particles = null;
    this.cameraController = null;
    this.playerController = null;

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.isQRMode = false;
    this.isPerformanceMode = false;
    this.clock = new THREE.Clock();
    this.currentQRData = null;
    this.currentText = 'https://gmail.com';
    this.lastTreeOptions = {};

    this.init();
  }

  async init() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    // 1. Scene
    this.scene = new THREE.Scene();
    const config = this.themeManager.activeConfig;
    this.scene.background = new THREE.Color(config.bg);

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 400);

    // 3. High-Performance Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.container.appendChild(this.renderer.domElement);

    // 4. Lighting
    this._setupLighting(config);

    // 5. Sub-systems
    this.cameraController = new CameraController(this.camera, this.renderer.domElement);
    this.playerController = new PlayerController(this.scene, this.camera, this.renderer.domElement);
    this.celestialSky = new CelestialSky(this.scene);
    this.parkIsland = new ParkIsland(this.scene);
    this.voxelGrid = new VoxelGrid(this.scene);
    this.treeBuilder = new TreeBuilder(this.scene);
    this.particles = new WeatherParticles(this.scene, 220);

    // 6. Initial Build
    await this.setQRContent(this.currentText);

    // 7. Theme Subscription
    this.themeManager.subscribe((cfg) => this._onThemeUpdate(cfg));

    // 8. Event Listeners
    this._setupEvents();

    // 9. Render Loop
    this._animate();
  }

  _setupLighting(config) {
    this.dirLight = new THREE.DirectionalLight(config.sunLight, config.sunIntensity);
    this.dirLight.position.set(28, 44, 28);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 1024;
    this.dirLight.shadow.mapSize.height = 1024;
    this.dirLight.shadow.camera.near = 0.5;
    this.dirLight.shadow.camera.far = 130;
    const d = 34;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -0.0003;
    this.scene.add(this.dirLight);

    this.ambLight = new THREE.AmbientLight(config.ambientLight, config.ambientIntensity);
    this.scene.add(this.ambLight);

    // Warm Vedic Sky & Sandstone Ground Fill
    this.hemiLight = new THREE.HemisphereLight(0xfff8db, 0xc28858, 0.65);
    this.hemiLight.position.set(0, 70, 0);
    this.scene.add(this.hemiLight);
  }

  async setQRContent(text) {
    if (!text || text.trim() === '') text = 'https://gmail.com';
    this.currentText = text;

    try {
      this.currentQRData = await QREngine.generate(text, 'H');
      const config = this.themeManager.activeConfig;

      // 1. Build Island Park
      this.parkIsland.build(config);

      // 2. Build Tree
      this.treeBuilder.build({
        ...this.lastTreeOptions,
        qrMatrix: this.currentQRData.matrix,
        pitch: this.voxelGrid.pitch,
        foliageColors: config.treeColors,
        trunkColor: config.trunkColor,
      });

      // 3. Build Ground Grid
      this.voxelGrid.build(this.currentQRData, config, this.treeBuilder.leafRadius);

      if (this.isQRMode) {
        this.voxelGrid.setQRMode(true, 0);
        this.treeBuilder.setQRMode(true, 0);
        this.parkIsland.setQRMode(true, 0);
      }
    } catch (err) {
      console.error('Failed to set QR content:', err);
    }
  }

  _onThemeUpdate(config) {
    // 1. Background Sky Color
    gsap.to(this.scene.background, {
      r: new THREE.Color(config.bg).r,
      g: new THREE.Color(config.bg).g,
      b: new THREE.Color(config.bg).b,
      duration: 1.0,
    });

    // 2. Dynamic Lighting
    gsap.to(this.dirLight.color, {
      r: new THREE.Color(config.sunLight).r,
      g: new THREE.Color(config.sunLight).g,
      b: new THREE.Color(config.sunLight).b,
      duration: 1.0,
    });
    gsap.to(this.dirLight, { intensity: config.sunIntensity, duration: 1.0 });

    gsap.to(this.ambLight.color, {
      r: new THREE.Color(config.ambientLight).r,
      g: new THREE.Color(config.ambientLight).g,
      b: new THREE.Color(config.ambientLight).b,
      duration: 1.0,
    });
    gsap.to(this.ambLight, { intensity: config.ambientIntensity, duration: 1.0 });

    // 3. Celestial Sun / Moon
    this.celestialSky.setDayNight(config.isNight, 1.2);

    // 4. Park Island
    this.parkIsland.build(config);
    if (this.isQRMode) {
      this.parkIsland.setQRMode(true, 0);
    }

    // 5. Central Tree & Voxel Grid
    if (this.currentQRData) {
      this.treeBuilder.build({
        ...this.lastTreeOptions,
        qrMatrix: this.currentQRData.matrix,
        pitch: this.voxelGrid.pitch,
        foliageColors: config.treeColors,
        trunkColor: config.trunkColor,
      });

      this.voxelGrid.build(this.currentQRData, config, this.treeBuilder.leafRadius);
      if (this.isQRMode) {
        this.voxelGrid.setQRMode(true, 0);
      }
    }

    // 6. Particles
    this.particles.updateConfig(config);
  }

  _setupEvents() {
    window.addEventListener('resize', () => this._onWindowResize());

    this.renderer.domElement.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    this.renderer.domElement.addEventListener('pointerup', (e) => {
      if (!this.pointerDownPos) return;
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist < 6) {
        this._handleClick(e);
      }
    });
  }

  _handleClick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    const targets = [
      ...this.treeBuilder.trunkGroup.children,
      ...this.treeBuilder.branchesGroup.children,
      this.treeBuilder.leafMesh,
    ].filter(Boolean);

    const intersects = this.raycaster.intersectObjects(targets, true);
    if (intersects.length > 0) {
      this.treeBuilder.burstBounce();
      this.particles.burst(new THREE.Vector3(0, 4.5, 0), 50);
      this.soundSynth.playTreeRustle();
    }
  }

  /**
   * Toggle between 3D Diorama (State A) and QR Code (State B).
   * Coordinated transitions across Camera, Tree, Grid, and Park Island.
   */
  async toggleQRMode() {
    this.isQRMode = !this.isQRMode;
    this.soundSynth.playMorphSound(this.isQRMode);

    const duration = this.isQRMode ? 1.8 : 2.6;

    // Coordinated transitions
    this.treeBuilder.setQRMode(this.isQRMode, duration);
    this.voxelGrid.setQRMode(this.isQRMode, duration);
    this.parkIsland.setQRMode(this.isQRMode, duration);
    this.celestialSky.setQRMode(this.isQRMode, duration);
    await this.cameraController.setMode(this.isQRMode, duration);

    return this.isQRMode;
  }

  getCameraOrientation() {
    return this.cameraController?.getOrientation() || { theta: Math.PI / 4, phi: Math.PI / 3.4 };
  }

  setCameraOrientation(theta, phi) {
    this.cameraController?.setOrientation(theta, phi);
  }

  setTreeCustomization(options) {
    this.lastTreeOptions = { ...this.lastTreeOptions, ...options };
    if (this.currentQRData) {
      const cfg = this.themeManager.activeConfig;
      this.treeBuilder.build({
        ...this.lastTreeOptions,
        qrMatrix: this.currentQRData.matrix,
        pitch: this.voxelGrid.pitch,
        foliageColors: cfg.treeColors,
        trunkColor: cfg.trunkColor,
      });
      this.voxelGrid.build(this.currentQRData, cfg, this.treeBuilder.leafRadius);
    }
    this.treeBuilder.burstBounce();
  }

  exportImage(type = 'scannable') {
    const wasQR = this.isQRMode;

    if (type === 'scannable' && !wasQR) {
      this.treeBuilder.setQRMode(true, 0);
      this.voxelGrid.setQRMode(true, 0);
      this.parkIsland.setQRMode(true, 0);
      this.cameraController.setMode(true, 0);
    }

    this.renderer.render(this.scene, this.camera);
    const dataURL = this.renderer.domElement.toDataURL('image/png');

    if (type === 'scannable' && !wasQR) {
      this.treeBuilder.setQRMode(false, 0);
      this.voxelGrid.setQRMode(false, 0);
      this.parkIsland.setQRMode(false, 0);
      this.cameraController.setMode(false, 0);
    }

    const link = document.createElement('a');
    link.download = `gardenqr-${type}-${Date.now()}.png`;
    link.href = dataURL;
    link.click();
  }

  _onWindowResize() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  toggleExplorerMode() {
    if (!this.playerController) return false;

    if (!this.playerController.isActive) {
      if (this.isQRMode) {
        this.toggleQRMode();
      }
      this.playerController.benches = this.parkIsland?.benches || [];
      this.playerController.activate(new THREE.Vector3(0, 0, 14.0));
    } else {
      this.playerController.deactivate();
      this.cameraController.setMode(false, 0.8);
    }

    return this.playerController.isActive;
  }

  togglePerformanceMode() {
    this.isPerformanceMode = !this.isPerformanceMode;
    return this.isPerformanceMode;
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    // 1. Camera & Player Update
    if (this.playerController && this.playerController.isActive) {
      this.playerController.update(delta, elapsed);
    } else {
      this.cameraController.update(delta);
    }

    // 2. Realistic Dynamic Shadow Tracking to Sun / Moon Position
    if (this.celestialSky && this.dirLight) {
      const celestialPos = this.celestialSky.getActiveLightPos();
      this.dirLight.position.copy(celestialPos);
    }

    // 3. Dynamic Animations (Skipped in Performance Mode)
    if (!this.isPerformanceMode) {
      this.treeBuilder.update(elapsed);
      this.parkIsland.update(elapsed);
      this.celestialSky.update(elapsed);
      this.particles.update(delta, elapsed);
    }

    this.renderer.render(this.scene, this.camera);
  }
}
