# 🛹 Skate Builder — 3D Product Configurator

An ultra-modern, interactive 3D skateboard configurator built with **React**, **Three.js**, and **React Three Fiber**. Inspired by [skatebuilder.com](https://www.skatebuilder.com/app/builder), redesigned with a premium dark glassmorphism interface.

---

## ✨ Features

### 🎨 Color Customization
- 12 vibrant color presets (Crimson, Blaze, Solar, Mint, Azure, Violet…)
- Live hex input with real-time 3D model update
- Color name label and live config badge

### ↔️ Size Control
- Quick-snap scale buttons: `0.5×` `0.8×` `1×` `1.2×`
- Fine-tune range slider in the Resize tool panel (0.4× – 1.5×)

### 🪵 Surface Finish (Texture Tool)
| Finish | Roughness | Metalness |
|--------|-----------|-----------|
| Matte  | 0.92      | 0.00      |
| Gloss  | 0.08      | 0.12      |
| Metal  | 0.28      | 0.85      |
| Chrome | 0.00      | 1.00      |

### 🕹️ Toolbar Tools
| Tool | Action |
|------|--------|
| **Move** | Controls auto-rotate speed (Still → Fast) |
| **Resize** | Smooth slider + snap presets |
| **Paint** | Horizontal quick-pick color strip |
| **Texture** | Surface finish picker |

### ⏪ History
- Full undo / redo stack for color and scale changes

### 💾 Actions
- Save & Share buttons (right panel)

---

## 🖥️ UI Design

- **Background:** Dark navy `#070C17`
- **Panels:** Glassmorphism with `backdrop-filter: blur(26px)`
- **Accents:** Yellow `#F5C518` → Orange `#FF7722` gradient
- **Typography:** [Inter](https://fonts.google.com/specimen/Inter) — clean, minimal
- **Effects:** Ambient glow orbs, shimmer BUY button, animated swatch rings, sliding toolbar indicator, neon hairline on panels

---

## 🛠️ Tech Stack

| Package | Purpose |
|---------|---------|
| [React 19](https://react.dev) | UI framework |
| [Vite 8](https://vite.dev) | Build tool & dev server |
| [Three.js](https://threejs.org) | 3D rendering |
| [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber) | React renderer for Three.js |
| [@react-three/drei](https://github.com/pmndrs/drei) | Helpers: OrbitControls, Environment, ContactShadows |
| [@react-three/postprocessing](https://github.com/pmndrs/react-postprocessing) | Bloom post-processing |

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📁 Project Structure

```
src/
├── App.jsx          # Main layout, UI panels, tool logic, history
├── index.css        # Design system, glassmorphism, animations
└── models/
    └── model.jsx    # GLTF skateboard model with color/finish overrides

public/
└── skate-create-1.glb   # 3D skateboard model
```

---

## 🎮 Controls

| Action | How |
|--------|-----|
| Rotate model | Click & drag on canvas |
| Change color | Click a swatch or type a hex code |
| Change size | Click a scale button or use the Resize slider |
| Change finish | Click Texture tool → pick Matte / Gloss / Metal / Chrome |
| Adjust rotation speed | Click Move tool → drag the speed slider |
| Undo / Redo | Right-side action buttons |

---

## 📄 License

MIT
