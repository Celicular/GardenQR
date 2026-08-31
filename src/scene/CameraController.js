import * as THREE from 'three';
import gsap from 'gsap';

/**
 * Camera Controller
 * Calibrated with reduced zoom (50% smaller footprint on screen) for generous margins
 * and zero overlap with bottom toolbars.
 */
export class CameraController {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;

    this.isQRMode = false;
    this.isTransitioning = false;

    // View configurations (zoomed out with upward offset to avoid bottom UI overlap)
    this.isoPos = new THREE.Vector3(38, 48, 38);
    this.isoTarget = new THREE.Vector3(0, 2.0, 0);
    this.isoUp = new THREE.Vector3(0, 1, 0);

    // Zoomed out (y = 86) and offset upward (z = 4.2) for generous framing above bottom toolbars
    this.qrPos = new THREE.Vector3(0, 86, 4.2001);
    this.qrTarget = new THREE.Vector3(0, 0, 4.2);
    this.qrUp = new THREE.Vector3(0, 0, -1);

    this.currentPos = this.isoPos.clone();
    this.currentTarget = this.isoTarget.clone();
    this.currentUp = this.isoUp.clone();

    // Orbit & Parallax in 3D mode
    this.isDragging = false;
    this.prevMouse = { x: 0, y: 0 };
    this.orbitAngles = { theta: Math.PI / 4, phi: Math.PI / 3.4, radius: 70 };
    this.targetAngles = { ...this.orbitAngles };

    this.initControls();
    this.updateCamera();
  }

  initControls() {
    const el = this.domElement;

    el.addEventListener('pointerdown', (e) => {
      if (this.isQRMode || this.isTransitioning) return;
      this.isDragging = true;
      this.prevMouse = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging || this.isQRMode || this.isTransitioning) return;
      const dx = e.clientX - this.prevMouse.x;
      const dy = e.clientY - this.prevMouse.y;
      this.prevMouse = { x: e.clientX, y: e.clientY };

      this.targetAngles.theta -= dx * 0.0045;
      this.targetAngles.phi = Math.max(0.3, Math.min(Math.PI / 2.15, this.targetAngles.phi + dy * 0.0045));
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    el.addEventListener('wheel', (e) => {
      if (this.isQRMode || this.isTransitioning) return;
      e.preventDefault();
      this.targetAngles.radius = Math.max(40, Math.min(90, this.targetAngles.radius + e.deltaY * 0.035));
    }, { passive: false });
  }

  getOrientation() {
    return {
      theta: this.targetAngles.theta,
      phi: this.targetAngles.phi,
    };
  }

  setOrientation(theta, phi) {
    if (theta !== undefined && !isNaN(theta)) {
      this.targetAngles.theta = theta;
      this.orbitAngles.theta = theta;
    }
    if (phi !== undefined && !isNaN(phi)) {
      this.targetAngles.phi = phi;
      this.orbitAngles.phi = phi;
    }
    this.updateCamera();
  }

  setMode(toQR, duration = 0.95) {
    if (this.isQRMode === toQR) return Promise.resolve();
    this.isQRMode = toQR;
    this.isTransitioning = true;

    return new Promise((resolve) => {
      const tl = gsap.timeline({
        onUpdate: () => this.updateCamera(),
        onComplete: () => {
          this.isTransitioning = false;
          resolve();
        },
      });

      if (toQR) {
        tl.to(this.currentPos, {
          x: this.qrPos.x,
          y: this.qrPos.y,
          z: this.qrPos.z,
          duration: duration,
          ease: 'power3.inOut',
        }, 0);

        tl.to(this.currentTarget, {
          x: this.qrTarget.x,
          y: this.qrTarget.y,
          z: this.qrTarget.z,
          duration: duration,
          ease: 'power3.inOut',
        }, 0);

        tl.to(this.currentUp, {
          x: this.qrUp.x,
          y: this.qrUp.y,
          z: this.qrUp.z,
          duration: duration,
          ease: 'power3.inOut',
        }, 0);
      } else {
        this.targetAngles.theta = Math.PI / 4;
        this.targetAngles.phi = Math.PI / 3.4;
        this.targetAngles.radius = 70;

        const targetPos = this.calcSphericalPos(this.targetAngles);

        tl.to(this.currentPos, {
          x: targetPos.x,
          y: targetPos.y,
          z: targetPos.z,
          duration: duration,
          ease: 'power3.out',
        }, 0);

        tl.to(this.currentTarget, {
          x: this.isoTarget.x,
          y: this.isoTarget.y,
          z: this.isoTarget.z,
          duration: duration,
          ease: 'power3.out',
        }, 0);

        tl.to(this.currentUp, {
          x: this.isoUp.x,
          y: this.isoUp.y,
          z: this.isoUp.z,
          duration: duration,
          ease: 'power3.out',
        }, 0);
      }
    });
  }

  calcSphericalPos(angles) {
    const x = angles.radius * Math.sin(angles.phi) * Math.sin(angles.theta);
    const y = angles.radius * Math.cos(angles.phi);
    const z = angles.radius * Math.sin(angles.phi) * Math.cos(angles.theta);
    return new THREE.Vector3(x, y, z);
  }

  update(delta = 0.016) {
    if (this.isTransitioning) return;

    if (!this.isQRMode) {
      this.orbitAngles.theta += (this.targetAngles.theta - this.orbitAngles.theta) * 0.1;
      this.orbitAngles.phi += (this.targetAngles.phi - this.orbitAngles.phi) * 0.1;
      this.orbitAngles.radius += (this.targetAngles.radius - this.orbitAngles.radius) * 0.1;

      const pos = this.calcSphericalPos(this.orbitAngles);
      this.currentPos.copy(pos);
      this.currentTarget.copy(this.isoTarget);
      this.currentUp.copy(this.isoUp);

      this.updateCamera();
    }
  }

  updateCamera() {
    this.camera.up.copy(this.currentUp).normalize();
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentTarget);
  }
}
