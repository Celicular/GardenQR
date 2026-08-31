# GardenQR — Generative 3D Voxel QR Code Art & Nature Diorama Engine

> **Version:** 2.5.0  
> **Brand & Author:** GardenQR • Made by Celi (Owner: Himadri Shekhar Goswami • `hsg090907.jsr@gmail.com`)  
> **Core Framework:** Three.js (r173+) + Vite + Vanilla JavaScript + GSAP + Web Audio API + Lucide Icons  
> **Status:** Production Grade Comprehensive Engineering & Architecture Specification

---

## 1. Executive Summary & Core Philosophy

**GardenQR** is an interactive, high-performance 3D WebGL application that transforms functional utility (scannable QR codes) into a living, interactive nature diorama.

### The Dual-State Paradigm:
1. **State A: 3D Nature Island Diorama (Isometric View)**
   - A floating nature island diorama featuring a blooming central tree (Sakura, Bonsai, Pine, Willow, Autumn Maple), an alpine mountain peak with a cascading waterfall feeding into a Lotus Kund pond, a Rajasthani golden Chhatri pavilion, an ornate Torana gateway arch, and falling seasonal weather particles.
   - **Crucial Rule:** In 3D Mode, the island feels completely natural, with no artificial geometric artifacts or visible QR borders.
2. **State B: High-Fidelity Scannable QR Code (Top-Down Orthographic View)**
   - Smoothly morphs via GSAP camera glide and mesh transitions into a **100% camera-scannable QR code**:
     - **Finder Patterns (3 Corners):** Formed organically by green grass hedges, shrub clumps, and stone planters.
     - **Data Modules (Dark Bits):** Formed by tree foliage, fallen petal pavers, and hedge voxels.
     - **Light Modules (Light Bits):** Formed by warm Kota sandstone and cobblestone paving slabs.
   - Effortlessly scannable with iOS / Android native cameras and barcode scanners.

---

## 2. System Architecture & Component Hierarchy

```mermaid
graph TD
    App[main.js - Bootstrap] --> Theme[SeasonManager.js - Seasons & Palettes]
    App --> Audio[SoundSynth.js - Web Audio Synthesizer]
    App --> Scene[SceneManager.js - WebGL & Render Loop]
    App --> UI[UIManager.js - DOM, URL State & Interaction]

    Scene --> Cam[CameraController.js - GSAP Camera Orbit & Glide]
    Scene --> Player[PlayerController.js - 3D Avatar Locomotion & Poses]
    Scene --> QR[QREngine.js - QR Matrix & Cell Classification]
    Scene --> Voxel[VoxelGrid.js - Sandstone Pavers & Corner Hedges]
    Scene --> Tree[TreeBuilder.js - Procedural 3D Tree & GPU Wind Sway]
    Scene --> Island[ParkIsland.js - Mountain, Waterfall, Pavilion & Torana]
    Scene --> Sky[CelestialSky.js - Dynamic Sun/Moon Arc & Stars]
    Scene --> Weather[WeatherParticles.js - Rain, Snow, Petals System]
```

---

## 3. QR Matrix Engine & Cell Classification (`src/qrEngine.js`)

* **Library:** `qrcode` npm package.
* **Error Correction Level:** **Level `H` (High ~30% recovery)** is strictly enforced to ensure scannability despite the organic central tree trunk and natural variations.
* **Semantic Cell Classification:**
  - `finder-outer`: 7x7 outer perimeter of Top-Left, Top-Right, Bottom-Left corner detection zones.
  - `finder-inner`: 3x3 inner core of the finder marks.
  - `finder-space`: 1-tile separator ring between inner core and outer boundary.
  - `data-dark`: Dark QR data module outside finder zones ($M(r, c) = 1$).
  - `data-light`: Light QR stone paver module ($M(r, c) = 0$).

---

## 4. 3D Architectural Systems & Environment

### 4.1 Ground Platform & Courtyard Paving (`src/scene/VoxelGrid.js`)
* **Geometry:** Low-poly beveled sandstone slabs rendered with `THREE.InstancedMesh`.
* **Natural Stone Tonal Palette:**
  - Replaced chalk-white tiles with Kota sandstone (`#d8c5aa`), Jaisalmer yellow-sandstone (`#d5be9b`), and amber cobblestone masonry.
  - Deterministic dithering hash across data modules:
    $$\Delta L = \left((r \times 11 + c \times 17) \pmod 5 - 2\right) \times 0.035$$

### 4.2 Procedural Tree Engine (`src/scene/TreeBuilder.js`)
* **Tree Species:** Sakura Cherry Blossom, Bonsai, Alpine Pine, Weeping Willow, and Autumn Maple.
* **Foliage System:** 3,500 instanced leaf quads organized in parabolic canopy domes.
* **GPU-Accelerated Wind Sway:** Group-level trigonometric deformation eliminating 3,500-instance CPU matrix multiplication loops (+20 FPS gain).
* **Mode Morphing:**
  - 3D Mode: Expansive radial boughs and lush canopy dome.
  - QR Mode: Trunk sinks smoothly underground ($y \to -3.5$, scale $\to 0.01$) preventing occlusion over QR data modules.

### 4.3 Island Environment & Cultural Landmarks (`src/scene/ParkIsland.js`)
* **Alpine Mountain Peak & Waterfall:**
  - 14.5-unit sculpted low-poly mountain summit with organic sloping ridges.
  - Winter snow cap covering the upper 45% of the summit in pure white (`#ffffff`).
  - Cascading animated waterfall connected seamlessly into the **Lotus Kund** lake basin with zero gaps.
* **Rajasthani Mandapa / Chhatri Pavilion:**
  - Sandstone plinth, octagonal fluted pillars, overhanging chhajja eaves, and fluted golden dome with kalash finials.
* **Royal Torana Gateway Entrance:**
  - Red and yellow sandstone archway decorated with marigold garlands and entrance pathway.
* **Courtyard Sandstone Benches:**
  - Carved sandstone benches positioned around the courtyard, lotus lake, and chhatri viewing points.

---

## 5. Interactive 3D Avatar Explorer Mode (`src/scene/PlayerController.js`)

* **Explorer Character Rig:**
  - Low-poly voxel adventurer with articulated limbs, saffron shirt, trousers, shoes, expressive eyes, brows, smile, and forehead tilak.
* **Locomotion & Physics:**
  - <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Walk ($5.5\text{ m/s}$) & <kbd>Shift</kbd> Sprint ($10.0\text{ m/s}$).
  - <kbd>Space</kbd> Jump with realistic gravity physics ($-22.0\text{ m/s}^2$).
  - Camera View Modes: 3rd-person chase and 1st-person eye-level toggled via <kbd>V</kbd>.
  - Pointer Lock Mouse Look with <kbd>L</kbd> toggle.
* **Interactive Postures & Poses:**
  - **Sit (<kbd>E</kbd>):** Automatically snaps and sits on the nearest sandstone bench when within $3.4\text{ units}$, or sits cross-legged on the ground.
  - **Lie Down (<kbd>X</kbd>):** Lies flat on back with face pointing UP toward the sky and blooming sakura canopy, with relaxed arms and gentle breathing animation.
* **Collision Detection System:**
  - Circular island boundary perimeter disc ($R = 26.2\text{ units}$).
  - Central tree trunk collider ($r = 1.6$).
  - Mountain mass collider ($r = 8.2$).
  - Chhatri pavilion collider ($r = 3.8$).
  - Torana pillars colliders ($r = 0.6$).
  - Lotus Kund pool boundary box.

---

## 6. Performance Optimization Suite (60+ FPS Locked)

1. **GPU Wind Sway:** Replaced per-instance CPU matrix loops with group-level GPU transformation matrices.
2. **Shadow Pass Optimization:** Disabled shadow casting on falling weather particles (`WeatherParticles.js`).
3. **Diurnal Point Light Visibility:** Diya lanterns and pavilion lights are hidden during daylight, removing unused attenuation passes from forward shaders.
4. **Resolution Calibration:** Pixel ratio locked to $\le 1.5$ and shadow maps calibrated to $1024 \times 1024$.
5. **Performance (Eco) Mode:** Header toggle button freezing particle emitters and tree sway for low-power devices.

---

## 7. URL State Management & Locked View-Only Presentation Mode

* **Dynamic State Parameters in URL (`UIManager.js`):**
  ```text
  https://gardenqr.com/?id=qr_9f2a1b&data=https%3A%2F%2Fgmail.com&season=spring&night=1&tree=sakura&th=0.785&ph=0.924&explore=1&mode=view
  ```
  - **`id`**: Unique QR Identifier.
  - **`data`**: Encoded URL/text payload.
  - **`season`**: Active season (`spring`, `summer`, `autumn`, `winter`).
  - **`night`**: Day / Night lighting flag.
  - **`tree`**, **`radius`**, **`leafCount`**, **`leafSize`**, **`branch`**, **`wind`**: Custom tree parameters.
  - **`th`**, **`ph`**: Camera azimuth and polar orbit orientation angles.
  - **`explore`**: Explorer mode allowance flag.
  - **`mode=view`**: Activates strict View-Only presentation mode.
* **Strictly Locked View-Only Mode:**
  - Hides all editor panels, inputs, sliders, drawers, and buttons.
  - **Top-Right Floating Controls:**
    - Dark icon-only **Explorer Mode Toggle** (`#view-explore-btn`).
    - Dark icon-only **QR <-> 3D Morph Toggle** (`#top-qr-toggle-btn`) with $12\text{px}$ gap.
  - No edit controls displayed—ideal for direct embeds and portfolio showcases.

---

## 8. Support & Creator Branding

* **Bottom-Left Hover Card:**
  - Compact glassmorphism pill in resting state.
  - Smoothly expands on hover to reveal:
    - **Brand:** Made by **Celi**
    - **Owner:** Himadri Shekhar Goswami
    - **Email:** `hsg090907.jsr@gmail.com` (Interactive `mailto:` link)

---

## 9. Production Build & Deployment

* **Build Tool:** Vite (`npm run build` $\to$ `./dist`)
* **Static Hosting:** Configured for Render via `render.yaml`.
* **SEO Suite:** Primary meta tags, Open Graph (16:9 / $1200\times 630$), Twitter Cards (`summary_large_image`), and Schema.org JSON-LD structured data.
