# Asset & Audio Credits

All bundled assets in `D:\resumeeee\my-portfolio` are public domain, permissively licensed, or original files provided for this project.

## 3D Models
- **`public/assets/models/nasa-emu.glb`** — NASA Extravehicular Mobility Unit (`nasa/NASA-3D-Resources`). Public domain.
- **`public/assets/models/earth-clouds-2k.glb` & `earth-clouds-1k.glb`** — Compressed WebP variants derived from the project's local `earth-clouds.glb` asset.
- **`public/assets/models/moon.glb`, `moon-small.glb`, `iss.glb`, `earth.glb`** — Project local model assets in `public/assets/models/`.

## Textures
- **`public/assets/textures/earth-night-2k.webp` & `earth-night-1k.webp`** — NASA Earth Observatory / Black Marble nighttime imagery (sourced via Three.js `examples/textures/planets/earth_lights_2048.png`, MIT / public domain data).
- **`public/assets/textures/eva-fabric-normal.png`** — Original seamless woven normal map generated locally for this project (CC0).
- **`public/assets/textures/galaxy/nebula-background.png`, `public/images/galaxy-bg.jpg`** — Project local backdrop imagery.

## Audio

### Selected Pixabay Tracks (`public/audio/` — pending manual download)
| File | Creator | Source | License |
| --- | --- | --- | --- |
| `space-ambient.mp3` | Universfield | https://pixabay.com/music/ambient-deep-space-ambient-153309/ | Pixabay Content License |
| `ui-click.mp3` | Pixabay contributor | https://pixabay.com/sound-effects/film-special-effects-ui-click-futuristic-524742/ | Pixabay Content License |
| `space-whoosh.mp3` | Pixabay contributor | https://pixabay.com/sound-effects/film-special-effects-modern-interface-swoosh-whoosh-small-01-230466/ | Pixabay Content License |
| `radio-static.mp3` | Pixabay contributor | https://pixabay.com/sound-effects/film-special-effects-radio-static-323621/ | Pixabay Content License |
| `hud-beep.mp3` | Pixabay contributor | https://pixabay.com/sound-effects/film-special-effects-ui-futuristic-hud-beep-525658/ | Pixabay Content License |

### Active Fallback Loop & Web Audio Chimes
- **`public/assets/audio/ambient-space.wav`** — Original 18-second seamless ambient space loop synthesized locally for this project (CC0, no external samples).
- **UI interaction chimes (`lib/sound.ts`)** — Synthesized in real time via the browser Web Audio API when MP3 SFX files are not yet present.

## Decoders
- **`public/draco/gltf/`** — Google Draco glTF mesh decoder (Apache-2.0).
- **`public/basis/`** — Binomial Basis Universal KTX2 transcoder (Apache-2.0).
