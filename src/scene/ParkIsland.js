import * as THREE from 'three';
import gsap from 'gsap';

/**
 * ParkIsland — Indian Royal Heritage Voxel Garden & Sculpted Mountain
 *
 * Features:
 * 1. Sculpted, organic low-poly Sacred Mountain with natural ridges & carved river gorge
 * 2. Rushing cascading mountain waterfall flowing down the rock face into the Lotus Kund
 * 3. Sacred Lotus Kund nestled directly against the mountain base
 * 4. Rajasthani Chhatri Mandapa Pavilion with fluted dome & golden Kalash
 * 5. Royal Torana Gateway with festive marigold garlands
 * 6. Deepastambha stone lamp towers & glowing brass/terracotta Diyas (with point lights)
 * 7. Voxel Ashoka, Banyan & Pine trees, flower beds, and carved sandstone benches
 */
export class ParkIsland {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.themeConfig = null;
    this.isNight = false;

    // Sub-groups
    this.baseGroup = new THREE.Group();
    this.mountainGroup = new THREE.Group();
    this.chhatriGroup = new THREE.Group();
    this.toranaGroup = new THREE.Group();
    this.pathGroup = new THREE.Group();
    this.diyaGroup = new THREE.Group();
    this.floraGroup = new THREE.Group();

    this.group.add(this.baseGroup);
    this.group.add(this.mountainGroup);
    this.group.add(this.pathGroup);
    this.group.add(this.chhatriGroup);
    this.group.add(this.toranaGroup);
    this.group.add(this.diyaGroup);
    this.group.add(this.floraGroup);

    this.diyaLights = [];
    this.waterMesh = null;
    this.waterfallStream = null;
    this.foamSparks = [];
    this.isQRMode = false;
  }

  build(themeConfig) {
    this.themeConfig = themeConfig;
    this.isNight = themeConfig.isNight || false;

    this.clear();

    this._buildVoxelIslandBase();
    this._buildSculptedMountainAndWaterfall();
    this._buildSandstonePaths();
    this._buildChhatriPavilion();
    this._buildToranaGateway();
    this._buildDeepastambhaDiyas();
    this._buildVoxelFloraAndBenches();

    this.updateDayNight(this.isNight, 0);
  }

  clear() {
    this.diyaLights = [];
    this.foamSparks = [];
    this.waterfallStream = null;
    [
      this.baseGroup, this.mountainGroup, this.pathGroup,
      this.chhatriGroup, this.toranaGroup, this.diyaGroup, this.floraGroup
    ].forEach(grp => {
      while (grp.children.length > 0) {
        const obj = grp.children[0];
        grp.remove(obj);
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
          else obj.material.dispose();
        }
      }
    });
  }

  // ─── 1. VOXEL TERRACED ISLAND BASE ───────────────────
  _buildVoxelIslandBase() {
    const cfg = this.themeConfig;
    const R = 28.5;

    const sandstoneMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(cfg.cliffColor || '#b47743'),
      roughness: 0.88, metalness: 0.04, flatShading: true,
    });
    const grassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(cfg.grassColor),
      roughness: 0.82, metalness: 0.02, flatShading: true,
    });

    // 1. Grass Lawn
    const grassGeo = new THREE.CylinderGeometry(R, R * 0.98, 0.45, 48);
    const grassMesh = new THREE.Mesh(grassGeo, grassMat);
    grassMesh.position.y = -0.22;
    grassMesh.receiveShadow = true;
    this.baseGroup.add(grassMesh);

    // 2. Sandstone Plinth Blocks
    const plinthGeo = new THREE.BoxGeometry(2.4, 0.5, 1.2);
    const plinthCount = 36;
    for (let i = 0; i < plinthCount; i++) {
      const angle = (i / plinthCount) * Math.PI * 2;
      const block = new THREE.Mesh(plinthGeo, sandstoneMat);
      block.position.set(
        Math.cos(angle) * (R - 0.6),
        0.05,
        Math.sin(angle) * (R - 0.6)
      );
      block.rotation.y = -angle + Math.PI / 2;
      block.castShadow = true;
      block.receiveShadow = true;
      this.baseGroup.add(block);
    }

    // 3. Cliff Base
    const cliffGeo = new THREE.CylinderGeometry(R * 0.98, R * 0.72, 2.8, 32);
    const cliffMesh = new THREE.Mesh(cliffGeo, sandstoneMat);
    cliffMesh.position.y = -1.8;
    cliffMesh.receiveShadow = true;
    this.baseGroup.add(cliffMesh);

    // 4. Floating Rock Shards
    const shardGeo = new THREE.DodecahedronGeometry(1.6, 0);
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const dist = R * 0.45 + Math.random() * (R * 0.35);
      const shard = new THREE.Mesh(shardGeo, sandstoneMat);
      shard.position.set(
        Math.cos(angle) * dist,
        -3.8 - Math.random() * 2.5,
        Math.sin(angle) * dist
      );
      shard.scale.set(
        1.2 + Math.random() * 1.6,
        1.8 + Math.random() * 2.2,
        1.2 + Math.random() * 1.6
      );
      shard.rotation.set(Math.random() * 2, Math.random() * 2, Math.random() * 2);
      this.baseGroup.add(shard);
    }
  }

  // ─── 2. SCULPTED ORGANIC MOUNTAIN & WATERFALL ────────
  _buildSculptedMountainAndWaterfall() {
    const cfg = this.themeConfig;
    const isWinter = cfg.id === 'winter';
    const mx = -17.5, mz = -15.0; // Mountain Base Center

    // Organic Palette
    const rockMat = new THREE.MeshStandardMaterial({
      color: isWinter ? 0x64748b : 0x5a3d2e,
      roughness: 0.88, flatShading: true,
    });
    const mossMat = new THREE.MeshStandardMaterial({
      color: isWinter ? 0x94a3b8 : (cfg.id === 'autumn' ? 0xb45309 : 0x3f6212),
      roughness: 0.82, flatShading: true,
    });
    const snowMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, roughness: 0.4, flatShading: true,
    });
    const waterColor = isWinter ? 0xdbeafe : new THREE.Color(cfg.waterColor || '#38bdf8');
    const waterMat = new THREE.MeshStandardMaterial({
      color: waterColor,
      roughness: isWinter ? 0.25 : 0.08,
      metalness: isWinter ? 0.35 : 0.15,
      transparent: true,
      opacity: isWinter ? 0.95 : 0.88,
      side: THREE.DoubleSide,
    });

    // 1. Sculpted Organic Mountain Geometry (Curvaceous mountain peak with natural slopes)
    const mountainGeo = new THREE.CylinderGeometry(0.6, 7.8, 14.5, 14, 8);
    const pos = mountainGeo.attributes.position;

    // Sculpt mountain face with organic ridges and a carved gorge channel down the front (+Z)
    for (let v = 0; v < pos.count; v++) {
      let x = pos.getX(v);
      let y = pos.getY(v);
      let z = pos.getZ(v);

      const heightFactor = (y + 7.25) / 14.5; // 0 (bottom) to 1 (peak)
      const angle = Math.atan2(z, x);
      const rad = Math.hypot(x, z);

      // Organic ridge displacement
      const ridgeNoise = Math.sin(angle * 3.0 + heightFactor * 2.0) * 0.85 + Math.cos(angle * 2.0) * 0.5;
      const newRad = rad * (1.0 + ridgeNoise * 0.22);

      x = Math.cos(angle) * newRad;
      z = Math.sin(angle) * newRad;

      // Carve a natural river gorge channel down the front slope (angle near PI/2, +Z)
      if (Math.abs(angle - Math.PI / 2) < 0.65) {
        z -= (1.0 - heightFactor) * 0.95; // Inward ravine dip
      }

      pos.setXYZ(v, x, y, z);
    }
    mountainGeo.computeVertexNormals();

    const mountainMesh = new THREE.Mesh(mountainGeo, rockMat);
    mountainMesh.position.set(mx, 7.25, mz);
    mountainMesh.castShadow = true;
    mountainMesh.receiveShadow = true;
    this.mountainGroup.add(mountainMesh);

    // 2. Secondary Shoulder Mountain Ridge
    const shoulderGeo = new THREE.ConeGeometry(4.6, 10.0, 9);
    const shoulderMesh = new THREE.Mesh(shoulderGeo, mossMat);
    shoulderMesh.position.set(mx + 4.8, 5.0, mz - 1.5);
    shoulderMesh.rotation.y = -0.4;
    shoulderMesh.castShadow = true;
    shoulderMesh.receiveShadow = true;
    this.mountainGroup.add(shoulderMesh);

    const westRidgeGeo = new THREE.ConeGeometry(4.2, 8.5, 8);
    const westRidgeMesh = new THREE.Mesh(westRidgeGeo, mossMat);
    westRidgeMesh.position.set(mx - 4.6, 4.25, mz + 1.2);
    westRidgeMesh.rotation.y = 0.6;
    westRidgeMesh.castShadow = true;
    westRidgeMesh.receiveShadow = true;
    this.mountainGroup.add(westRidgeMesh);

    // 3. Winter Snow Caps Draping over Peak & Mountain Ridges
    if (isWinter) {
      // Main Peak Snow Cap
      const snowSummitGeo = new THREE.ConeGeometry(4.2, 6.8, 14);
      const snowSummit = new THREE.Mesh(snowSummitGeo, snowMat);
      snowSummit.position.set(mx, 11.4, mz);
      snowSummit.castShadow = true;
      this.mountainGroup.add(snowSummit);

      // Shoulder Ridge Snow Cap
      const snowShoulderGeo = new THREE.ConeGeometry(4.6, 5.5, 10);
      const snowShoulder = new THREE.Mesh(snowShoulderGeo, snowMat);
      snowShoulder.position.set(mx + 4.8, 7.2, mz - 1.5);
      snowShoulder.castShadow = true;
      this.mountainGroup.add(snowShoulder);
    }

    // 4. Flowing Waterfall Stream (Unobstructed cascade down the mountain slope into the lake!)
    const waterfallPoints = [
      new THREE.Vector3(mx, 13.2, mz + 0.6),
      new THREE.Vector3(mx + 0.2, 10.5, mz + 1.8),
      new THREE.Vector3(mx - 0.2, 7.5, mz + 3.2),
      new THREE.Vector3(mx + 0.2, 4.5, mz + 4.8),
      new THREE.Vector3(mx, 1.8, mz + 6.2),
      new THREE.Vector3(mx, 0.45, mz + 7.4),
    ];

    const streamWidth = 2.6;
    const streamGeo = new THREE.PlaneGeometry(streamWidth, 14.5, 6, 20);
    const streamPos = streamGeo.attributes.position;

    // Form smooth waterfall ribbon along the mountain curve
    for (let i = 0; i < streamPos.count; i++) {
      const u = (streamPos.getY(i) + 7.25) / 14.5; // 0 to 1
      const pIdx = (1.0 - u) * (waterfallPoints.length - 1);
      const pLow = Math.floor(pIdx);
      const pHigh = Math.min(pLow + 1, waterfallPoints.length - 1);
      const fract = pIdx - pLow;

      const p0 = waterfallPoints[pLow];
      const p1 = waterfallPoints[pHigh];
      const cx = p0.x + (p1.x - p0.x) * fract;
      const cy = p0.y + (p1.y - p0.y) * fract;
      const cz = p0.z + (p1.z - p0.z) * fract;

      const xOffset = streamPos.getX(i);
      streamPos.setXYZ(i, cx + xOffset, cy + 0.15, cz);
    }
    streamGeo.computeVertexNormals();

    if (!isWinter) {
      // Shimmering Flowing Mountain Waterfall
      this.waterfallStream = new THREE.Mesh(streamGeo, waterMat);
      this.waterfallStream.castShadow = true;
      this.mountainGroup.add(this.waterfallStream);

      // Foaming Rapids along the drops
      for (let f = 1; f < waterfallPoints.length; f++) {
        const fp = waterfallPoints[f];
        const foam = new THREE.Mesh(
          new THREE.SphereGeometry(0.5, 6, 4),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })
        );
        foam.position.set(fp.x, fp.y + 0.12, fp.z + 0.15);
        foam.scale.set(streamWidth * 0.65, 0.3, 0.65);
        this.mountainGroup.add(foam);
        this.foamSparks.push(foam);
      }
    } else {
      // Solid Crystalline Frozen Glacier Stream
      const frozenStream = new THREE.Mesh(streamGeo, waterMat);
      this.mountainGroup.add(frozenStream);

      // Hanging Frozen Icicles
      for (let ic = 0; ic < 6; ic++) {
        const pt = waterfallPoints[2 + (ic % 3)];
        const icicle = new THREE.Mesh(
          new THREE.ConeGeometry(0.14, 1.4, 5),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 })
        );
        icicle.position.set(pt.x + (ic % 2 === 0 ? 0.6 : -0.6), pt.y - 0.5, pt.z + 0.3);
        icicle.rotation.x = Math.PI;
        this.mountainGroup.add(icicle);
      }
    }

    // 5. Sacred Lotus Kund Nestled Directly at Mountain Footing
    const poolX = mx, poolZ = mz + 7.8;
    const poolW = 9.2, poolD = 7.5;

    const rimMat = isWinter ? snowMat : rockMat;
    const rim = new THREE.Mesh(new THREE.BoxGeometry(poolW + 1.2, 0.4, poolD + 1.2), rimMat);
    rim.position.set(poolX, 0.2, poolZ);
    this.mountainGroup.add(rim);

    // Lake Water Surface
    this.waterMesh = new THREE.Mesh(new THREE.BoxGeometry(poolW, 0.2, poolD), waterMat);
    this.waterMesh.position.set(poolX, 0.36, poolZ);
    this.waterMesh.receiveShadow = true;
    this.mountainGroup.add(this.waterMesh);

    // Shoreline Boulders
    for (let s = 0; s < 14; s++) {
      const angle = (s / 14) * Math.PI * 2;
      const bx = poolX + Math.cos(angle) * (poolW * 0.52);
      const bz = poolZ + Math.sin(angle) * (poolD * 0.52);
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), rimMat);
      stone.position.set(bx, 0.3, bz);
      stone.scale.set(1.2, 0.7, 1.2);
      this.mountainGroup.add(stone);
    }

    // Floating Lotuses (Kamal Phool)
    if (!isWinter) {
      const lotusPink = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 });
      const lotusGold = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
      const lotusPad = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.6 });

      const spots = [
        { x: -1.8, z: 0.8 }, { x: 1.6, z: -0.6 }, { x: 0.5, z: 1.4 }, { x: -1.2, z: -1.2 },
      ];
      spots.forEach(sp => {
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 10), lotusPad);
        pad.position.set(poolX + sp.x, 0.48, poolZ + sp.z);
        this.mountainGroup.add(pad);

        const flower = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 6), lotusPink);
        flower.position.set(poolX + sp.x, 0.7, poolZ + sp.z);
        flower.rotation.x = Math.PI;
        this.mountainGroup.add(flower);

        const core = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), lotusGold);
        core.position.set(poolX + sp.x, 0.6, poolZ + sp.z);
        this.mountainGroup.add(core);
      });
    }

    // 6. Mountain Pine Trees Grounded at Mountain Base
    const pineMat = new THREE.MeshStandardMaterial({
      color: isWinter ? 0x94a3b8 : (cfg.id === 'autumn' ? 0xd97706 : 0x166534),
      roughness: 0.7, flatShading: true,
    });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x452311, roughness: 0.9 });

    const mountainPines = [
      { x: -6.5, y: 0.0, z: 2.0, h: 4.8 },
      { x: 6.8, y: 0.0, z: 1.5, h: 4.5 },
      { x: -5.8, y: 0.0, z: -4.0, h: 4.0 },
      { x: 5.5, y: 0.0, z: -3.5, h: 4.2 },
    ];
    mountainPines.forEach(p => {
      const pg = new THREE.Group();
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, p.h * 0.35, 5), trunkMat);
      tr.position.y = p.h * 0.18;
      pg.add(tr);
      for (let f = 0; f < 3; f++) {
        const fol = new THREE.Mesh(new THREE.ConeGeometry(1.6 - f * 0.35, 1.6, 6), pineMat);
        fol.position.y = p.h * 0.3 + f * 0.9;
        fol.castShadow = true;
        pg.add(fol);
      }
      pg.position.set(mx + p.x, p.y, mz + p.z);
      this.mountainGroup.add(pg);
    });

  }

  // ─── 3. CARVED SANDSTONE PATHWAYS ─────────────────────
  _buildSandstonePaths() {
    const cfg = this.themeConfig;
    const isWinter = cfg.id === 'winter';
    const pathMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isWinter ? '#cbd5e1' : (cfg.pathColor || '#d4b483')),
      roughness: 0.85, metalness: 0.03, flatShading: true,
    });

    const stepGeo = new THREE.BoxGeometry(1.4, 0.1, 1.4);

    const pathRoutes = [
      { start: { x: 11.0, z: -11.0 }, end: { x: 17.5, z: -14.5 }, steps: 7 }, // To Chhatri
      { start: { x: -11.0, z: -11.0 }, end: { x: -17.0, z: -5.0 }, steps: 7 },  // To Mountain Kund
      { start: { x: 0.0, z: 12.0 }, end: { x: 0.0, z: 18.5 }, steps: 8 },      // To Torana
      { start: { x: 12.0, z: 4.0 }, end: { x: 19.5, z: 7.0 }, steps: 7 },      // To East Garden
      { start: { x: -12.0, z: 4.0 }, end: { x: -19.5, z: 7.0 }, steps: 7 },    // To West Garden
    ];

    pathRoutes.forEach(route => {
      for (let s = 0; s <= route.steps; s++) {
        const t = s / route.steps;
        const x = route.start.x + (route.end.x - route.start.x) * t;
        const z = route.start.z + (route.end.z - route.start.z) * t;

        const pMesh = new THREE.Mesh(stepGeo, pathMat);
        pMesh.position.set(x + (Math.random() - 0.5) * 0.1, 0.05, z + (Math.random() - 0.5) * 0.1);
        pMesh.rotation.y = (Math.random() - 0.5) * 0.15;
        pMesh.scale.set(0.9 + Math.random() * 0.25, 1, 0.9 + Math.random() * 0.25);
        pMesh.receiveShadow = true;
        this.pathGroup.add(pMesh);
      }
    });
  }

  // ─── 4. RAJASTHANI CHHATRI / MANDAPA ──────────────────
  _buildChhatriPavilion() {
    const cfg = this.themeConfig;
    const isWinter = cfg.id === 'winter';
    const px = 18.5, pz = -15.0;

    const jodhpurSandstone = new THREE.MeshStandardMaterial({
      color: 0xcd853f, roughness: 0.82, flatShading: true,
    });
    const redSandstone = new THREE.MeshStandardMaterial({
      color: 0xa04028, roughness: 0.8, flatShading: true,
    });
    const roofColor = isWinter ? 0xf1f5f9 : new THREE.Color(cfg.roofColor || 0xcd853f);
    const roofMat = new THREE.MeshStandardMaterial({
      color: roofColor, roughness: 0.7, flatShading: true,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b, metalness: 0.8, roughness: 0.25,
    });

    // 1. Plinth (Jagati)
    const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.35, 7.2), redSandstone);
    plinth1.position.set(px, 0.18, pz);
    plinth1.castShadow = true;
    plinth1.receiveShadow = true;
    this.chhatriGroup.add(plinth1);

    const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.3, 6.2), jodhpurSandstone);
    plinth2.position.set(px, 0.48, pz);
    plinth2.receiveShadow = true;
    this.chhatriGroup.add(plinth2);

    // 2. 8 Carved Sandstone Pillars
    const pillarPositions = [
      { x: -2.3, z: -2.3 }, { x: 0, z: -2.3 }, { x: 2.3, z: -2.3 },
      { x: -2.3, z: 2.3 },  { x: 0, z: 2.3 },  { x: 2.3, z: 2.3 },
      { x: -2.3, z: 0 },    { x: 2.3, z: 0 },
    ];

    pillarPositions.forEach(pos => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.55), redSandstone);
      base.position.set(px + pos.x, 0.8, pz + pos.z);
      this.chhatriGroup.add(base);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.4, 8), jodhpurSandstone);
      shaft.position.set(px + pos.x, 2.5, pz + pos.z);
      shaft.castShadow = true;
      this.chhatriGroup.add(shaft);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.25, 0.65), redSandstone);
      cap.position.set(px + pos.x, 4.3, pz + pos.z);
      this.chhatriGroup.add(cap);
    });

    // 3. Beams
    const beamGeo = new THREE.BoxGeometry(5.2, 0.35, 0.45);
    for (const rot of [0, Math.PI / 2]) {
      for (const off of [-2.3, 2.3]) {
        const beam = new THREE.Mesh(beamGeo, redSandstone);
        if (rot === 0) beam.position.set(px, 4.45, pz + off);
        else {
          beam.position.set(px + off, 4.45, pz);
          beam.rotation.y = Math.PI / 2;
        }
        beam.castShadow = true;
        this.chhatriGroup.add(beam);
      }
    }

    // 4. Overhanging Chhajja (Eaves)
    const chhajja = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.2, 0.25, 8), roofMat);
    chhajja.position.set(px, 4.75, pz);
    chhajja.rotation.y = Math.PI / 8;
    chhajja.castShadow = true;
    this.chhatriGroup.add(chhajja);

    // 5. Fluted Rajput Dome
    const domeGeo = new THREE.SphereGeometry(3.2, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const dome = new THREE.Mesh(domeGeo, roofMat);
    dome.position.set(px, 4.85, pz);
    dome.castShadow = true;
    this.chhatriGroup.add(dome);

    // 6. Golden Kalash Finial
    const kalash1 = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 12), goldMat);
    kalash1.position.set(px, 7.8, pz);
    this.chhatriGroup.add(kalash1);

    const kalash2 = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.2, 8), goldMat);
    kalash2.position.set(px, 8.6, pz);
    this.chhatriGroup.add(kalash2);

    // Interior Warm Light
    const mandapaLight = new THREE.PointLight(0xf59e0b, this.isNight ? 2.5 : 0.0, 16, 1.5);
    mandapaLight.position.set(px, 2.5, pz);
    this.chhatriGroup.add(mandapaLight);
    this.diyaLights.push(mandapaLight);
  }

  // ─── 5. ROYAL TORANA GATEWAY ──────────────────────────
  _buildToranaGateway() {
    const tx = 0.0, tz = 19.0;
    const isWinter = this.themeConfig.id === 'winter';

    const redSandstone = new THREE.MeshStandardMaterial({
      color: 0x991b1b, roughness: 0.78, flatShading: true,
    });
    const yellowSandstone = new THREE.MeshStandardMaterial({
      color: isWinter ? 0x94a3b8 : 0xd97706,
      roughness: 0.82, flatShading: true,
    });
    const marigoldOrange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 });
    const marigoldYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });

    for (const lx of [-2.6, 2.6]) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.6, 0.85), redSandstone);
      base.position.set(tx + lx, 0.3, tz);
      base.castShadow = true;
      this.toranaGroup.add(base);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 5.2, 8), yellowSandstone);
      shaft.position.set(tx + lx, 2.9, tz);
      shaft.castShadow = true;
      this.toranaGroup.add(shaft);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.9), redSandstone);
      cap.position.set(tx + lx, 5.6, tz);
      this.toranaGroup.add(cap);
    }

    const lowerBeam = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.38, 0.55), redSandstone);
    lowerBeam.position.set(tx, 4.4, tz);
    lowerBeam.castShadow = true;
    this.toranaGroup.add(lowerBeam);

    const upperBeam = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.45, 0.65), yellowSandstone);
    upperBeam.position.set(tx, 5.5, tz);
    upperBeam.castShadow = true;
    this.toranaGroup.add(upperBeam);

    const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.7, 0.8, 6), redSandstone);
    crest.position.set(tx, 6.1, tz);
    this.toranaGroup.add(crest);

    // Festive Marigold Garlands
    for (let i = 0; i < 9; i++) {
      const gx = -2.2 + (i / 8) * 4.4;
      const gy = 4.15 - Math.sin((i / 8) * Math.PI) * 0.4;
      const marigoldMat = isWinter
        ? new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
        : (i % 2 === 0 ? marigoldOrange : marigoldYellow);
      const marigold = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), marigoldMat);
      marigold.position.set(tx + gx, gy, tz + 0.3);
      this.toranaGroup.add(marigold);
    }
  }

  // ─── 6. DEEPASTAMBHA & DIYA LAMPS (LIGHTS) ────────────
  _buildDeepastambhaDiyas() {
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0xc28b58, roughness: 0.85, flatShading: true,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd97706, metalness: 0.75, roughness: 0.3,
    });
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0xffedd5,
    });

    const diyaLocations = [
      { x: 13.5, z: -11.0 }, // Near Chhatri
      { x: -11.5, z: -4.5 },  // Near Mountain Kund
      { x: -4.2, z: 18.0 },  // Near Torana Left
      { x: 4.2, z: 18.0 },   // Near Torana Right
      { x: 20.0, z: 4.5 },   // East Promenade
      { x: -20.0, z: 4.5 },  // West Promenade
    ];

    diyaLocations.forEach(loc => {
      const dg = new THREE.Group();

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 0.4, 6), stoneMat);
      base.position.y = 0.2;
      dg.add(base);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.4, 6), stoneMat);
      shaft.position.y = 1.0;
      dg.add(shaft);

      const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.3, 0.18, 8), brassMat);
      saucer.position.y = 1.75;
      dg.add(saucer);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 6), flameMat);
      flame.position.y = 2.0;
      dg.add(flame);

      dg.position.set(loc.x, 0, loc.z);
      dg.children.forEach(c => { c.castShadow = true; });
      this.diyaGroup.add(dg);

      const pLight = new THREE.PointLight(0xf97316, this.isNight ? 2.4 : 0.0, 12, 1.6);
      pLight.position.set(loc.x, 2.1, loc.z);
      this.diyaGroup.add(pLight);
      this.diyaLights.push(pLight);
    });
  }

  // ─── 7. INDIAN FLORA, MARIGOLDS & JHAROKHA BENCHES ────
  _buildVoxelFloraAndBenches() {
    const isWinter = this.themeConfig.id === 'winter';
    const isAutumn = this.themeConfig.id === 'autumn';

    const sandstoneMat = new THREE.MeshStandardMaterial({
      color: 0xcd853f, roughness: 0.85, flatShading: true,
    });
    const ashokaColor = isWinter ? 0x94a3b8 : (isAutumn ? 0xd97706 : 0x15803d);
    const ashokaMat = new THREE.MeshStandardMaterial({
      color: ashokaColor, roughness: 0.7, flatShading: true,
    });
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x452311, roughness: 0.9,
    });
    const marigoldOrange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 });
    const marigoldYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });

    // 1. Carved Jharokha Sandstone Benches
    const benchSpots = [
      { x: 18.0, z: 6.5, rot: -0.4, seatY: 0.45 },
      { x: -18.0, z: 6.5, rot: 0.4, seatY: 0.45 },
      { x: 8.5, z: -17.5, rot: Math.PI / 4, seatY: 0.45 },
      { x: -10.5, z: 12.0, rot: 0.2, seatY: 0.45 },
      { x: 14.0, z: -12.0, rot: -Math.PI / 6, seatY: 0.45 },
    ];
    this.benches = benchSpots;
    benchSpots.forEach(b => {
      const bg = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.7), sandstoneMat);
      seat.position.y = 0.45;
      bg.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 0.12), sandstoneMat);
      back.position.set(0, 0.8, -0.32);
      bg.add(back);
      for (const lx of [-0.85, 0.85]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.6), sandstoneMat);
        leg.position.set(lx, 0.22, 0);
        bg.add(leg);
      }
      bg.position.set(b.x, 0, b.z);
      bg.rotation.y = b.rot;
      this.floraGroup.add(bg);
    });

    // 2. Tall Sacred Ashoka Trees
    const treeSpots = [
      { x: 23.0, z: -7.0, h: 6.5 },
      { x: 24.5, z: 2.5, h: 7.2 },
      { x: -24.0, z: 3.5, h: 6.8 },
      { x: 12.5, z: 21.0, h: 5.8 },
      { x: -12.5, z: 20.5, h: 6.0 },
    ];
    treeSpots.forEach(ts => {
      const tg = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, ts.h * 0.35, 6), trunkMat);
      trunk.position.y = ts.h * 0.18;
      tg.add(trunk);

      for (let f = 0; f < 4; f++) {
        const rad = 1.8 - f * 0.35;
        const foliage = new THREE.Mesh(new THREE.ConeGeometry(rad, 2.2, 7), ashokaMat);
        foliage.position.y = ts.h * 0.3 + f * 1.3;
        foliage.castShadow = true;
        tg.add(foliage);
      }
      tg.position.set(ts.x, 0, ts.z);
      this.floraGroup.add(tg);
    });

    // 3. Marigold Flower Clusters
    if (!isWinter) {
      const flowerBedSpots = [
        { x: 14.5, z: -7.5 }, { x: -12.5, z: -1.0 },
        { x: 7.5, z: 16.0 },  { x: -7.5, z: 16.0 },
      ];
      flowerBedSpots.forEach(fb => {
        const bed = new THREE.Group();
        for (let m = 0; m < 7; m++) {
          const mx = (Math.random() - 0.5) * 1.6;
          const mz = (Math.random() - 0.5) * 1.6;
          const mat = m % 2 === 0 ? marigoldOrange : marigoldYellow;
          const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), mat);
          fl.position.set(mx, 0.18 + (m % 3) * 0.08, mz);
          bed.add(fl);
        }
        bed.position.set(fb.x, 0, fb.z);
        this.floraGroup.add(bed);
      });
    }
  }

  // ─── DAY / NIGHT TRANSITION ───────────────────────────
  updateDayNight(isNight, duration = 1.0) {
    this.isNight = isNight;

    this.diyaLights.forEach(light => {
      if (isNight) light.visible = true;
      gsap.to(light, {
        intensity: isNight ? 2.4 : 0.0,
        duration: duration,
        ease: 'power2.inOut',
        onComplete: () => {
          if (!isNight) light.visible = false;
        },
      });
    });
  }

  // ─── QR MODE TRANSITION ──────────────────────────────
  setQRMode(isQR, duration = 1.8) {
    this.isQRMode = isQR;

    gsap.to(this.group.position, {
      y: isQR ? -16.0 : 0.0,
      duration: duration,
      ease: 'power3.inOut',
    });

    gsap.to(this.group.scale, {
      x: isQR ? 0.01 : 1.0,
      y: isQR ? 0.01 : 1.0,
      z: isQR ? 0.01 : 1.0,
      duration: duration,
      ease: 'power3.inOut',
    });
  }

  // ─── OPTIMIZED UPDATE (Zero CPU vertex buffer re-upload) ──
  update(time = 0) {
    if (this.isQRMode) return;

    if (this.themeConfig?.id !== 'winter') {
      if (this.waterMesh) {
        this.waterMesh.rotation.y = Math.sin(time * 0.5) * 0.008;
      }
      if (this.waterfallStream) {
        // Fast GPU-friendly oscillation without CPU buffer re-upload
        this.waterfallStream.position.z = Math.sin(time * 4.0) * 0.015;
      }
      this.foamSparks.forEach((foam, idx) => {
        foam.scale.x = 1.6 + Math.sin(time * 6.0 + idx * 1.5) * 0.15;
      });
    }
  }
}
