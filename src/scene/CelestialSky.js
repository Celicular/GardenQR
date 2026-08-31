import * as THREE from 'three';
import gsap from 'gsap';

/**
 * CelestialSky
 * Framed Sun & Moon orbs positioned within the camera's upper FOV,
 * with radiant glowing coronas, twinkling stars, and day/night arc animations.
 */
export class CelestialSky {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.sunGroup = new THREE.Group();
    this.moonGroup = new THREE.Group();
    this.starsMesh = null;
    this.firefliesMesh = null;

    this.group.add(this.sunGroup);
    this.group.add(this.moonGroup);

    this.isNight = false;
    this.starCount = 180;
    this.fireflyCount = 40;
    this.fireflyData = [];

    // Frame positions prominently inside the upper camera view
    this.sunPosDay = new THREE.Vector3(18.0, 26.0, -18.0);
    this.sunPosNight = new THREE.Vector3(18.0, -15.0, -18.0);

    this.moonPosDay = new THREE.Vector3(-18.0, -15.0, -18.0);
    this.moonPosNight = new THREE.Vector3(-18.0, 25.0, -18.0);

    this._initSun();
    this._initMoon();
    this._initStars();
    this._initFireflies();

    this.sunGroup.position.copy(this.sunPosDay);
    this.moonGroup.position.copy(this.moonPosDay);
  }

  _initSun() {
    // 1. Surya Core
    const coreGeo = new THREE.SphereGeometry(3.2, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffe600,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    this.sunGroup.add(core);

    // 2. Radiant Outer Corona
    const coronaGeo = new THREE.SphereGeometry(4.8, 32, 32);
    const coronaMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.45,
      side: THREE.BackSide,
    });
    const corona = new THREE.Mesh(coronaGeo, coronaMat);
    this.sunGroup.add(corona);

    // 3. Indian Surya Ray Ring (Vedic Sunburst)
    const rayCount = 12;
    const rayGeo = new THREE.ConeGeometry(0.55, 3.5, 4);
    const rayMat = new THREE.MeshBasicMaterial({
      color: 0xfdba74,
      transparent: true,
      opacity: 0.65,
    });

    for (let i = 0; i < rayCount; i++) {
      const angle = (i / rayCount) * Math.PI * 2;
      const ray = new THREE.Mesh(rayGeo, rayMat);
      ray.position.set(Math.cos(angle) * 4.6, Math.sin(angle) * 4.6, 0);
      ray.rotation.z = angle - Math.PI / 2;
      this.sunGroup.add(ray);
    }
  }

  _initMoon() {
    // 1. Chandra Lunar Core
    const moonGeo = new THREE.SphereGeometry(2.8, 32, 32);
    const moonMat = new THREE.MeshBasicMaterial({
      color: 0xf0fdf4,
    });
    const moonCore = new THREE.Mesh(moonGeo, moonMat);
    this.moonGroup.add(moonCore);

    // 2. Soft Blue Halo Corona
    const haloGeo = new THREE.SphereGeometry(4.4, 32, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.38,
      side: THREE.BackSide,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    this.moonGroup.add(halo);

    // 3. Subtle Voxel Craters
    const craterMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe });
    const craterSpots = [
      { x: 0.8, y: 0.6, z: 2.2, r: 0.6 },
      { x: -0.9, y: -0.5, z: 2.1, r: 0.8 },
      { x: 0.4, y: -1.1, z: 2.2, r: 0.5 },
    ];
    craterSpots.forEach(c => {
      const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(c.r, 0), craterMat);
      cr.position.set(c.x, c.y, c.z);
      this.moonGroup.add(cr);
    });
  }

  _initStars() {
    const starGeo = new THREE.SphereGeometry(0.2, 6, 6);
    const starMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.0,
    });

    this.starsMesh = new THREE.InstancedMesh(starGeo, starMat, this.starCount);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < this.starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * (Math.PI / 2.5);
      const radius = 55 + Math.random() * 20;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.cos(phi) + 6;
      const z = radius * Math.sin(phi) * Math.sin(theta);

      dummy.position.set(x, y, z);
      dummy.scale.setScalar(0.8 + Math.random() * 1.0);
      dummy.updateMatrix();
      this.starsMesh.setMatrixAt(i, dummy.matrix);
    }

    this.starsMesh.instanceMatrix.needsUpdate = true;
    this.group.add(this.starsMesh);
  }

  _initFireflies() {
    const ffGeo = new THREE.SphereGeometry(0.15, 6, 6);
    const ffMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.0,
    });

    this.firefliesMesh = new THREE.InstancedMesh(ffGeo, ffMat, this.fireflyCount);
    this.firefliesMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < this.fireflyCount; i++) {
      const p = {
        baseX: (Math.random() - 0.5) * 48,
        baseY: 2.0 + Math.random() * 7.0,
        baseZ: (Math.random() - 0.5) * 48,
        speed: 0.7 + Math.random() * 1.0,
        phase: Math.random() * Math.PI * 2,
        radius: 1.0 + Math.random() * 2.0,
      };
      this.fireflyData.push(p);

      dummy.position.set(p.baseX, p.baseY, p.baseZ);
      dummy.updateMatrix();
      this.firefliesMesh.setMatrixAt(i, dummy.matrix);
    }

    this.firefliesMesh.instanceMatrix.needsUpdate = true;
    this.group.add(this.firefliesMesh);
  }

  setDayNight(isNight, duration = 1.2) {
    this.isNight = isNight;

    const targetSun = isNight ? this.sunPosNight : this.sunPosDay;
    const targetMoon = isNight ? this.moonPosNight : this.moonPosDay;

    // Sun Arc Transition
    gsap.to(this.sunGroup.position, {
      x: targetSun.x,
      y: targetSun.y,
      z: targetSun.z,
      duration: duration,
      ease: 'power2.inOut',
    });

    // Moon Arc Transition
    gsap.to(this.moonGroup.position, {
      x: targetMoon.x,
      y: targetMoon.y,
      z: targetMoon.z,
      duration: duration,
      ease: 'power2.inOut',
    });

    // Stars Opacity
    if (this.starsMesh) {
      gsap.to(this.starsMesh.material, {
        opacity: isNight ? 0.9 : 0.0,
        duration: duration,
        ease: 'power2.inOut',
      });
    }

    // Fireflies Opacity
    if (this.firefliesMesh) {
      gsap.to(this.firefliesMesh.material, {
        opacity: isNight ? 0.95 : 0.0,
        duration: duration,
        ease: 'power2.inOut',
      });
    }
  }

  setQRMode(isQR, duration = 0.9) {
    gsap.to(this.group.scale, {
      x: isQR ? 0.01 : 1.0,
      y: isQR ? 0.01 : 1.0,
      z: isQR ? 0.01 : 1.0,
      duration: duration,
      ease: 'power3.inOut',
    });
  }

  update(elapsedTime = 0) {
    if (!this.isNight) {
      this.sunGroup.position.y = this.sunPosDay.y + Math.sin(elapsedTime * 0.8) * 0.6;
      this.sunGroup.rotation.z = elapsedTime * 0.12; // Rotate sunburst rays
    } else {
      this.moonGroup.position.y = this.moonPosNight.y + Math.sin(elapsedTime * 0.6) * 0.5;

      if (this.firefliesMesh) {
        const dummy = new THREE.Object3D();
        for (let i = 0; i < this.fireflyCount; i++) {
          const p = this.fireflyData[i];
          const x = p.baseX + Math.cos(elapsedTime * p.speed + p.phase) * p.radius;
          const y = p.baseY + Math.sin(elapsedTime * p.speed * 1.2 + p.phase) * 0.6;
          const z = p.baseZ + Math.sin(elapsedTime * p.speed * 0.9 + p.phase) * p.radius;

          dummy.position.set(x, y, z);
          dummy.scale.setScalar(0.85 + Math.sin(elapsedTime * 3.5 + p.phase) * 0.35);
          dummy.updateMatrix();
          this.firefliesMesh.setMatrixAt(i, dummy.matrix);
        }
        this.firefliesMesh.instanceMatrix.needsUpdate = true;
      }
    }
  }

  getActiveLightPos() {
    return this.isNight ? this.moonGroup.position : this.sunGroup.position;
  }
}
