import * as THREE from 'three';
import gsap from 'gsap';

/**
 * VoxelGrid — Ground Platform, Tiles, Corner Hedges & Garden Decorations
 *
 * 3D Mode (State A):
 *   - ALL tiles are uniform clean stone (no QR pattern visible)
 *   - Corner grass/hedges sit organically at finder positions
 *   - Garden decorations (grass clumps, bushes, flower beds, lanterns, benches)
 *     fill the dark modules OUTSIDE the tree's leaf radius
 *
 * QR Mode (State B):
 *   - Tile colors animate to reveal QR pattern (dark/light contrast)
 *   - Garden decorations flatten for clean pixel-art look
 *   - Corner grass stays (forms finder pattern from top-down)
 */
export class VoxelGrid {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.tileSize = 0.82;
    this.gap = 0.04;
    this.pitch = this.tileSize + this.gap;

    this.qrMatrix = [];
    this.matrixSize = 25;
    this.themeConfig = null;
    this.treeRadius = 5.2;

    // Meshes
    this.allTilesMesh = null;
    this.tileClassifications = [];
    this.basePlatform = null;
    this.rimMesh = null;
    this.grassMeshes = [];
    this.decorationsGroup = new THREE.Group();

    this.isQRMode = false;
    this._qrAnimProxy = { t: 0 };
  }

  build(qrResult, themeConfig, treeRadius = 5.2) {
    this.qrMatrix = qrResult.matrix;
    this.matrixSize = qrResult.size;
    this.themeConfig = themeConfig;
    this.treeRadius = treeRadius;

    this.clear();

    const size = this.matrixSize;
    const offset = ((size - 1) * this.pitch) / 2;

    this._buildBasePlatform(size, offset);
    this._buildAllTiles(size, offset);
    this._buildCornerGrass(size, offset);
    this._buildGardenDecorations(size, offset);

    this.group.add(this.decorationsGroup);

    // Entry animation
    this.group.position.y = -1.2;
    gsap.to(this.group.position, { y: 0, duration: 0.8, ease: 'back.out(1.1)' });
  }

  _buildBasePlatform(size, offset) {
    const totalSpan = size * this.pitch + 0.8;

    const baseGeo = new THREE.BoxGeometry(totalSpan, 0.4, totalSpan);
    const baseMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(this.themeConfig.groundLight).multiplyScalar(0.92),
      roughness: 0.92, metalness: 0.03, flatShading: true,
    });
    this.basePlatform = new THREE.Mesh(baseGeo, baseMat);
    this.basePlatform.position.set(0, -0.22, 0);
    this.basePlatform.receiveShadow = true;
    this.group.add(this.basePlatform);

    const rimGeo = new THREE.BoxGeometry(totalSpan + 0.35, 0.18, totalSpan + 0.35);
    const rimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(this.themeConfig.groundLight).multiplyScalar(0.8),
      roughness: 0.95, flatShading: true,
    });
    this.rimMesh = new THREE.Mesh(rimGeo, rimMat);
    this.rimMesh.position.set(0, -0.36, 0);
    this.rimMesh.receiveShadow = true;
    this.group.add(this.rimMesh);
  }

  _buildAllTiles(size, offset) {
    const tileCount = size * size;
    const height = 0.28;
    const geo = new THREE.BoxGeometry(this.tileSize, height, this.tileSize);
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: false, color: 0xffffff,
      roughness: 0.78, metalness: 0.04, flatShading: true,
    });

    this.allTilesMesh = new THREE.InstancedMesh(geo, mat, tileCount);
    this.allTilesMesh.castShadow = true;
    this.allTilesMesh.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const stoneColor = new THREE.Color(this.themeConfig.groundLight);
    const instanceColors = new Float32Array(tileCount * 3);

    this.tileClassifications = [];
    let idx = 0;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const mod = this.qrMatrix[r][c];
        const x = c * this.pitch - offset;
        const z = r * this.pitch - offset;

        dummy.position.set(x, height / 2, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        this.allTilesMesh.setMatrixAt(idx, dummy.matrix);

        // Subtle stone variation
        const shift = ((r * 7 + c * 13) % 7 - 3) * 0.012;
        const tileCol = stoneColor.clone().offsetHSL(0, 0, shift);

        // QR target color
        const distFromCenter = Math.sqrt(x * x + z * z);
        const isUnderTree = distFromCenter <= this.treeRadius;

        let qrTargetColor;
        if (mod.type === 'finder-outer' || mod.type === 'finder-inner') {
          const finderCol = mod.type === 'finder-inner'
            ? this.themeConfig.finderInner
            : this.themeConfig.finderOuter;
          const qrShift = ((r * 5 + c * 9) % 5 - 2) * 0.03;
          qrTargetColor = new THREE.Color(finderCol).offsetHSL(0, 0, qrShift);
        } else if (mod.isDark) {
          if (isUnderTree) {
            // Inside tree zone: Pink / theme petal color
            const darkShift = ((r * 11 + c * 17) % 5 - 2) * 0.035;
            qrTargetColor = new THREE.Color(this.themeConfig.groundDark).offsetHSL(0.01 * darkShift, 0.03 * darkShift, darkShift);
          } else {
            // Outside tree zone (grass / bushes flora): Rich dark garden green
            const darkGreen = this.themeConfig.finderOuter || '#559933';
            const darkShift = ((r * 11 + c * 17) % 5 - 2) * 0.035;
            qrTargetColor = new THREE.Color(darkGreen).offsetHSL(0.01 * darkShift, -0.04, darkShift * 0.4);
          }
        } else {
          qrTargetColor = tileCol.clone();
        }

        this.tileClassifications.push({
          r, c, x, z, idx,
          type: mod.type, isDark: mod.isDark, isFinder: mod.isFinder,
          stoneColor: tileCol.clone(),
          qrColor: qrTargetColor,
        });

        instanceColors[idx * 3] = tileCol.r;
        instanceColors[idx * 3 + 1] = tileCol.g;
        instanceColors[idx * 3 + 2] = tileCol.b;
        idx++;
      }
    }

    this.allTilesMesh.instanceColor = new THREE.InstancedBufferAttribute(instanceColors, 3);
    this.allTilesMesh.instanceMatrix.needsUpdate = true;
    this.group.add(this.allTilesMesh);
  }

  _buildCornerGrass(size, offset) {
    const grassGeo = new THREE.BoxGeometry(this.tileSize * 0.7, 0.3, this.tileSize * 0.7);
    const grassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(this.themeConfig.finderOuter || '#559933'),
      roughness: 0.85, metalness: 0.02, flatShading: true,
    });

    const finderZones = [
      { rStart: 0, rEnd: 7, cStart: 0, cEnd: 7 },
      { rStart: 0, rEnd: 7, cStart: size - 7, cEnd: size },
      { rStart: size - 7, rEnd: size, cStart: 0, cEnd: 7 },
    ];

    finderZones.forEach(zone => {
      for (let r = zone.rStart; r < zone.rEnd; r++) {
        for (let c = zone.cStart; c < zone.cEnd; c++) {
          const mod = this.qrMatrix[r][c];
          if (mod.type === 'finder-space') continue;
          if (!mod.isDark) continue;

          const x = c * this.pitch - offset;
          const z = r * this.pitch - offset;
          const grassH = 0.18 + Math.random() * 0.32;

          const gMesh = new THREE.Mesh(grassGeo, grassMat.clone());
          gMesh.position.set(
            x + (Math.random() - 0.5) * 0.1,
            0.28 + grassH * 0.5,
            z + (Math.random() - 0.5) * 0.1
          );
          gMesh.scale.set(
            0.8 + Math.random() * 0.35,
            grassH / 0.3,
            0.8 + Math.random() * 0.35
          );
          gMesh.rotation.y = Math.random() * 0.3;
          gMesh.castShadow = true;
          gMesh.receiveShadow = true;

          gMesh.material.color.offsetHSL(
            (Math.random() - 0.5) * 0.06,
            (Math.random() - 0.5) * 0.1,
            (Math.random() - 0.5) * 0.08
          );

          this.group.add(gMesh);
          this.grassMeshes.push(gMesh);
        }
      }
    });
  }

  /**
   * Garden decorations for dark modules OUTSIDE the tree radius.
   * These sit on the ground and from top-down contribute to the QR dark pattern.
   * Types: grass tufts, small bushes, flower clusters, stone lanterns, benches.
   */
  _buildGardenDecorations(size, offset) {
    const R = this.treeRadius;
    const config = this.themeConfig;

    const outerDarkModules = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const mod = this.qrMatrix[r][c];
        if (!mod.isDark || mod.isFinder) continue;

        const wx = c * this.pitch - offset;
        const wz = r * this.pitch - offset;
        const dist = Math.sqrt(wx * wx + wz * wz);

        if (dist > R) {
          outerDarkModules.push({ r, c, x: wx, z: wz, dist });
        }
      }
    }

    if (outerDarkModules.length === 0) return;

    // Decoration type weights
    const types = [
      { type: 'grass', weight: 40 },
      { type: 'bush', weight: 25 },
      { type: 'flower', weight: 20 },
      { type: 'lantern', weight: 8 },
      { type: 'bench', weight: 7 },
    ];
    const totalWeight = types.reduce((s, t) => s + t.weight, 0);

    outerDarkModules.forEach((mod, i) => {
      // Pick type by weighted random
      let roll = ((mod.r * 13 + mod.c * 7 + i) % totalWeight);
      let decorType = 'grass';
      for (const t of types) {
        roll -= t.weight;
        if (roll <= 0) { decorType = t.type; break; }
      }

      const mesh = this._createDecoration(decorType, mod.x, mod.z, config, i);
      if (mesh) {
        this.decorationsGroup.add(mesh);
      }
    });
  }

  _createDecoration(type, x, z, config, seed) {
    const ts = this.tileSize;
    let mesh;

    switch (type) {
      case 'grass': {
        // Low grass tuft — green box
        const h = 0.15 + (seed % 5) * 0.06;
        const geo = new THREE.BoxGeometry(ts * 0.75, h, ts * 0.75);
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(config.finderOuter || '#6ab04c'),
          roughness: 0.85, metalness: 0.02, flatShading: true,
        });
        mat.color.offsetHSL((seed % 7 - 3) * 0.02, 0, (seed % 5 - 2) * 0.04);
        mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, 0.28 + h / 2, z);
        break;
      }

      case 'bush': {
        // Small rounded bush — dodecahedron
        const r = 0.28 + (seed % 4) * 0.05;
        const geo = new THREE.DodecahedronGeometry(r, 0);
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(config.finderOuter || '#559933').offsetHSL(0.02, -0.05, -0.05),
          roughness: 0.8, metalness: 0.03, flatShading: true,
        });
        mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, 0.28 + r * 0.7, z);
        mesh.scale.set(1.3, 0.85, 1.3);
        break;
      }

      case 'flower': {
        // Flower bed — colored low cylinder
        const h = 0.12 + (seed % 4) * 0.04;
        const geo = new THREE.CylinderGeometry(ts * 0.35, ts * 0.38, h, 6);
        const flowerColors = config.treeColors || ['#f472b6'];
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(flowerColors[seed % flowerColors.length]),
          roughness: 0.6, metalness: 0.05, flatShading: true,
        });
        mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, 0.28 + h / 2, z);
        // Add tiny stem/leaves under it
        const stemGeo = new THREE.BoxGeometry(ts * 0.5, 0.08, ts * 0.5);
        const stemMat = new THREE.MeshStandardMaterial({
          color: 0x5a8f3c, roughness: 0.85, flatShading: true,
        });
        const stem = new THREE.Mesh(stemGeo, stemMat);
        stem.position.set(0, -h / 2 - 0.02, 0);
        mesh.add(stem);
        break;
      }

      case 'lantern': {
        // Stone lantern — stacked cylinders
        const group = new THREE.Group();
        const stoneMat = new THREE.MeshStandardMaterial({
          color: 0x8a8278, roughness: 0.9, metalness: 0.02, flatShading: true,
        });

        // Base
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.15, 6), stoneMat);
        base.position.y = 0.075;
        group.add(base);

        // Pillar
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.55, 6), stoneMat);
        pillar.position.y = 0.43;
        group.add(pillar);

        // Cap
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.2, 4), stoneMat);
        cap.position.y = 0.8;
        cap.rotation.y = Math.PI / 4;
        group.add(cap);

        group.position.set(x, 0.28, z);
        group.children.forEach(c => { c.castShadow = true; });
        this.decorationsGroup.add(group);
        return null; // already added to group
      }

      case 'bench': {
        // Simple park bench
        const group = new THREE.Group();
        const woodMat = new THREE.MeshStandardMaterial({
          color: 0x8B6914, roughness: 0.85, flatShading: true,
        });

        // Seat
        const seat = new THREE.Mesh(new THREE.BoxGeometry(ts * 0.85, 0.06, ts * 0.35), woodMat);
        seat.position.y = 0.25;
        group.add(seat);

        // Legs
        const legMat = new THREE.MeshStandardMaterial({
          color: 0x5a4010, roughness: 0.9, flatShading: true,
        });
        for (const lx of [-ts * 0.32, ts * 0.32]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.25, ts * 0.3), legMat);
          leg.position.set(lx, 0.125, 0);
          group.add(leg);
        }

        group.position.set(x, 0.28, z);
        group.rotation.y = (seed % 2) * Math.PI / 2;
        group.children.forEach(c => { c.castShadow = true; });
        this.decorationsGroup.add(group);
        return null;
      }
    }

    if (mesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
    return mesh;
  }

  // ─── QR MODE TRANSITION ──────────────────────────────
  setQRMode(isQR, duration = 0.95) {
    if (!this.allTilesMesh) return;
    this.isQRMode = isQR;

    // Animate tile colors
    gsap.to(this._qrAnimProxy, {
      t: isQR ? 1 : 0,
      duration, ease: 'power3.inOut',
      onUpdate: () => {
        const t = this._qrAnimProxy.t;
        const colors = this.allTilesMesh.instanceColor.array;
        for (let i = 0; i < this.tileClassifications.length; i++) {
          const tile = this.tileClassifications[i];
          colors[i * 3]     = tile.stoneColor.r + (tile.qrColor.r - tile.stoneColor.r) * t;
          colors[i * 3 + 1] = tile.stoneColor.g + (tile.qrColor.g - tile.stoneColor.g) * t;
          colors[i * 3 + 2] = tile.stoneColor.b + (tile.qrColor.b - tile.stoneColor.b) * t;
        }
        this.allTilesMesh.instanceColor.needsUpdate = true;
      },
    });

    // Garden decorations: flatten in QR mode for clean top-down pixel look
    gsap.to(this.decorationsGroup.scale, {
      y: isQR ? 0.05 : 1.0,
      duration, ease: 'power3.inOut',
    });
  }

  clear() {
    this.grassMeshes = [];
    this.tileClassifications = [];
    this.allTilesMesh = null;
    this.basePlatform = null;
    this.rimMesh = null;

    // Clear decorations group
    while (this.decorationsGroup.children.length > 0) {
      const obj = this.decorationsGroup.children[0];
      this.decorationsGroup.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    }
    if (this.decorationsGroup.parent) {
      this.group.remove(this.decorationsGroup);
    }
    this.decorationsGroup = new THREE.Group();

    while (this.group.children.length > 0) {
      const obj = this.group.children[0];
      this.group.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else obj.material.dispose();
      }
    }
  }
}
