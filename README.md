<div align="center">

  <img src="docs/logo.png" width="110" height="110" alt="GardenQR Logo" style="filter: drop-shadow(0px 8px 16px rgba(0,0,0,0.18));" />

  # 🌸 GardenQR
  ### **Generative 3D Voxel QR Code Art & Interactive Nature Diorama Engine**

  [![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)
  [![Three.js](https://img.shields.io/badge/Three.js-r173+-black.svg?style=for-the-badge&logo=three.js)](https://threejs.org/)
  [![Vite](https://img.shields.io/badge/Vite-6.1+-646CFF.svg?style=for-the-badge&logo=vite)](https://vitejs.dev/)
  [![WebGL](https://img.shields.io/badge/WebGL-2.0-990000.svg?style=for-the-badge&logo=webgl)](https://www.khronos.org/webgl/)
  [![Author](https://img.shields.io/badge/Creator-Celi-ea580c.svg?style=for-the-badge)](https://github.com/Celicular)

  <br />

  <p align="center">
    <strong>Turn any URL into a living, scannable 3D voxel nature diorama.</strong><br />
    Walk, sprint, sit beneath blooming sakura trees, and explore seasonal weather in real-time WebGL.
  </p>

  <p align="center">
    <a href="https://gardenqr.celi.me"><strong>🌐 Launch Live Application »</strong></a>
  </p>

  <br />

  <img src="docs/og-image.jpg" alt="GardenQR Cinematic Banner" width="100%" style="border-radius: 14px; box-shadow: 0 12px 36px rgba(0,0,0,0.25);" />

</div>

<br />

---

## 🌟 Overview: The Dual-State Paradigm

**GardenQR** bridges the gap between **functional utility** (scannable QR codes) and **high-end 3D game art** (isometric voxel nature dioramas).

<div align="center">
  <img src="docs/qr_morph_showcase.jpg" alt="Dual-State QR Morphing Showcase" width="100%" style="border-radius: 12px; margin: 18px 0;" />
</div>

* **State A — 3D Nature Island Diorama (Isometric View):**  
  A lush floating garden featuring a blooming cherry blossom tree, an alpine mountain with a cascading waterfall pouring into a lotus pond, a royal Rajasthani *chhatri* pavilion, and a traditional *torana* entrance gateway.
* **State B — Scannable Pixel-Art QR Code (Top-Down Orthographic View):**  
  With a tap, the camera glides upward and the 3D meshes seamlessly resolve into a **100% camera-scannable QR code** using High-Level error correction (`Level H`). Finder patterns are formed by garden hedges and planters, while data modules are formed by canopy foliage and sandstone paving tiles.

---

## ✨ Key Features

### 🚶 1. Interactive 3D Avatar Explorer Mode
Step onto the island as an explorer with fully articulated limbs, expressive features, and third-person/first-person locomotion.

<div align="center">
  <img src="docs/explorer_showcase.jpg" alt="3D Avatar Explorer Mode" width="100%" style="border-radius: 12px; margin: 18px 0;" />
</div>

* **Locomotion:** Smooth WASD walk & sprint with directional character rotation and gravity-based jumping.
* **Carved Sandstone Benches:** Walk up to any carved bench in the park and press <kbd>E</kbd> to sit down and enjoy the scenery.
* **Face-Up Sky Rest:** Press <kbd>X</kbd> to lie flat on the grass facing up at the sky, watching petals and stars drift overhead.
* **Pointer Lock Mouse Look:** Press <kbd>L</kbd> for immersive free-look camera control.

---

### 🍂 2. Indian Heritage Seasons & Weather ("Shahi Ritus")
Experience 4 dynamic seasons with real-time day/night cycles, lighting transitions, and physical weather particles:

<div align="center">
  <img src="docs/seasons_showcase.jpg" alt="Seasonal Themes Grid" width="100%" style="border-radius: 12px; margin: 18px 0;" />
</div>

| Season | Theme & Atmosphere | Weather Particles | Paving & Foliage |
| :--- | :--- | :--- | :--- |
| **🌸 Spring** | Vasant Ritu • Holi Gulal warm sunlight | Swirling Sakura Petals | Pink Cherry Blossoms & Kota Sandstone |
| **☀️ Summer** | Grishma Ritu • Golden radiant sunlight | Sun Dust Sparkles | Lush Emerald Neem & Jaisalmer Yellow Stone |
| **🍁 Autumn** | Sharad Ritu • Diwali amber twilight | Falling Maple Leaves | Deep Saffron Orange & Rustic Terracotta |
| **❄️ Winter** | Shishir Ritu • Himalayan morning frost | Gentle Snowfall | Frost Pine & Frosted Grey Slate |

---

### 🌲 3. Procedural 3D Tree Studio
Customize every aspect of the centerpiece tree in real time via the **Tree Studio** drawer:
* **Species:** Sakura Cherry Blossom, Bonsai, Alpine Pine, Weeping Willow, and Autumn Maple.
* **Canopy Radius & Leaf Density:** Up to **4,500 instanced foliage quads** with multi-tone shading.
* **Branch Complexity & Wind Sway:** Configurable wind physics and bough curvature.

---

### 🔗 4. Full URL State Serialization & Locked View-Only Mode
Every visual aspect of your customized garden is preserved directly in the URL:
* **Parameters Encoded:** `id`, `data`, `season`, `night`, `palette`, `tree`, `radius`, `leafCount`, `leafSize`, `branch`, `wind`, `th` (camera azimuth), `ph` (camera polar angle), `explore`, and `mode`.
* **Locked View-Only Mode (`mode=view`):**
  - Completely hides authoring panels, inputs, and drawers.
  - Leaves only clean, obsidian glassmorphism top-right buttons for presentation and embeds.
  - Ideal for embedding into personal websites, digital art showcases, and physical prints.

---

### ⚡ 5. 60+ FPS Performance Architecture
* **GPU Wind Sway:** Group-level trigonometric deformation eliminating 4,500-instance CPU matrix loops (+20 FPS gain).
* **Diurnal Light Culling:** Hides diya lamps and point lights during daylight passes.
* **Eco / Performance Mode:** Header toggle button to pause particle physics and heavy shaders on battery-powered mobile devices.

---

## 🎮 Explorer Mode Controls

| Key | Action | Description |
| :---: | :--- | :--- |
| <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | **Move** | Walk in 8 directions relative to camera view |
| <kbd>Shift</kbd> | **Sprint** | Run at high speed across the courtyard |
| <kbd>Space</kbd> | **Jump** | Jump with realistic vertical gravity physics |
| <kbd>E</kbd> | **Sit / Stand** | Sit on nearest carved sandstone bench or courtyard lawn |
| <kbd>X</kbd> | **Lie Down** | Lie flat on back with face looking up at the sky |
| <kbd>V</kbd> | **Camera View** | Toggle between 3rd-Person Chase & 1st-Person Eye Level |
| <kbd>L</kbd> | **Mouse Lock** | Toggle Pointer Lock for mouse camera look |
| <kbd>ESC</kbd> | **Exit** | Exit Explorer mode and return to Orbit camera |

---

## 🛠️ Technology Stack

* **Core Engine:** [Three.js](https://threejs.org/) (r173+) WebGL 3D Renderer
* **Bundler & Dev Server:** [Vite](https://vitejs.dev/) 6.1+
* **Animations & Tweens:** [GSAP](https://greensock.com/gsap/) (GreenSock Animation Platform)
* **QR Code Matrix:** [`qrcode`](https://www.npmjs.com/package/qrcode) (Level `H` High Error Correction)
* **Audio Synthesis:** Web Audio API (Procedural pentatonic chimes, water ripples, tree rustling)
* **Icons:** [Lucide Icons](https://lucide.dev/)
* **Typography:** Inter & Outfit (Google Web Fonts)

---

## 🚀 Quickstart & Local Setup

### Prerequisites
* [Node.js](https://nodejs.org/) (v18.0.0 or higher)
* `npm` or `yarn`

### 1. Clone the repository
```bash
git clone https://github.com/Celicular/GardenQR.git
cd GardenQR
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the local development server
```bash
npm run dev
```
Open `http://localhost:5173/` in your browser.

### 4. Build for production
```bash
npm run build
```
Production assets will be output to the `./dist` directory.

---

## 🌐 Deployment (Render)

This repository includes a [`render.yaml`](render.yaml) blueprint for instant static site hosting:

1. Push your repository to GitHub.
2. Link your repository in [Render Dashboard](https://dashboard.render.com/).
3. Render will automatically detect `render.yaml`, execute `npm install && npm run build`, and serve `./dist` with SPA rewrites and asset cache headers.

---

## 👤 Author & Support

<div align="center">

  **Created with ❤️ by Celi**  
  **Owner:** Himadri Shekhar Goswami  
  📧 **Email:** [hsg090907.jsr@gmail.com](mailto:hsg090907.jsr@gmail.com)  
  🐙 **GitHub:** [@Celicular](https://github.com/Celicular)  
  🌐 **Live Demo:** [https://gardenqr.celi.me](https://gardenqr.celi.me)

</div>

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
