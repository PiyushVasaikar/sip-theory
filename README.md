# SIP THEORY — Cold-Crafted Beverage Atelier

![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?style=flat-square&logo=tailwindcss)
![GSAP](https://img.shields.io/badge/GSAP-3.12-88CE02?style=flat-square&logo=greensock)
![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=flat-square&logo=vite)
![Streamlit](https://img.shields.io/badge/Streamlit-1.38+-FF4B4B?style=flat-square&logo=streamlit)

> **Every sip, a different world.**
> An interactive 6-universe beverage campaign showcase built with React, TypeScript, Tailwind CSS, GSAP (`Draggable` & `ScrollTrigger`), Lenis smooth scrolling, and a self-contained Streamlit static-serving host.

---

## Preview Gallery

### Hero Universe — Streamlit Live View
![SIP THEORY Streamlit Hero](screenshots/streamlit-hero.png)

| World Switch & Ingredient Parallax | Pinned Horizontal Menu Collection |
| :---: | :---: |
| ![Caramel Cloud Showcase](screenshots/world-showcase.png) | ![The Menu Section](screenshots/sections.png) |

---

## Six Flavour Worlds

| # | Drink | Category | Tagline |
| :--- | :--- | :--- | :--- |
| `01` | **Matcha Ritual** | `ICED MATCHA LATTE` | *Find your green moment.* |
| `02` | **Caramel Cloud** | `SALTED CARAMEL LATTE` | *Golden espresso indulgence.* |
| `03` | **Strawberry Crush** | `STRAWBERRY CREAM COOLER` | *Freshly picked bliss.* |
| `04` | **Tropical Escape** | `MANGO PASSION FRUIT REFRESHER` | *A little taste of paradise.* |
| `05` | **Berry Dream** | `BLUEBERRY LAVENDER CREAM COOLER` | *Sip something dreamy.* |
| `06` | **Midnight Mocha** | `DARK COCOA ESPRESSO MOCHA` | *Indulge in the dark.* |

---

## Highlights & Motion Choreography

- **Full-Screen Interactive Hero (`HeroCarousel.tsx`)**: Centered cold-crafted drink showcase over oversized editorial typography with multi-depth floating ingredients, pointer parallax, keyboard navigation, thumbnail dots, drag/swipe gestures (`GSAP Draggable`), and an optional Auto-Reel mode.
- **Live Drink Customizer & Demo Bag (`HeroCarousel.tsx`, `BagDrawer.tsx`)**: Customize drink size, milk choice, ice, sweetness, and extras with real-time pricing and an interactive slide-over demo shopping bag.
- **Pinned Horizontal Menu (`MenuSection.tsx`)**: Desktop scroll-scrubbed horizontal card track powered by `GSAP ScrollTrigger` with one-click customization back into the hero stage.
- **Editorial Story & Kinetic Marquee (`StoryMarqueeFooter.tsx`)**: Scroll-velocity marquee and word-by-word scrubbed quote reveal synchronized with `Lenis`.
- **Zero-Node Streamlit Deployment (`streamlit_app.py`)**: Serves the prebuilt Vite bundle (`static/`) via Streamlit's `enableStaticServing = true`, so it runs identically on `localhost` and Streamlit Community Cloud.

---

## Repository Structure

```text
sip-theory/
├── .streamlit/
│   └── config.toml               # Enables Streamlit static serving & headless mode
├── public/images/                # Source beverage cups, ingredients & swirl assets
├── screenshots/                  # Verified Streamlit preview screenshots
├── src/
│   ├── components/
│   │   ├── BagDrawer.tsx         # Interactive demo cart & checkout drawer
│   │   ├── HeroCarousel.tsx      # 6-world GSAP hero stage + customizer panel
│   │   ├── MenuSection.tsx       # Pinned horizontal menu showcase
│   │   ├── Navbar.tsx            # Theme-adaptive fixed navigation header
│   │   └── StoryMarqueeFooter.tsx# Scrubbed story quote & marquee footer
│   ├── data/drinks.ts            # Central drink metadata, themes & particle specs
│   ├── App.tsx                   # Lenis + ScrollTrigger orchestration & cart state
│   ├── index.css                 # Tailwind CSS & custom editorial styles
│   └── main.tsx                  # React root entry point
├── static/                       # Prebuilt Vite production bundle served by Streamlit
├── index.html
├── package.json
├── requirements.txt              # Python dependency (streamlit>=1.38.0)
├── streamlit_app.py              # Full-bleed Streamlit iframe host (/app/static/index.html)
└── vite.config.ts                # Configured with base: './' & static/ watcher ignore
```

---

## Quick Start

### 1. Run Locally on Streamlit
```bash
pip install -r requirements.txt
streamlit run streamlit_app.py
```
Then open `http://localhost:8501` in your browser.

### 2. Frontend Development & Rebuilding Assets (Optional)
If you edit files under `src/`, rebuild `static/` before committing:
```bash
npm install
npm run dev                        # Local Vite dev server
npm run build -- --outDir static   # Rebuild static/ bundle for Streamlit
```

---

## Private GitHub & Streamlit Community Cloud Deployment

1. Push to your **Private** GitHub repository (`PiyushVasaikar/sip-theory`):
   ```bash
   git push -u origin main
   ```
2. Sign in to [Streamlit Community Cloud](https://share.streamlit.io/) with GitHub (`PiyushVasaikar`).
3. Click **Create app** and configure:
   - **Repository**: `PiyushVasaikar/sip-theory`
   - **Branch**: `main`
   - **Main file path**: `streamlit_app.py`
4. Keep app visibility set to **Private / Restricted** in **Settings -> Sharing** while testing.
