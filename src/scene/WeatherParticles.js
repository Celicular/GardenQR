import * as THREE from 'three';

/**
 * Weather Particle System
 * Manages drifting falling petals, leaves, pollen sparkles, and snow with wind physics.
 */
export class WeatherParticles {
  constructor(scene, count = 180) {
    this.scene = scene;
    this.count = count;
    this.mesh = null;
    this.dummy = new THREE.Object3D();
    this.particles = [];
    this.particleType = 'petals';
    this.color = new THREE.Color('#ffb7d5');
    this.boundRadius = 16;
    this.heightRange = 22;

    this.init();
  }

  init() {
    // Petal / leaf / snow geometry: small curved petal or flat quad
    const geometry = new THREE.PlaneGeometry(0.35, 0.45);
    // Double sided material with soft lighting
    const material = new THREE.MeshStandardMaterial({
      color: this.color,
      side: THREE.DoubleSide,
      roughness: 0.6,
      metalness: 0.1,
      transparent: true,
      opacity: 0.85,
    });

    this.mesh = new THREE.InstancedMesh(geometry, material, this.count);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;

    // Initialize particle states
    for (let i = 0; i < this.count; i++) {
      this.particles.push(this.createParticle(true));
    }

    this.scene.add(this.mesh);
    this.updateMesh();
  }

  createParticle(randomY = false) {
    return {
      x: (Math.random() - 0.5) * this.boundRadius * 2,
      y: randomY ? Math.random() * this.heightRange : this.heightRange + Math.random() * 4,
      z: (Math.random() - 0.5) * this.boundRadius * 2,
      vx: (Math.random() - 0.5) * 0.02 + 0.015,
      vy: -(0.025 + Math.random() * 0.035),
      vz: (Math.random() - 0.5) * 0.02 + 0.01,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      rz: Math.random() * Math.PI * 2,
      vrx: (Math.random() - 0.5) * 0.05,
      vry: (Math.random() - 0.5) * 0.05,
      vrz: (Math.random() - 0.5) * 0.05,
      scale: 0.6 + Math.random() * 0.7,
      flutterSpeed: 1.5 + Math.random() * 2.5,
      flutterAmp: 0.015 + Math.random() * 0.02,
      seed: Math.random() * 100,
    };
  }

  updateConfig(config) {
    if (config.particleColor && this.mesh?.material) {
      this.color.set(config.particleColor);
      this.mesh.material.color.copy(this.color);
      this.mesh.material.needsUpdate = true;
    }
    if (config.particleType) {
      this.particleType = config.particleType;
    }
  }

  burst(origin = new THREE.Vector3(0, 5, 0), count = 40) {
    for (let i = 0; i < Math.min(count, this.count); i++) {
      const p = this.particles[i];
      p.x = origin.x + (Math.random() - 0.5) * 4;
      p.y = origin.y + Math.random() * 3;
      p.z = origin.z + (Math.random() - 0.5) * 4;
      p.vx = (Math.random() - 0.5) * 0.15;
      p.vy = 0.05 + Math.random() * 0.1;
      p.vz = (Math.random() - 0.5) * 0.15;
    }
  }

  update(delta = 0.016, time = 0) {
    if (!this.mesh) return;

    for (let i = 0; i < this.count; i++) {
      const p = this.particles[i];

      // Wind sway flutter
      const flutterX = Math.sin(time * p.flutterSpeed + p.seed) * p.flutterAmp;
      const flutterZ = Math.cos(time * p.flutterSpeed * 0.8 + p.seed) * p.flutterAmp;

      p.x += p.vx + flutterX;
      p.y += p.vy;
      p.z += p.vz + flutterZ;

      p.rx += p.vrx;
      p.ry += p.vry;
      p.rz += p.vrz;

      // Reset when falling below platform
      if (p.y < -0.5 || Math.abs(p.x) > this.boundRadius || Math.abs(p.z) > this.boundRadius) {
        Object.assign(p, this.createParticle(false));
      }

      this.dummy.position.set(p.x, p.y, p.z);
      this.dummy.rotation.set(p.rx, p.ry, p.rz);
      this.dummy.scale.setScalar(p.scale);
      this.dummy.updateMatrix();

      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }

    this.mesh.instanceMatrix.needsUpdate = true;
  }

  updateMesh() {
    this.update(0.016, 0);
  }

  dispose() {
    if (this.mesh) {
      this.scene.remove(this.mesh);
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
    }
  }
}
