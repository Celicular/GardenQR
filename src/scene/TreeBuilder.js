import * as THREE from 'three';
import gsap from 'gsap';

/**
 * TreeBuilder — Anamorphic Sakura with Proper Branch Structure
 *
 * The tree covers the CENTER of the platform (~50% radius).
 * Leaves are placed at dark QR modules within this radius (anamorphic).
 * Dark modules OUTSIDE the tree radius are handled by VoxelGrid as
 * ground-level garden decorations (grass, bushes, flower beds).
 *
 * Branches curve outward from trunk to where the leaves are,
 * so the canopy looks structurally supported — not floating.
 */
export class TreeBuilder {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.trunkGroup = new THREE.Group();
    this.branchesGroup = new THREE.Group();
    this.leafMesh = null;

    this.group.add(this.trunkGroup);
    this.group.add(this.branchesGroup);
    this.scene.add(this.group);

    // Configurable
    this.treeType = 'sakura';
    this.trunkColor = '#5c3d2e';
    this.foliageColors = ['#f8b4d9', '#fca5d5', '#f472b6', '#ec4899', '#fbcfe8'];
    this.canopyRadius = 11.8;
    this.canopyDensity = 1.0;
    this.leafSize = 0.68;
    this.branchComplexity = 1.0;
    this.windStrength = 1.0;

    // Derived — tree covers ~68% of the platform radius (increased by 25%)
    this.leafRadius = 8.0;

    // State
    this.qrMatrix = null;
    this.pitch = 0.86;
    this.leafData = [];
    this.isQRMode = false;
    this.isTransitioning = false;
    this._bloomProxy = { progress: 1.0 };
  }

  build(options = {}) {
    if (options.treeType !== undefined) this.treeType = options.treeType;
    if (options.trunkColor) this.trunkColor = options.trunkColor;
    if (options.foliageColors) this.foliageColors = options.foliageColors;
    if (options.canopyRadius !== undefined) this.canopyRadius = options.canopyRadius;
    if (options.canopyDensity !== undefined) this.canopyDensity = options.canopyDensity;
    if (options.leafSize !== undefined) this.leafSize = options.leafSize;
    if (options.branchComplexity !== undefined) this.branchComplexity = options.branchComplexity;
    if (options.windStrength !== undefined) this.windStrength = options.windStrength;
    if (options.qrMatrix) this.qrMatrix = options.qrMatrix;
    if (options.pitch) this.pitch = options.pitch;

    // Tree covers ~68% of the canopy radius (increased by 25% for a larger, fuller presence)
    this.leafRadius = this.canopyRadius * 0.68;

    this.clear();
    if (!this.qrMatrix) return;

    this._buildTrunk();
    this._buildBranches();
    this._buildLeaves();

    this.group.position.set(0, 0.28, 0);

    // If currently in QR mode, keep wood and leaf bloom hidden
    if (this.isQRMode) {
      this.trunkGroup.position.y = -5.5;
      this.branchesGroup.position.y = -5.5;
      this._bloomProxy.progress = 0.0;
      this._updateLeafBloom(0.0);
    }
  }

  clear() {
    [this.trunkGroup, this.branchesGroup].forEach(grp => {
      while (grp.children.length > 0) {
        const obj = grp.children[0];
        grp.remove(obj);
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      }
    });
    if (this.leafMesh) {
      this.group.remove(this.leafMesh);
      this.leafMesh.geometry.dispose();
      this.leafMesh.material.dispose();
      this.leafMesh = null;
    }
    this.leafData = [];
  }

  _getTrunkMat() {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(this.trunkColor),
      roughness: 0.88, metalness: 0.04, flatShading: true,
    });
  }

  // ─── TRUNK ────────────────────────────────────────────
  _buildTrunk() {
    const mat = this._getTrunkMat();
    const trunkH = this.treeType === 'bonsai' ? 3.5 : (this.treeType === 'pine' ? 6.8 : 5.0);

    // Root flares — organic ground anchors (scaled up by 25%)
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const geo = new THREE.CylinderGeometry(0.15, 0.58, 1.7, 5);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(Math.cos(angle) * 0.82, 0.45, Math.sin(angle) * 0.82);
      mesh.rotation.z = Math.cos(angle) * 0.5;
      mesh.rotation.x = -Math.sin(angle) * 0.5;
      mesh.castShadow = true;
      this.trunkGroup.add(mesh);
    }

    // Segmented trunk (sturdier, scaled up by 25%)
    let y = 0, rad = 1.15, x = 0, z = 0;
    const segs = 5;
    for (let s = 0; s < segs; s++) {
      const segH = trunkH / segs;
      const nextRad = rad * 0.78;
      const geo = new THREE.CylinderGeometry(nextRad, rad, segH + 0.08, 7);
      const mesh = new THREE.Mesh(geo, mat);
      const lean = this.treeType === 'bonsai' ? 0.18 : 0.035;
      const leanX = Math.sin(s * 1.1 + 0.5) * lean;
      const leanZ = Math.cos(s * 1.4 + 0.3) * lean;
      mesh.position.set(x + leanX * 0.5, y + segH * 0.5, z + leanZ * 0.5);
      mesh.castShadow = true;
      this.trunkGroup.add(mesh);
      x += leanX; z += leanZ; y += segH; rad = nextRad;
    }
  }

  // ─── BRANCHES ─────────────────────────────────────────
  _buildBranches() {
    const mat = this._getTrunkMat();
    const count = Math.max(8, Math.round(12 * this.branchComplexity));
    const trunkH = this.treeType === 'bonsai' ? 3.5 : (this.treeType === 'pine' ? 6.8 : 5.0);
    const maxReach = this.leafRadius;

    for (let b = 0; b < count; b++) {
      const angle = (b / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const reach = (0.55 + Math.random() * 0.45) * maxReach;
      const startY = trunkH * 0.55 + (b / count) * trunkH * 0.4;

      // Bezier: trunk → elevated midpoint → canopy edge
      const p0 = { x: 0, y: startY, z: 0 };
      const endX = Math.cos(angle) * reach;
      const endZ = Math.sin(angle) * reach;
      const endDist = reach / maxReach;
      const domeAtEnd = 3.2 + (1 - endDist * endDist) * 3.5;
      const p2 = { x: endX, y: domeAtEnd, z: endZ };
      const p1 = {
        x: endX * 0.42,
        y: Math.max(startY, domeAtEnd) + 1.2 + Math.random() * 0.6,
        z: endZ * 0.42,
      };

      // Sample bezier and create cylinder segments
      const segments = 4;
      for (let s = 0; s < segments; s++) {
        const t0 = s / segments;
        const t1 = (s + 1) / segments;
        const a = this._bezier(t0, p0, p1, p2);
        const bpt = this._bezier(t1, p0, p1, p2);

        const dx = bpt.x - a.x, dy = bpt.y - a.y, dz = bpt.z - a.z;
        const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (len < 0.01) continue;

        const radStart = 0.24 * (1 - t0 * 0.6);
        const radEnd = 0.24 * (1 - t1 * 0.6);
        const geo = new THREE.CylinderGeometry(radEnd, radStart, len, 6);
        const mesh = new THREE.Mesh(geo, mat);

        mesh.position.set((a.x + bpt.x) / 2, (a.y + bpt.y) / 2, (a.z + bpt.z) / 2);
        mesh.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(dx, dy, dz).normalize()
        );
        mesh.castShadow = true;
        this.branchesGroup.add(mesh);
      }

      // Sub-twigs branching off at 45%, 70%, and 90%
      for (const frac of [0.45, 0.7, 0.9]) {
        const branchPt = this._bezier(frac, p0, p1, p2);
        const twigAngle = angle + (Math.random() > 0.5 ? 1 : -1) * (0.4 + Math.random() * 0.5);
        const twigLen = 0.7 + Math.random() * 1.3;
        const twigEndX = branchPt.x + Math.cos(twigAngle) * twigLen;
        const twigEndZ = branchPt.z + Math.sin(twigAngle) * twigLen;
        const twigEndY = branchPt.y + 0.2 + Math.random() * 0.6;

        const tdx = twigEndX - branchPt.x;
        const tdy = twigEndY - branchPt.y;
        const tdz = twigEndZ - branchPt.z;
        const tlen = Math.sqrt(tdx * tdx + tdy * tdy + tdz * tdz);

        const tGeo = new THREE.CylinderGeometry(0.04, 0.11, tlen, 4);
        const tMesh = new THREE.Mesh(tGeo, mat);
        tMesh.position.set(
          (branchPt.x + twigEndX) / 2,
          (branchPt.y + twigEndY) / 2,
          (branchPt.z + twigEndZ) / 2
        );
        tMesh.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(tdx, tdy, tdz).normalize()
        );
        tMesh.castShadow = true;
        this.branchesGroup.add(tMesh);
      }
    }
  }

  _bezier(t, p0, p1, p2) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
      z: u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z,
    };
  }

  // ─── ANAMORPHIC LEAVES ────────────────────────────────
  _buildLeaves() {
    const matrix = this.qrMatrix;
    const size = matrix.length;
    const pitch = this.pitch;
    const offset = ((size - 1) * pitch) / 2;

    const darkModules = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const mod = matrix[r][c];
        if (!mod.isDark || mod.isFinder) continue;

        const wx = c * pitch - offset;
        const wz = r * pitch - offset;
        const dist = Math.sqrt(wx * wx + wz * wz);

        if (dist <= this.leafRadius) {
          darkModules.push({ r, c, x: wx, z: wz, dist });
        }
      }
    }

    if (darkModules.length === 0) return;

    // Rich leaf density: 24-28 petals per module
    const leavesPerModule = Math.max(14, Math.round(26 * this.canopyDensity));
    const totalLeaves = darkModules.length * leavesPerModule;

    // Petal geometry (scaled by 25%)
    const leafW = this.leafSize * 0.85;
    const leafH = this.leafSize;
    const geo = new THREE.PlaneGeometry(leafW, leafH, 1, 1);
    const posArr = geo.attributes.position;
    for (let v = 0; v < posArr.count; v++) {
      const ly = posArr.getY(v);
      posArr.setZ(v, Math.sin(ly * 2.5) * 0.05);
    }
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      roughness: 0.55, metalness: 0.05, flatShading: true,
      vertexColors: false, color: 0xffffff,
    });

    this.leafMesh = new THREE.InstancedMesh(geo, mat, totalLeaves);
    this.leafMesh.castShadow = true;
    this.leafMesh.receiveShadow = true;
    this.leafMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const instanceColors = new Float32Array(totalLeaves * 3);
    const dummy = new THREE.Object3D();

    // Dome profile
    const R = this.leafRadius;
    const domeHeight = this.treeType === 'bonsai' ? 3.0 : (this.treeType === 'pine' ? 6.8 : 5.2);
    const domeBase = this.treeType === 'bonsai' ? 3.5 : (this.treeType === 'pine' ? 4.2 : 4.0);

    this.leafData = [];
    let idx = 0;

    darkModules.forEach((mod) => {
      const normalizedDist = Math.min(mod.dist / R, 1.0);
      const domeY = domeBase + Math.max(0, (1 - normalizedDist * normalizedDist)) * domeHeight;

      for (let l = 0; l < leavesPerModule; l++) {
        const scatterX = (Math.random() - 0.5) * pitch * 0.8;
        const scatterZ = (Math.random() - 0.5) * pitch * 0.8;
        const vertSpread = (Math.random() - 0.5) * 2.0;
        const leafY = domeY + vertSpread + ((l % 5) / 5) * 0.8;

        const pos3D = {
          x: mod.x + scatterX,
          y: Math.max(1.8, leafY),
          z: mod.z + scatterZ,
        };

        const rot3D = {
          x: (Math.random() - 0.5) * 1.8,
          y: Math.random() * Math.PI * 2,
          z: (Math.random() - 0.5) * 1.4,
        };

        const scale3D = 0.85 + Math.random() * 0.35;

        dummy.position.set(pos3D.x, pos3D.y, pos3D.z);
        dummy.rotation.set(rot3D.x, rot3D.y, rot3D.z);
        dummy.scale.setScalar(this.isQRMode ? 0.0 : scale3D);
        dummy.updateMatrix();
        this.leafMesh.setMatrixAt(idx, dummy.matrix);

        const colorHex = this.foliageColors[idx % this.foliageColors.length];
        const col = new THREE.Color(colorHex);
        col.offsetHSL((Math.random() - 0.5) * 0.04, (Math.random() - 0.5) * 0.05, (Math.random() - 0.5) * 0.08);
        instanceColors[idx * 3] = col.r;
        instanceColors[idx * 3 + 1] = col.g;
        instanceColors[idx * 3 + 2] = col.b;

        this.leafData.push({
          idx,
          scale: scale3D,
          pos3D: { ...pos3D },
          rot3D: { ...rot3D },
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.5 + Math.random() * 0.7,
          swayAmp: 0.02 + Math.random() * 0.025,
        });

        idx++;
      }
    });

    this.leafMesh.instanceColor = new THREE.InstancedBufferAttribute(instanceColors, 3);
    this.leafMesh.instanceMatrix.needsUpdate = true;
    this.group.add(this.leafMesh);
  }

  // ─── QR MODE TRANSITION ──────────────────────────────
  /**
   * Organic Branch Sprout & Blossom Bloom Sequence:
   * - QR -> 3D: Wood (trunk + branches) emerges and stands first. THEN leaves sprout & bloom directly on the branches!
   * - 3D -> QR: Leaves on branches shrink/fade away into buds, and wood sinks down into the base.
   */
  setQRMode(isQR, duration = 2.6) {
    this.isQRMode = isQR;
    this.isTransitioning = true;

    gsap.killTweensOf(this.trunkGroup.position);
    gsap.killTweensOf(this.trunkGroup.scale);
    gsap.killTweensOf(this.branchesGroup.position);
    gsap.killTweensOf(this.branchesGroup.scale);
    gsap.killTweensOf(this._bloomProxy);

    // Instant snap for exports (duration = 0)
    if (duration === 0) {
      this.isTransitioning = false;
      this.trunkGroup.position.y = isQR ? -5.5 : 0.0;
      this.branchesGroup.position.y = isQR ? -5.5 : 0.0;
      this.trunkGroup.scale.setScalar(isQR ? 0.01 : 1.0);
      this.branchesGroup.scale.setScalar(isQR ? 0.01 : 1.0);
      this._bloomProxy.progress = isQR ? 0.0 : 1.0;
      this._updateLeafBloom(this._bloomProxy.progress);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        this.isTransitioning = false;
      },
    });

    if (!isQR) {
      // ──────── SWITCHING FROM QR -> 3D ────────
      const woodDuration = duration * 0.48;   // ~1.25s
      const leavesDuration = duration * 0.52; // ~1.35s

      // Leaves start at scale 0 on branches (invisible buds)
      this._bloomProxy.progress = 0.0;
      this._updateLeafBloom(0.0);

      // Step 1: Wood (Trunk + Branches) rises up from the ground to full height
      tl.fromTo(
        [this.trunkGroup.position, this.branchesGroup.position],
        { y: -5.5 },
        {
          y: 0.0,
          duration: woodDuration,
          ease: 'power2.out',
        },
        0
      );

      tl.fromTo(
        [this.trunkGroup.scale, this.branchesGroup.scale],
        { x: 0.2, y: 0.2, z: 0.2 },
        {
          x: 1.0, y: 1.0, z: 1.0,
          duration: woodDuration,
          ease: 'back.out(1.2)',
        },
        0
      );

      // Step 2: ONLY after wood is fully up and visible, leaves sprout and bloom on the branches!
      tl.to(
        this._bloomProxy,
        {
          progress: 1.0,
          duration: leavesDuration,
          ease: 'back.out(1.35)', // Organic blossom pop directly on the branches
          onUpdate: () => this._updateLeafBloom(this._bloomProxy.progress),
        },
        woodDuration // Strictly starts after wood has finished rising!
      );

    } else {
      // ──────── SWITCHING FROM 3D -> QR ────────
      const leavesDuration = duration * 0.45;
      const woodDuration = duration * 0.55;

      // Step 1: Leaves shrink into buds on the tree
      tl.to(
        this._bloomProxy,
        {
          progress: 0.0,
          duration: leavesDuration,
          ease: 'power2.in',
          onUpdate: () => this._updateLeafBloom(this._bloomProxy.progress),
        },
        0
      );

      // Step 2: Wood sinks down into the ground
      tl.to(
        [this.trunkGroup.position, this.branchesGroup.position],
        {
          y: -5.5,
          duration: woodDuration,
          ease: 'power2.in',
        },
        leavesDuration * 0.4
      );

      tl.to(
        [this.trunkGroup.scale, this.branchesGroup.scale],
        {
          x: 0.2, y: 0.2, z: 0.2,
          duration: woodDuration,
          ease: 'power2.in',
        },
        leavesDuration * 0.4
      );
    }
  }

  _updateLeafBloom(progress) {
    if (!this.leafMesh || this.leafData.length === 0) return;
    const dummy = new THREE.Object3D();

    for (const leaf of this.leafData) {
      dummy.position.set(leaf.pos3D.x, leaf.pos3D.y, leaf.pos3D.z);
      dummy.rotation.set(leaf.rot3D.x, leaf.rot3D.y, leaf.rot3D.z);
      dummy.scale.setScalar((leaf.scale || 1.0) * Math.max(0, progress));
      dummy.updateMatrix();
      this.leafMesh.setMatrixAt(leaf.idx, dummy.matrix);
    }
    this.leafMesh.instanceMatrix.needsUpdate = true;
  }

  burstBounce() {
    gsap.fromTo(this.group.scale,
      { x: 1.06, y: 0.94, z: 1.06 },
      { x: 1.0, y: 1.0, z: 1.0, duration: 0.9, ease: 'elastic.out(1.2, 0.4)' }
    );
  }

  // ─── WIND SWAY (Optimized Group-Level GPU Sway) ───────────
  update(time = 0) {
    // DO NOT sway if in QR mode, during transition, or before bloom finishes
    if (this.isQRMode || this.isTransitioning || this._bloomProxy.progress < 0.99 || !this.leafMesh) return;

    const wind = this.windStrength;
    const swayX = Math.sin(time * 1.6) * 0.018 * wind;
    const swayZ = Math.cos(time * 1.2) * 0.015 * wind;

    this.leafMesh.rotation.x = swayX;
    this.leafMesh.rotation.z = swayZ;
    this.branchesGroup.rotation.x = swayX * 0.7;
    this.branchesGroup.rotation.z = swayZ * 0.7;
    this.trunkGroup.rotation.z = Math.sin(time * 0.8) * 0.006 * wind;
  }
}
