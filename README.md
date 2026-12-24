# ADITYA — BEYOND THE ORBIT

Personal 3D space portfolio built with Next.js, TypeScript, Tailwind CSS, Three.js, and React Three Fiber.

## Local Development

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local development server |
| `npm run build` | Build production bundle |
| `npm run start` | Run production server locally |
| `npm run typecheck` | Run TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run Next.js lint |
| `npm run deploy` | Deploy a preview build to Vercel (`npx vercel`) |
| `npm run deploy:prod` | Deploy production build to Vercel (`npx vercel --prod`) |

## Vercel Deployment

- **Repository:** `https://github.com/innocentgaming/beyond-the-orbit`
- **Branch:** `main`
- **Framework Preset:** `Next.js`
- **Root Directory:** `./`
- **Install Command:** `npm install`
- **Build Command:** `npm run build`
- **Output Directory:** `.next`
- **Environment Variables:** None required (all 3D models and Draco/Basis decoders are served locally from `public/`).

### Option 1: Vercel Dashboard (Auto-deploy on push)
1. Go to https://vercel.com/new and sign in with GitHub.
2. Import **`innocentgaming/beyond-the-orbit`**.
3. Keep the defaults (also defined in `vercel.json`) and click **Deploy**.

### Option 2: Vercel CLI
```powershell
npx vercel login
npm run deploy        # Preview deployment
npm run deploy:prod   # Production deployment
```

`vercel.json` sets immutable cache headers and proper `model/gltf-binary` / `application/wasm` MIME types for the 3D models and decoders.

## Asset Credits
- `nasa-emu.glb` — NASA `NASA-3D-Resources` (public domain)
- `earth-night-2k.webp` / `earth-night-1k.webp` — NASA Earth Observatory / Black Marble imagery (via Three.js `examples/textures/planets/earth_lights_2048.png`)
- `public/draco/gltf/` — Google Draco decoder (Apache-2.0)
- `public/basis/` — Basis Universal transcoder (Apache-2.0)

