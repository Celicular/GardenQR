import * as THREE from 'three';
import gsap from 'gsap';

/**
 * PlayerController
 * Interactive 3D Avatar Explorer Mode with:
 * - Low-poly / Voxel Explorer character model with procedural walk/run limb animations
 * - 3rd-Person Chase & 1st-Person Eye-Level Camera Modes (toggled with 'V')
 * - Full locomotion: WASD walk, Shift sprint, Space jump & gravity
 * - Comprehensive collision bounding boxes (Tree trunk, Mountain, Pavilion, Torana, Kund, Island edge)
 */
export class PlayerController {
  constructor(scene, camera, domElement) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;

    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.group.visible = false; // Hidden until Explorer Mode is activated

    this.isActive = false;
    this.viewMode = 'third'; // 'third' or 'first'

    // Physics & Locomotion State
    this.position = new THREE.Vector3(0, 0, 14.0); // Spawns near the Torana walkway
    this.velocity = new THREE.Vector3();
    this.rotationY = Math.PI; // Face towards garden
    this.isGrounded = true;
    this.jumpVelocity = 7.5;
    this.gravity = -22.0;

    // Posture & Interactive Actions
    this.posture = 'stand'; // 'stand', 'sit', 'lie'
    this.isSittingOnBench = false;
    this.currentBench = null;
    this.benches = [];
    this.onNearBench = null; // Callback for UI prompt
    this.onPostureChange = null;

    // Speeds
    this.walkSpeed = 5.5;
    this.sprintSpeed = 10.0;

    // Input States
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false,
      jump: false,
    };

    // Camera Chase & Mouse Look
    this.cameraYaw = Math.PI;
    this.cameraPitch = 0.25;
    this.isMouseDown = false;
    this.prevMouse = { x: 0, y: 0 };

    // Character Limbs for animation
    this.leftArm = null;
    this.rightArm = null;
    this.leftLeg = null;
    this.rightLeg = null;
    this.head = null;
    this.bodyMesh = null;

    this._buildCharacterModel();
    this._setupInputListeners();
  }

  _buildCharacterModel() {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.8 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.7, flatShading: true }); // Saffron shirt
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8, flatShading: true });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x271911, roughness: 0.9, flatShading: true });
    const shoesMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });

    // 1. Torso
    const torsoGeo = new THREE.BoxGeometry(0.55, 0.65, 0.35);
    this.bodyMesh = new THREE.Mesh(torsoGeo, shirtMat);
    this.bodyMesh.position.y = 0.95;
    this.bodyMesh.castShadow = true;
    this.group.add(this.bodyMesh);

    // 2. Head & Facial Features
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.48, 0);

    const headGeo = new THREE.BoxGeometry(0.38, 0.38, 0.38);
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    const hairGeo = new THREE.BoxGeometry(0.42, 0.18, 0.42);
    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.y = 0.14;
    headGroup.add(hair);

    // Expressive Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeShineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyeGeo = new THREE.BoxGeometry(0.07, 0.07, 0.04);
    const shineGeo = new THREE.BoxGeometry(0.025, 0.025, 0.045);

    // Left Eye
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.09, 0.02, 0.195);
    headGroup.add(leftEye);

    const leftShine = new THREE.Mesh(shineGeo, eyeShineMat);
    leftShine.position.set(-0.075, 0.035, 0.2);
    headGroup.add(leftShine);

    // Right Eye
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.09, 0.02, 0.195);
    headGroup.add(rightEye);

    const rightShine = new THREE.Mesh(shineGeo, eyeShineMat);
    rightShine.position.set(0.105, 0.035, 0.2);
    headGroup.add(rightShine);

    // Eyebrows
    const browGeo = new THREE.BoxGeometry(0.09, 0.025, 0.04);
    const leftBrow = new THREE.Mesh(browGeo, hairMat);
    leftBrow.position.set(-0.09, 0.08, 0.195);
    headGroup.add(leftBrow);

    const rightBrow = new THREE.Mesh(browGeo, hairMat);
    rightBrow.position.set(0.09, 0.08, 0.195);
    headGroup.add(rightBrow);

    // Smile
    const mouthMat = new THREE.MeshBasicMaterial({ color: 0x991b1b });
    const mouthGeo = new THREE.BoxGeometry(0.12, 0.03, 0.04);
    const mouth = new THREE.Mesh(mouthGeo, mouthMat);
    mouth.position.set(0, -0.09, 0.195);
    headGroup.add(mouth);

    // Tilak / Forehead Mark
    const tilakMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
    const tilakGeo = new THREE.BoxGeometry(0.03, 0.07, 0.04);
    const tilak = new THREE.Mesh(tilakGeo, tilakMat);
    tilak.position.set(0, 0.085, 0.198);
    headGroup.add(tilak);

    this.head = headGroup;
    this.group.add(this.head);

    // 3. Arms (Pivot at shoulder)
    const armGeo = new THREE.BoxGeometry(0.16, 0.55, 0.16);
    armGeo.translate(0, -0.22, 0);

    this.leftArm = new THREE.Mesh(armGeo, shirtMat);
    this.leftArm.position.set(-0.38, 1.2, 0);
    this.leftArm.castShadow = true;
    this.group.add(this.leftArm);

    this.rightArm = new THREE.Mesh(armGeo, shirtMat);
    this.rightArm.position.set(0.38, 1.2, 0);
    this.rightArm.castShadow = true;
    this.group.add(this.rightArm);

    // 4. Legs (Pivot at hip)
    const legGeo = new THREE.BoxGeometry(0.18, 0.6, 0.18);
    legGeo.translate(0, -0.25, 0);

    this.leftLeg = new THREE.Mesh(legGeo, pantsMat);
    this.leftLeg.position.set(-0.16, 0.62, 0);
    this.leftLeg.castShadow = true;
    this.group.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(legGeo, pantsMat);
    this.rightLeg.position.set(0.16, 0.62, 0);
    this.rightLeg.castShadow = true;
    this.group.add(this.rightLeg);
  }

  _setupInputListeners() {
    window.addEventListener('keydown', (e) => {
      if (!this.isActive) return;

      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') {
        this.keys.forward = true;
        if (this.posture !== 'stand') this.setPosture('stand');
      }
      if (code === 'KeyS' || code === 'ArrowDown') {
        this.keys.backward = true;
        if (this.posture !== 'stand') this.setPosture('stand');
      }
      if (code === 'KeyA' || code === 'ArrowLeft') {
        this.keys.left = true;
        if (this.posture !== 'stand') this.setPosture('stand');
      }
      if (code === 'KeyD' || code === 'ArrowRight') {
        this.keys.right = true;
        if (this.posture !== 'stand') this.setPosture('stand');
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight') this.keys.sprint = true;
      if (code === 'Space') {
        if (this.posture !== 'stand') {
          this.setPosture('stand');
        } else if (this.isGrounded) {
          this.velocity.y = this.jumpVelocity;
          this.isGrounded = false;
        }
      }
      if (code === 'KeyE') {
        this.toggleSit();
      }
      if (code === 'KeyX') {
        this.toggleLieDown();
      }
      if (code === 'KeyV') {
        this.toggleViewMode();
      }
      if (code === 'KeyL') {
        this.togglePointerLock();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (!this.isActive) return;

      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') this.keys.forward = false;
      if (code === 'KeyS' || code === 'ArrowDown') this.keys.backward = false;
      if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = false;
      if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = false;
      if (code === 'ShiftLeft' || code === 'ShiftRight') this.keys.sprint = false;
    });

    // Pointer Lock Change
    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = document.pointerLockElement === this.domElement;
    });

    // Click canvas to lock pointer in Explorer Mode
    this.domElement.addEventListener('click', () => {
      if (this.isActive && !this.isPointerLocked) {
        this.domElement.requestPointerLock();
      }
    });

    // Mouse Look / Pointer Lock Camera Movement
    window.addEventListener('mousemove', (e) => {
      if (!this.isActive) return;

      if (this.isPointerLocked || this.isMouseDown) {
        const sensitivity = 0.0032;
        this.cameraYaw -= e.movementX * sensitivity;
        this.cameraPitch = Math.max(-0.45, Math.min(1.15, this.cameraPitch + e.movementY * sensitivity));
      }
    });

    this.domElement.addEventListener('mousedown', (e) => {
      if (!this.isActive) return;
      this.isMouseDown = true;
      this.prevMouse = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
      this.isMouseDown = false;
    });
  }

  togglePointerLock() {
    if (document.pointerLockElement === this.domElement) {
      document.exitPointerLock();
    } else {
      this.domElement.requestPointerLock();
    }
  }

  toggleViewMode() {
    this.viewMode = this.viewMode === 'third' ? 'first' : 'third';
    // In 1st person, hide avatar head/body so it doesn't clip
    this.group.children.forEach(c => {
      c.visible = this.viewMode === 'third';
    });
  }

  getNearestBench(maxDist = 3.4) {
    if (!this.benches || this.benches.length === 0) return null;
    let nearest = null;
    let minDist = maxDist;
    for (const b of this.benches) {
      const d = Math.hypot(this.position.x - b.x, this.position.z - b.z);
      if (d < minDist) {
        minDist = d;
        nearest = b;
      }
    }
    return nearest;
  }

  toggleSit() {
    if (this.posture === 'sit') {
      this.setPosture('stand');
    } else {
      const bench = this.getNearestBench(3.4);
      if (bench) {
        // Sit on bench facing outwards
        this.position.set(bench.x, 0, bench.z);
        this.rotationY = bench.rot + Math.PI / 2;
        this.setPosture('sit', true, bench);
      } else {
        // Sit on ground
        this.setPosture('sit', false, null);
      }
    }
  }

  toggleLieDown() {
    if (this.posture === 'lie') {
      this.setPosture('stand');
    } else {
      this.setPosture('lie');
    }
  }

  setPosture(posture, isBench = false, bench = null) {
    this.posture = posture;
    this.isSittingOnBench = isBench;
    this.currentBench = bench;
    if (this.onPostureChange) this.onPostureChange(this.posture, this.isSittingOnBench);
  }

  activate(startPos = new THREE.Vector3(0, 0, 14.0)) {
    this.isActive = true;
    this.position.copy(startPos);
    this.group.position.copy(this.position);
    this.group.visible = true;
    this.viewMode = 'third';
    this.group.children.forEach(c => { c.visible = true; });
    this.cameraYaw = Math.PI;
    this.cameraPitch = 0.25;
    this.setPosture('stand');
  }

  deactivate() {
    this.isActive = false;
    this.group.visible = false;
    // Reset key states
    Object.keys(this.keys).forEach(k => { this.keys[k] = false; });
    this.setPosture('stand');
  }

  // ─── COLLISION DETECTION SYSTEM ─────────────────────────
  _resolveCollisions(newPos) {
    const playerRadius = 0.5;

    // 1. Island Perimeter Boundary (Must stay inside R = 26.5)
    const distFromCenter = Math.hypot(newPos.x, newPos.z);
    const maxR = 26.2;
    if (distFromCenter > maxR) {
      const angle = Math.atan2(newPos.z, newPos.x);
      newPos.x = Math.cos(angle) * maxR;
      newPos.z = Math.sin(angle) * maxR;
    }

    // 2. Central Tree Trunk Collider
    const treeCenter = { x: 0, z: 0, r: 1.6 };
    const dTree = Math.hypot(newPos.x - treeCenter.x, newPos.z - treeCenter.z);
    if (dTree < treeCenter.r + playerRadius) {
      const angle = Math.atan2(newPos.z - treeCenter.z, newPos.x - treeCenter.x);
      newPos.x = treeCenter.x + Math.cos(angle) * (treeCenter.r + playerRadius);
      newPos.z = treeCenter.z + Math.sin(angle) * (treeCenter.r + playerRadius);
    }

    // 3. Mountain Mass Collider
    const mCenter = { x: -17.5, z: -15.0, r: 8.2 };
    const dM = Math.hypot(newPos.x - mCenter.x, newPos.z - mCenter.z);
    if (dM < mCenter.r + playerRadius) {
      const angle = Math.atan2(newPos.z - mCenter.z, newPos.x - mCenter.x);
      newPos.x = mCenter.x + Math.cos(angle) * (mCenter.r + playerRadius);
      newPos.z = mCenter.z + Math.sin(angle) * (mCenter.r + playerRadius);
    }

    // 4. Rajasthani Chhatri Pavilion Collider
    const chhatriCenter = { x: 18.5, z: -15.0, r: 3.8 };
    const dChhatri = Math.hypot(newPos.x - chhatriCenter.x, newPos.z - chhatriCenter.z);
    if (dChhatri < chhatriCenter.r + playerRadius) {
      const angle = Math.atan2(newPos.z - chhatriCenter.z, newPos.x - chhatriCenter.x);
      newPos.x = chhatriCenter.x + Math.cos(angle) * (chhatriCenter.r + playerRadius);
      newPos.z = chhatriCenter.z + Math.sin(angle) * (chhatriCenter.r + playerRadius);
    }

    // 5. Torana Gateway Pillars Colliders
    const toranaPillars = [
      { x: -2.6, z: 18.5, r: 0.6 },
      { x: 2.6, z: 18.5, r: 0.6 },
    ];
    toranaPillars.forEach(p => {
      const dp = Math.hypot(newPos.x - p.x, newPos.z - p.z);
      if (dp < p.r + playerRadius) {
        const angle = Math.atan2(newPos.z - p.z, newPos.x - p.x);
        newPos.x = p.x + Math.cos(angle) * (p.r + playerRadius);
        newPos.z = p.z + Math.sin(angle) * (p.r + playerRadius);
      }
    });

    // 6. Lotus Kund Pool Boundary (Prevent walking inside the deep water)
    const kund = { minX: -22.5, maxX: -12.5, minZ: -11.5, maxZ: -4.0 };
    if (newPos.x > kund.minX && newPos.x < kund.maxX && newPos.z > kund.minZ && newPos.z < kund.maxZ) {
      // Push out to nearest edge
      const dx1 = Math.abs(newPos.x - kund.minX);
      const dx2 = Math.abs(newPos.x - kund.maxX);
      const dz1 = Math.abs(newPos.z - kund.minZ);
      const dz2 = Math.abs(newPos.z - kund.maxZ);
      const minD = Math.min(dx1, dx2, dz1, dz2);
      if (minD === dx1) newPos.x = kund.minX;
      else if (minD === dx2) newPos.x = kund.maxX;
      else if (minD === dz1) newPos.z = kund.minZ;
      else newPos.z = kund.maxZ;
    }

    return newPos;
  }

  update(delta = 0.016, elapsed = 0) {
    if (!this.isActive) return;

    // Check nearby bench for UI prompt
    if (this.onNearBench) {
      this.onNearBench(this.getNearestBench(3.4));
    }

    // 1. Determine Movement Direction relative to Camera Yaw
    const moveDir = new THREE.Vector3();
    if (this.keys.forward) moveDir.z -= 1;
    if (this.keys.backward) moveDir.z += 1;
    if (this.keys.left) moveDir.x -= 1;
    if (this.keys.right) moveDir.x += 1;

    const isMoving = moveDir.lengthSq() > 0;
    const speed = this.keys.sprint ? this.sprintSpeed : this.walkSpeed;

    if (isMoving && this.posture !== 'stand') {
      this.setPosture('stand');
    }

    if (isMoving) {
      moveDir.normalize();

      // Forward vector from camera looking forward into the scene
      const forward = new THREE.Vector3(-Math.sin(this.cameraYaw), 0, -Math.cos(this.cameraYaw));
      const right = new THREE.Vector3(Math.cos(this.cameraYaw), 0, -Math.sin(this.cameraYaw));

      const worldMove = new THREE.Vector3();
      if (this.keys.forward) worldMove.add(forward);
      if (this.keys.backward) worldMove.sub(forward);
      if (this.keys.right) worldMove.add(right);
      if (this.keys.left) worldMove.sub(right);

      if (worldMove.lengthSq() > 0) {
        worldMove.normalize();
        const nextPos = this.position.clone().addScaledVector(worldMove, speed * delta);
        this._resolveCollisions(nextPos);
        this.position.x = nextPos.x;
        this.position.z = nextPos.z;

        // Smooth avatar rotation towards movement direction
        const targetAngle = Math.atan2(worldMove.x, worldMove.z);
        let diff = targetAngle - this.rotationY;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        this.rotationY += diff * 0.15;
      }
    }

    // 2. Vertical Jump & Gravity Physics
    if (this.posture === 'stand') {
      this.velocity.y += this.gravity * delta;
      this.position.y += this.velocity.y * delta;

      if (this.position.y <= 0.0) {
        this.position.y = 0.0;
        this.velocity.y = 0;
        this.isGrounded = true;
      }
    } else {
      this.velocity.y = 0;
      this.isGrounded = true;
    }

    this.group.position.copy(this.position);
    this.group.rotation.y = this.rotationY;

    // 3. Posture & Limb Animation Rigging
    if (this.posture === 'sit') {
      this.group.rotation.x = 0;
      const seatOffset = this.isSittingOnBench ? 0.28 : 0.0;
      this.bodyMesh.position.y = 0.72 + seatOffset;
      this.head.position.y = 1.25 + seatOffset;
      this.leftLeg.position.set(-0.16, 0.42 + seatOffset, 0);
      this.rightLeg.position.set(0.16, 0.42 + seatOffset, 0);
      this.leftArm.position.set(-0.38, 0.98 + seatOffset, 0);
      this.rightArm.position.set(0.38, 0.98 + seatOffset, 0);

      this.leftLeg.rotation.set(-Math.PI / 2.1, 0, -0.1);
      this.rightLeg.rotation.set(-Math.PI / 2.1, 0, 0.1);
      this.leftArm.rotation.set(-0.35, 0, 0.1);
      this.rightArm.rotation.set(-0.35, 0, -0.1);
    } else if (this.posture === 'lie') {
      // Lie down flat on back with face looking UP at the sky / blossoms
      this.group.rotation.x = Math.PI / 2;
      this.group.position.y = 0.22;
      this.bodyMesh.position.y = 0.95;
      this.head.position.y = 1.48 + Math.sin(elapsed * 2.0) * 0.015;
      this.leftLeg.position.set(-0.16, 0.62, 0);
      this.rightLeg.position.set(0.16, 0.62, 0);
      this.leftArm.position.set(-0.38, 1.2, 0);
      this.rightArm.position.set(0.38, 1.2, 0);

      this.leftArm.rotation.set(0, 0, 0.45);
      this.rightArm.rotation.set(0, 0, -0.45);
      this.leftLeg.rotation.set(0, 0, -0.08);
      this.rightLeg.rotation.set(0, 0, 0.08);
    } else {
      // Standing / Walking / Sprinting
      this.group.rotation.x = 0;
      this.bodyMesh.position.y = 0.95;
      this.leftLeg.position.set(-0.16, 0.62, 0);
      this.rightLeg.position.set(0.16, 0.62, 0);
      this.leftArm.position.set(-0.38, 1.2, 0);
      this.rightArm.position.set(0.38, 1.2, 0);

      const animFreq = this.keys.sprint ? 14.0 : 8.5;
      if (isMoving && this.isGrounded) {
        const limbAngle = Math.sin(elapsed * animFreq) * 0.7;
        this.leftArm.rotation.set(-limbAngle, 0, 0);
        this.rightArm.rotation.set(limbAngle, 0, 0);
        this.leftLeg.rotation.set(limbAngle, 0, 0);
        this.rightLeg.rotation.set(-limbAngle, 0, 0);
        this.head.position.y = 1.48 + Math.abs(Math.sin(elapsed * animFreq)) * 0.04;
      } else {
        // Idle breathing stance
        this.leftArm.rotation.x *= 0.85;
        this.leftArm.rotation.z *= 0.85;
        this.rightArm.rotation.x *= 0.85;
        this.rightArm.rotation.z *= 0.85;
        this.leftLeg.rotation.x *= 0.85;
        this.leftLeg.rotation.z *= 0.85;
        this.rightLeg.rotation.x *= 0.85;
        this.rightLeg.rotation.z *= 0.85;
        this.head.position.y = 1.48 + Math.sin(elapsed * 2.0) * 0.015;
      }
    }

    // 4. Update Camera (1st or 3rd Person)
    this._updateCamera();
  }

  _updateCamera() {
    if (this.viewMode === 'third') {
      // 3rd-Person Smooth Chase Camera
      const dist = 6.2;
      const camHeight = this.posture === 'lie' ? 2.2 : (this.posture === 'sit' ? 2.5 : 3.2);

      const camX = this.position.x + Math.sin(this.cameraYaw) * dist * Math.cos(this.cameraPitch);
      const camY = this.position.y + camHeight + Math.sin(this.cameraPitch) * dist;
      const camZ = this.position.z + Math.cos(this.cameraYaw) * dist * Math.cos(this.cameraPitch);

      this.camera.position.set(camX, camY, camZ);
      this.camera.lookAt(this.position.x, this.position.y + 1.3, this.position.z);
    } else {
      // 1st-Person Eye-Level Camera
      const eyeHeight = 1.48;
      this.camera.position.set(this.position.x, this.position.y + eyeHeight, this.position.z);

      const lookTarget = new THREE.Vector3(
        this.position.x - Math.sin(this.cameraYaw) * 10 * Math.cos(this.cameraPitch),
        this.position.y + eyeHeight - Math.sin(this.cameraPitch) * 10,
        this.position.z - Math.cos(this.cameraYaw) * 10 * Math.cos(this.cameraPitch)
      );
      this.camera.lookAt(lookTarget);
    }
  }
}
