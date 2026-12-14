# 3D Interactive Jersey Shop Addon

A drop-in **Three.js 3D stadium locker room & garment visualizer addon** built for online jersey & sportswear stores. Drop the self-contained `index.html` into any storefront (Shopify, WooCommerce, Next.js, Webflow, or plain HTML) to give shoppers an interactive 3D hanging rack, flowing cloth motion, 360° spotlight inspection, live custom back printing, and a real-time Admin Studio—without slowing down your main storefront pages.

![3D Interactive Locker Rack View](./screenshots/01-locker-rack-view.png)

---

## Visual Tour

### 1. Stadium Locker Rack & Hover "Riffling" Rail
A recessed 3D wooden stadium locker bay with warm top LED lighting, brushed-brass hanging rail, lower bench props (3D cleats, folded towels, match balls), and packed angled hangers that smoothly part as customers move across the rack.

![Locker Rack View](./screenshots/01-locker-rack-view.png)

### 2. Spotlight Solo Inspection & Two-State Customer Card
Clicking any kit pulls it forward under a dedicated foreground spotlight while automatically dimming the background locker bays. The right-side panel starts in **Inspect** mode (player/squad details, kit specs, edition swatches, camera presets, and 180° flip) without obscuring the 3D jersey.

![Solo Spotlight Inspect View](./screenshots/02-solo-spotlight-inspect.png)

### 3. Live 3D Back Customization ("Make It Yours")
Switching to **Make It Yours** automatically rotates the jersey 180° to showcase the back and renders custom player names and squad numbers directly onto the 3D shirt texture in real time, alongside pitch size selection and add-to-bag controls.

![Make It Yours Live Print View](./screenshots/03-make-it-yours-live-print.png)

### 4. Round Cylindrical 3D Profile & Flowing Breeze Physics
Each garment wraps smoothly around a $180^\circ$ cylindrical torso shell with welded side seams (zero side gap), tubular sleeves, baked normal/ambient-occlusion creases, and default flowing breeze animation.

![Side Profile 3D Roundness View](./screenshots/04-side-profile-3d-roundness.png)

### 5. Real-Time Admin Studio (Live Pan, Zoom & Kit Upload)
Store admins can open the docked **Admin Studio** on the right to add new jerseys, edit Home/Away/Third editions, upload front/back kit photos, and fine-tune Pan X, Pan Y, Zoom/Scale, and 3D Wrap Width in real time while the active 3D jersey stays framed on the left.

![Admin Studio Live Fit View](./screenshots/05-admin-studio-live-fit.png)

---

## Key Features

- **Built-In 3D Wooden Locker Bay**: Recessed slat walls, warm LED strip soffit, bench shelf with 3D boots/towels/balls, and automatic background dimming during solo inspection.
- **Closet-Style Packed Rail & Smooth Riffling**: Neighbors spread cleanly on hover/touch and pull forward smoothly with spring swing physics.
- **Cylindrical 3D Cloth Geometry + Flowing Wind**: Seamless side-welded shells with baked drape creases, micro-knit surface normals, and flowing breeze displacement.
- **Two-State Right-Side Customer Card**: Clean `Inspect` → `Make It Yours` flow with Home/Away/Third variants, live custom back printing (`name` + `number`), size pills (`S`–`2XL`), and slide-over shopping bag drawer.
- **Zero Main-Site Bloat**: Compiled into a standalone `index.html` with shared cached template geometry and bundled base64 kit/crest assets—load it on demand via a dedicated route or lazy modal so your main landing page stays fast.
- **Built-In Admin Studio**: Upload custom kit photography, align wraps in real time without covering the model, adjust prices/trim colors, and persist changes locally in browser storage.

---

## Drop-In Integration for Shopping Sites

Because the entire 3D engine lives inside a self-contained HTML bundle (`index.html`), you can embed it into any store without adding Three.js to your main app bundle.

### Option A: Lazy-Loaded Overlay / `<iframe>` (Shopify, WooCommerce, Webflow, Static HTML)

Load the 3D shop only when a shopper clicks **"Open 3D Locker"**, keeping initial store page weight at zero:

```html
<button id="open-3d-shop-btn">Enter 3D Locker Room</button>

<div id="jersey-3d-modal" style="display:none; position:fixed; inset:0; z-index:9999; background:#070304;">
  <button id="close-3d-shop-btn" style="position:fixed; top:12px; left:12px; z-index:10000;">Close</button>
  <iframe
    id="jersey-3d-frame"
    data-src="https://your-cdn-or-github-pages-url/index.html"
    style="width:100%; height:100%; border:0;"
    allow="fullscreen"
    loading="lazy"
  ></iframe>
</div>

<script>
  const modal = document.getElementById('jersey-3d-modal');
  const frame = document.getElementById('jersey-3d-frame');

  document.getElementById('open-3d-shop-btn').addEventListener('click', () => {
    if (!frame.src) frame.src = frame.dataset.src;
    modal.style.display = 'block';
  });

  document.getElementById('close-3d-shop-btn').addEventListener('click', () => {
    modal.style.display = 'none';
  });
</script>
```

### Option B: Dedicated Static Route in Next.js / React / Vercel / Cloudflare Pages

1. Copy the built `index.html` to your app's static folder (for example `public/3d-shop/index.html`).
2. Link visitors directly to `/3d-shop/` or embed `<iframe src="/3d-shop/index.html" />` inside a client-only modal route.
3. To wire the **"Add to Bag"** / **"Proceed to Checkout"** buttons in [`src/vault_part1.html`](./src/vault_part1.html) and [`src/vault_part2.js`](./src/vault_part2.js) to your store's live cart API, replace the toast / local array handler in `addActiveToBag()` or dispatch `window.parent.postMessage({ type: 'LIZBA_ADD_TO_CART', item }, '*')` to the host page.

---

## Ideal Jersey Photo Specs (Admin Studio)

When uploading custom front or back kit photos inside **Admin Studio**:
- **Recommended Resolution**: `1024 × 1280 px` (4:5 vertical aspect ratio).
- **Formatting**: Front-facing flat-lay or ghost-mannequin kit photo on a transparent or clean solid studio background.
- **Weight**: Compressed PNG or WebP (ideally under `200 KB` per side) for instant texture wrapping.

---

## Local Development & Rebuilding

Requirements: **Node.js 18+** (zero external npm packages required to build; Tailwind CSS & Three.js r128 load via CDN in `index.html`).

```bash
# 1. Edit modular UI or 3D engine sources
#    - UI markup & styles: src/vault_part1.html
#    - Three.js engine & kit data: src/vault_part2.js
#    - Bundled crests & kits: src/assets/*.json

# 2. Rebuild the standalone index.html bundle
node scripts/build.mjs

# 3. Preview locally
npx serve .
```

You can also open `index.html` directly in any WebGL-enabled browser.

---

## Project Structure

```text
3d-jersey-shop-addon/
├── index.html                  # Self-contained drop-in 3D shop bundle
├── scripts/
│   └── build.mjs               # Portable builder combining src/ + assets -> index.html
├── src/
│   ├── vault_part1.html        # HTML layout, HUD, Two-State Customer Card & Admin drawer
│   ├── vault_part2.js          # Three.js locker room, cylindrical cloth mesh, physics & UI logic
│   └── assets/
│       ├── kits_base64.json    # Bundled high-res front/back jersey textures
│       └── logos_base64.json   # Bundled club crests & sponsor assets
├── screenshots/
│   ├── 01-locker-rack-view.png
│   ├── 02-solo-spotlight-inspect.png
│   ├── 03-make-it-yours-live-print.png
│   ├── 04-side-profile-3d-roundness.png
│   └── 05-admin-studio-live-fit.png
├── LICENSE
└── README.md
```

---

## License

Released under the [MIT License](./LICENSE).
