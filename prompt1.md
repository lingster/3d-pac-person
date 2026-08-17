# Three.js 3D Pac-Man Game

**Session ID:** ses_ff1f96a30ffeSvyyndkpB0QR8I
**Created:** 8/17/2026, 4:41:47 AM
**Updated:** 8/17/2026, 4:56:03 AM

---

## User

using three.js please help me to create a 3d pacman game where you need to fly to eat yellow pills whilst avoiding being eaten by multi colour ghosts. Add powerups that gives you limited super powers to each the ghosts(they will turn into a blue flashing colour and try to fly away from you) 

---

## Assistant (Build · qwen3.8-27b · 18.4s)

_Thinking:_

User wants a 3D Pac-Man game using three.js. Requirements:
- Fly (3D movement, not 2D)
- Eat yellow pills
- Avoid multi-colored ghosts
- Power-up that gives a limited-time super power: ghosts turn blue, flash, and flee from you

First let me check the current state of the working directory.

Let me look at the workspace.

**Tool: bash**

**Input:**
```json
{
  "command": "ls -la /home/ling/workarea/lingster/3d-pac-person",
  "description": "List files in working directory"
}
```

**Output:**
```
total 16
drwxrwxr-x  3 ling ling 4096 Aug 17 04:39 .
drwxrwxr-x 22 ling ling 4096 Aug 17 04:39 ..
drwxrwxr-x  8 ling ling 4096 Aug 17 04:39 .git
-rw-rw-r--  1 ling ling   16 Aug 17 04:38 README.md

```

---

## Assistant (Build · qwen3.8-27b · 2.3s)

_Thinking:_

A pretty much empty git repository with a README.md. Let me check the contents of the README, and also verify which package manager/tooling conventions are being used.

**Tool: read**

**Input:**
```json
{
  "filePath": "/home/ling/workarea/lingster/3d-pac-person/README.md"
}
```

**Output:**
```
<path>/home/ling/workarea/lingster/3d-pac-person/README.md</path>
<type>file</type>
<content>
1: # 3d-pac-person

(End of file - total 1 lines)
</content>
```

---

## Assistant (Build · qwen3.8-27b · 834.9s)

_Thinking:_

An empty repo with just a one-line README. I'm going to build a 3D Pac-Man game using three.js. Let me plan the architecture:

**Game concept: "3D Pac-Man flight"**
- 3D arena (a cube or open space bounded by walls/visible boundaries)
- Player is a yellow Pac-Man-style entity that flies (WASD + mouse for view / or arrow keys to move in 3D)
- Yellow pills (small spheres) scattered in 3D space; eat them by flying into them
- Multi-colored ghosts (red, pink, cyan, orange) that fly toward the player
- Power-ups (special pills, e.g. glowing purple/green stars) that, when eaten, give the player a limited-time "super power": ghosts turn blue, flash, and flee from the player for a few seconds

**Design decisions:**
1. Tech: three.js. Use vanilla JS with ES modules and importmap loading three.js from a CDN? Or use npm? CLAUDE.md says to use uv for Python, but doesn't mention JS. This is a new repo. For a browser game the simplest and most robust approach is: a plain `index.html` + `main.js` using an import map pointing to a three.js version on a CDN (unpkg/jsdelivr). This means no build step, works by opening the file or serving with `python -m http.server`. But if offline, CDN might not work… the user has a remote GPU box and does dev work; probably has internet.

Alternative: npm + vite. Heavier but more "correct" engineering. Given "please help me create" — a simple setup the user can run immediately is better. But npm install three is also fine. Hmm.

Since it's a new repo, a minimal package.json with vite + three? That would add node_modules etc. Simplest: no build. Use importmap with CDN. But offline dev could break. Let me ask? No — the user asked me to create; I should be decisive. Actually, I can check if node/npm is available and if there's internet. Let me check node availability.

Actually, let me think about what would be most useful. The repo is called "3d-pac-person" — a personal project. A single-file or 3-file setup (index.html, src/main.js, and maybe src/styles.css) using a CDN importmap is the classic quick win for a three.js demo. I'll go with that, with a pinned three.js version on unpkg. I can mention how to serve with a simple static server.

Actually, better: use `npm create vite`? That requires network for npm install. Let me check the environment: node, npm, internet.

Let me plan the game architecture properly:

**Modules (vanilla ES modules, no framework):**
- `index.html` — canvas container, HUD overlay (score, lives, status), importmap for three.
- `src/main.js` — entry: sets up renderer, scene, camera, game loop, input.
- `src/game.js` — Game class: game state (playing, gameover, paused), score, lives.
- `src/player.js` — PacPlayer: mesh (a sphere with a mouth? classic Pac-Man is a circle with a wedge; in 3D, a yellow sphere with… I could do a 3D version of a Pac-Man shape: a sphere with a wedge cut out using LatheGeometry or a "pie slice" cut. Or, more simply: a yellow sphere with a cone "mouth" — hmm.

For 3D Pac-Man, a good approach: sphere with a "mouth" that opens and closes — could model by combining a sphere with a box-cut… complex. Alternative: a simple, readable approach: a yellow sphere with a "snout" — or use a TorusGeometry? Hmm.

Actually, a clean 3D Pac-Man: use a SphereGeometry and subtract… you can't easily subtract geometry without CSG. Options:
1. SphereGeometry with `thetaStart`/`phiStart` params? SphereGeometry is a full sphere; phiStart/phiLength cuts a vertical wedge — like an open melon, looks like a Pac-Man mouth rotated 90°. Actually! SphereGeometry(radius, w, h, phiStart, phiLength) — if I set phiLength < 2π, I get the sphere with a wedge missing: exactly a 3D Pac-Man shape! The wedge is along the Y axis (vertical). If I rotate the mesh so the wedge faces "down-forward"… Pac-Man's mouth faces his movement direction. With a vertical wedge, if I rotate the mesh so the cut opening faces the direction of travel, it looks like a 3D Pac eating.

Hmm, the wedge is a vertical slice (like an orange slice). Classic Pac-Man mouth is horizontal. In 3D, either orientation can look fine; I'll point the wedge opening roughly forward (the movement direction), maybe slightly down so it looks "eating." I can dynamically rotate the player to face the velocity direction and animate the mouth by… I can't easily animate the wedge's opening angle without rebuilding geometry, but I could scale the mesh non-uniformly: scaling along one axis to make the wedge narrow/wide = mouth opening effect! If the wedge is symmetric about some axis, scaling perpendicular to the wedge plane widens/closes the mouth. Let me think: the SphereGeometry phiStart..phiLength cut is around the Y axis. The remaining part spans some azimuthal range. Scaling along X (perpendicular to the wedge plane if the wedge is symmetric about the Z axis)… the wedge opening is in the plane containing the Y axis and the bisector direction. Hmm, if I set phiStart and phiLength symmetric about -Z (i.e. the wedge points -Z), then the mouth opening plane is the YZ plane, and I scale along X to open/close the mouth: scaleX = 1 → max opening? Actually, scaling X changes the width across the mouth… no wait.

Let me not overthink: classic trick — a Pac-Man with a cone mouth: a yellow sphere + a dark cone (mouth) flattened with scale. Honestly, for game readability, a yellow sphere with an animated "bite" is more complex. Let me do the wedge-sphere (phiLength) approach and rotate the whole mesh so the wedge bisector faces the movement direction (lerp the rotation). Mouth animation: oscillate scaleX? Let me define: create the sphere centered, with the wedge opening symmetric about the -Z direction (bisector at -Z, in any horizontal plane? no — the phi angle is measured in the XZ plane around the Y axis… wait.

three.js SphereGeometry: phiStart is the horizontal start angle (around the Y axis), phiLength is the horizontal sweep. So the cut removes a vertical wedge: a slice like an orange wedge, from top to bottom. The removed wedge is symmetric about some azimuthal direction. If the remaining geometry spans phi from φ0 to φ0+φ1, then the removed wedge is centered at azimuth φ0+φ1+π.

If I want the mouth (removed wedge) to face -Z: the -Z azimuth is… phi=0 is +X? In three.js, vertex position: x = -r cos(phi) sin(theta)? Let me recall the formula:
```
x = -radius * Math.cos( phiStart + u * phiLength ) * Math.sin( thetaStart + v * thetaLength )
y = radius * Math.cos( thetaStart + v * thetaLength )
z = radius * Math.sin( phiStart + u * phiLength ) * Math.sin( thetaStart + v * thetaLength )
```
So at phi=0: x=-r sinθ, z=0 → -X direction. At phi=π/2: x=0, z=+r sinθ → +Z. So azimuth increases from -X toward +Z.

Anyway — I don't need the exact numbers; I'll compute the mesh's rotation at runtime: the mouth direction in local space is the azimuth of the removed wedge's center. I'll pick phiStart/phiLength to make the removed wedge centered at local -Z, then set the mesh rotation (yaw) to face the velocity, plus a slight pitch. And animate the mouth via a non-uniform scale along the axis perpendicular to the mouth plane (i.e. local X if the mouth is in the YZ plane… the removed wedge is centered at -Z, so the mouth opening plane is the YZ plane (containing Y axis and Z bisector). The "closing" direction is X: scale X from 1→0.3 and back = mouth closing/opening. Hmm, actually scaling X makes the whole Pac thinner (like a coin), which reads as a mouth animation from the side… classic Pac-Man mouth oscillates like a chomp: the wedge angle grows and shrinks. Scaling X of a wedge-sphere: the wedge stays a wedge; the two cut faces move toward/away from each other along X? The cut faces are planes through the Y axis at fixed azimuth angles. X-scaling rotates those planes toward the Z axis (the X axis collapses → both cut plane azimuth angles move toward ±Z… hmm, the cut planes contain the Y axis and a horizontal direction at azimuth ±Δ from -Z. X-scaling compresses horizontally → azimuths of those horizontal directions move toward ±Z. So the wedge widens (opens) or narrows (closes) — exactly a mouth chomp! Great: animate scaleX between say 0.55 (closed) and 1 (open) with a sine wave; also scale up momentarily when eating a pill.

Good: 3D Pac-Man = SphereGeometry(1, 32, 16, phiStart, phiLength) with a yellow, slightly rough/standard material, plus eyes? Two small white spheres with black pupils on the upper side of the body, positioned near local -Z (the face side). Cute.

2. Ghosts: classic ghost shape in 3D: sphere on top (head) + "skirt" — can be made with a Cylinder/Lathe with a wavy bottom. Simpler: a SphereGeometry head + a slightly wider flattened cone/cylinder body with an undulating bottom (using a LatheGeometry with a wavy profile? or a cylinder with vertices offset in a sine wave). Also eyes: two white spheres with colored pupils in the direction of movement. Colors: red, pink (magenta), cyan, orange. Animation: bob up and down (sine), skirt wave (animate vertex z? I can morph a copy of the geometry's position buffer — precompute a base and offset the bottom ring vertices by a sine. Doable but let's keep it simple: rotate/bob the whole ghost and pulse the eye pupils).

A simpler, more robust ghost: use a lathe profile: points from top (rounded via a sphere-ish profile) down to a jagged hem. LatheGeometry with segments and a wavy hem line: define profile points: start (0, h) top center… actually a lathe starts at axis; profile: from (0, top) curving out to (r, mid) then down to (r*0.95, 0) with the hem as a zigzag between r*0.9 and r*1.0? The lathe will connect profile points linearly; I can add several points along the bottom with alternating radius to make a wavy hem. That gives a decent ghost. Plus a separate sphere on top for the round head. Or one lathe that includes the dome: profile points: (0.001? lathe at x=0 is fine) (0,1.2), (0.5,1.1), (0.8,0.9), (0.9,0.6), (0.9,0.3), then hem wave (0.7,0.15),(0.9,0.05),(0.75,0.15)… hmm zigzag in the lathe: each profile point becomes a ring; alternating radius between consecutive bottom points creates a zigzag band. Good enough — the classic look.

3. Pills (pellets): small yellow emissive spheres scattered in the arena (e.g. 60–120), some on a "grid" with random offsets for a natural 3D feel. When eaten: respawn? Classic Pac-Man doesn't respawn; for endless fun, respawn a new pill elsewhere after a delay, or spawn a new one. Let's do a fixed total count that respawns elsewhere when eaten (endless). Score per pill +10. Maybe a "ready / wave" system: all pills eaten → new wave with slightly faster ghosts? Let's keep: score, lives (3), game over screen, restart.

4. Power-ups: special glowing pills (e.g. purple/green icosahedron or star shape, pulsing glow) that spawn occasionally (e.g. 1–3 at a time, respawn timer ~20s). When eaten: super mode for 10s: ghosts turn blue, flash (oscillate between blue and white), and flee from the player (steering = away from player, with panic jitter). During super, eating a ghost gives +100 points and the ghost respawns at a "spawn corner" with a short invulnerability/re-spawn delay (turn blue→ normal color after 1s). HUD timer bar showing remaining super time.

5. Movement/controls:
- WASD/arrow keys: relative to the camera, fly forward/back/left/right (6DOF arc: pitch the camera with mouse drag for aim; movement is camera-relative horizontal + maybe Q/E or R/F for up/down? Let me provide: Q/E or Space/Shift for up/down; or R/F). Let's do: WASD moves in the camera YX plane, Q/E for down/up? Common flight: W forward S back A left D right, Space up, Shift down (or C). Also mouse-look (pointer lock) for aiming. Plus a free-camera alternative? Let's keep one solid scheme:
  - Click for pointer lock; mouse moves camera yaw/pitch.
  - W/S throttle in camera forward (horizontal + pitch) direction; A/D strafe; Space up; C/Shift down.
  - Velocity with damping (a slight hover feel, "flight" inertia).
  - Also allow non-pointer-lock mouse-drag.
  Actually to keep it simple and robust: arrow keys/WASD for move, mouse drag (or pointer lock) for look. Let's implement pointer lock on canvas click, and also support dragging without lock (in case the user's browser blocks). Simpler: pointer lock only + note in HUD.

  Boundaries: an arena box (e.g. 60x40x60? let's go 80 x 50 x 80?) with visible translucent walls or a wireframe grid boundary; the player and ghosts are clamped inside. Ceiling/floor visual: a starfield + a grid floor.

6. Ghost AI:
- Normal state: steering toward the player with wander noise, max speed slightly less than the player's top speed so evasion is possible. Different personalities per ghost (aggressive red targets player directly, pink targets a point ahead of the player, cyan wanders with some aggression, orange fast bursts). Keep it simple but distinct: each ghost has a speed, aggression (target player directly vs lead point vs wander), and acceleration.
- Flee state (when the player is powered): acceleration away from the player, higher max speed? Classic: the ghost is slower when frightened. Flee: speed = 0.6× normal, moves away from player; if the player is on top of it… the fleeing ghost also avoids walls (steer inward near boundaries).
- Collision: distance < playerRadius+ghostRadius → if powered: eat ghost (+100, ghost respawns in a corner with 2s "recovery" invuln, maybe re-emerges blue), else player loses a life: flash, respawn player at center with a brief invulnerability, ghosts pushed slightly away? Simpler: on hit, player life -1, player respawns at spawn, ghosts keep positions; if lives 0 → game over overlay with restart (R key or button).

7. Visual polish:
- Renderer: antialias, shadows (PCFSoft), fog, ambient + directional light, maybe a subtle point light moving with the player.
- Particles: simple starfield background (Points), maybe eating-sparkle particles (Points or a small pool of sprites). Keep a lightweight particle burst system for pill eating (reuse a few meshes/sprites).
- Audio: WebAudio beeps generated procedurally (no assets): pill "boop", powerup "warp", ghost eaten "slurp", hit "buzzer". Small helper that synthesizes with oscillators. Nice touch, keep code short. Autoplay policy: create AudioContext on first user interaction.
- HUD: DOM overlay: score, high score (localStorage), lives as small pac icons, power meter bar, message center (READY!, GAME OVER), controls help.

8. File layout (vanilla ES modules, importmap for three from unpkg, pinned version e.g. 0.170.0? Let me pick something I'm confident exists: three@0.160.0 definitely exists; 0.170.0 exists (Feb 2025). Today is 2026-08 so even newer; I'll pin 0.180.0? Risky. I'll pick 0.170.0 which I'm confident exists. Actually to be safest: 0.160.0? Either works. Let's use 0.170.0.

Wait — should I npm install instead? Check node/npm availability and offline. If I use a CDN, offline dev breaks. If I use npm + vite, I get node_modules committed? No. Let me quickly check the environment: `node -v; npm -v; ping/curl to unpkg`. If internet works, CDN importmap is cleanest with zero build. I'll add a note in README: `python3 -m http.server` or `npx serve` (does importmap work from file://? ES modules from file:// hit CORS issues in most browsers — actually, ES modules from file:// are blocked by CORS in Chrome/Firefox. So serving over http is required. So I'll document `npx serve .` or `python3 -m http.server 8000`.

Alternative: skip the importmap and just import from 'three' with a bundler… let me check node/npm first.

Actually, I think a small npm setup with vite is the more "engineered" choice and works offline after install. But for the user's iteration speed for a game, a CDN is fine. Hmm, CLAUDE.md mentions uv for python, suggesting a tool-aware user. Let me check if npm is available and if there's network. If yes, I'll go with a CDN importmap (no lockfile churn) — simple, and I'll document in README. Let me verify network.

**Game state machine:** 'menu' (title + start on click), 'playing', 'dying' (brief), 'gameover'. Pause with P/Esc (Esc releases pointer lock; use P for pause + Esc just unlocks). Keep pause simple: P toggles.

**Spawn layout:** Arena: W=90, H=40, D=90? A flyable space. Pills: 80 pellets randomly placed with a minimum distance from each other and from boundaries. Powerups: 2 active simultaneously, respawn at random positions every 15–25s, lifetime 20s then fade.

**Ghost spawn:** at corners near the ceiling. Respawn after being eaten: 3s "ghost house" state at a corner (shrink-in / appear with blue → normal color transition), invulnerable for 1.5s after appearing.

**Physics:**
- Player: acceleration from input (in camera space), damping ~ exp(-dt*3), max speed ~28 units/s. Pitch from mouse (lerp for smoothness? direct with a 0.0022 sensitivity).
- Camera: follow behind player? First-person flight is cool but you can't see yourself; third-person orbit following is easier to play: the camera follows behind the player with a lag, mouse controls an aim offset… classic approach for 3D flight games: the camera is at the player position (first-person) with the player model visible? No.

Let me pick: a third-person chase camera: the camera sits behind/above the player in the direction of player velocity (smoothing), look target = player + forward offset. Mouse drag adjusts a camera orbit offset (yaw/pitch) around the player. A/D strafing should be relative to the camera's forward — good, this keeps controls intuitive: move in the camera plane, look around with mouse.

Implementation: an orbit angle (yaw, pitch) around the player; camera position = playerPos + offset (from yaw/pitch, radius ~10, elevation), lerp camera position for smoothness; camera.lookAt(playerPos + forwardVec*4 + up*1). Player mesh rotation: face the velocity direction (yaw) — with a slight tilt into the turn (bank) for style.

Collision radius: player 1.0, ghost ~1.2, pill 0.5 (eat at distance < 1.6), powerup 1.2 (eat at <1.8).

**Code structure (vanilla modules):**
```
index.html
src/main.js        (bootstrap: renderer, scene, lights, arena, loops, HUD bindings)
src/game.js        (Game: state machine, score/lives, wave, event dispatch)
src/player.js      (player mesh + movement + camera rig)
src/ghost.js       (Ghost class + GhostGroup? maybe single file with the class)
src/entities.js    (Pill, PowerUp managers? combine: pickups.js)
src/input.js       (keyboard + mouse)
src/audio.js       (small synth SFX)
src/utils.js       (math helpers, random)
src/hud.js         (DOM updates)
```
Keep each file focused (SOLID per CLAUDE.md, DRY). ~700-900 lines total probably. That's fine.

Let me think about the ghost geometry function to share across all ghosts (DRY): `createGhostGeometry()` reused, with a material colored per ghost; frightened state: swap material (blue) — use a shared material for the frightened state and swap the mesh's material. Flashing: oscillate the emissive, or toggle every 0.12s between blue and white material. Two shared materials (frightenedBlue, frightenedWhite) and the ghost switches.

Ghost eyes: a group of two (white sphere + dark pupil); pupils look at the target. When frightened, the eyes get a worried look (replace the pupils with small "wavy line" eyes? Simpler: shrink pupils + pink color? Just keep pupils small). Simple: normal = white eyes with dark pupils; frightened = swap for pale eyes with a tiny cross? Overkill — just keep the pupils small.

Ghost animation: bob y += sin(t*3+phase)*0.15; skirt "swirl": rotate the lathe? A lathe is symmetric — instead do a squash & stretch scale (1+0.05 sin) for a lively feel, plus slight wobble rotation. Also move eyes/pupils to face the target.

**Particle burst:** a small pool: on pill eat → spawn 8 tiny yellow spheres with velocities, gravity, fade (scale down), remove after 0.5s. Reuse a pool array. Ghost eaten → a blue burst + a "+100" floating DOM? Keep 3D: use sprites with a canvas texture for score pop-ups — extra work; maybe skip the floating text, just do burst + a HUD score bump animation.

**Powerup visual:** an octahedron (or a "star" via two cones? an icosahedron) in magenta/purple, emissive pulse, a soft point light attached? Point lights are expensive; use emissive + a glow sprite (a Sprite with a radial-gradient canvas texture, additive blending). A glow sprite for the player's headlight too? Keep: glow sprites for powerups and eaten ghosts.

**Starfield:** a BufferGeometry of 400 points on a large sphere around the arena, tiny size, slow rotation.

**Arena visual:** a wireframe box (LineSegments EdgesGeometry) + a translucent face? A translucent box with BackSide for an "inside the box" feel + a grid floor (GridHelper) at y floor with low opacity. Fog color to match the background.

**Boundary handling:** clamp position to [min+margin, max-margin]; zero the velocity component when clamped.

**Ghost wall-avoidance:** if a position is within 6 units of a wall, add a steering force inward.

**Flee behavior:** dir = (ghost - player).normalize(); speed*0.65; clamp; also add a per-ghost panic jitter (per-gust noise). Also make the frightened ghost slightly faster than normal? Classic: slower. But "tries to fly away" — if the player's top speed is 28 and frightened is 18, the player can corner and catch it (fun). Normal ghost speed: red 16, pink 14 (leads), cyan 15 (wander), orange 18 (bursts)… the player's top 28 means if you're careful you can always outrun a single ghost; 4 ghosts can still corner you. Good gameplay.

Ghost separation: avoid overlap between ghosts (a simple pairwise repulsion when <2.4) — important for aesthetics and fairness.

**Player's death:** a short 'dying' state ~1.2s: the player mesh chomps/spins, a red flash vignette (CSS), then respawn or game over.

**Wave/difficulty:** each "wave" (all pills eaten → pills respawn): ghost speed +8%, up to a cap. Wave counter in HUD. Pills per wave: 90.

**Super power details:** powerTime = 10s; HUD bar; a siren-like arpeggio loop? Just a one-shot jingle at pickup and a tick per second? A soft looping oscillator with a gain LFO during super — nice: two detuned oscillators, gain 0.02, started on pickup, stopped on end. OK.

**Audio synth functions:**
- beep(freq, dur, type, gain, slide)
- Pill eat: square wave 620→880Hz 0.07s
- Powerup: ascending arpeggio (3 notes) triangle wave
- Ghost eaten: descending sawtooth 400→120 0.3s + a noise? Keep to oscillator
- Hit: a low sawtooth 110Hz 0.4s wobble
- Game over: descending 3 notes
All via a single ctx; ensure resume on first gesture. Wrap in try/catch.

**High score:** localStorage 'pac3d-highscore'.

**HUD (DOM):**
```
<div id="hud">
  <div class="top"> SCORE 1230 | HI 4500 | WAVE 2 | LIVES ●●● </div>
  <div id="power-meter"><div id="power-fill"></div></div>
  <div id="msg">READY!</div>
  <div id="controls">...</div>
  <div id="overlay">title + start + instructions</div>
</div>
```
Style with CSS in index.html or a separate styles.css. Use a monospace/arcade font? "Press Start 2P" from Google Fonts — needs network; a fallback monospace is fine.

Now — check npm/network before choosing a CDN. Let me run the checks.

Then write the files. Also add a package.json? Not needed for a CDN approach. Add a README with run instructions.

One more consideration: `import * as THREE from 'three'` via importmap:
```html
<script type="importmap">
{ "imports": { "three": "https://unpkg.com/three@0.170.0/build/three.module.js" } }
</script>
```
Do I need OrbitControls? No — custom camera. Only 'three' core. Good, single dependency.

Pin the version: I need to be confident 0.170.0 exists on unpkg. Three releases: 0.170.0 was released around Feb 2025. Yes. 0.171, 0.172, 0.173, 0.174, 0.175… exist after that. 0.170.0 is safe.

Also double-check the API I'll use is stable across these versions: WebGLRenderer, Scene, PerspectiveCamera, SphereGeometry, LatheGeometry, Points, Fog, PCFSoftShadowMap, MeshStandardMaterial/MeshPhongMaterial, Sprite/SpriteMaterial with CanvasTexture, EdgesGeometry/LineSegments, GridHelper, Clock, MathUtils, Group, Vector3 — all stable. `renderer.outputColorSpace` default is fine. Shadow map is fine.

Let me now carefully write the code.

Key snippets to get right:

**Pac-Man geometry with wedge:**
```js
const phiLen = Math.PI * 1.35; // remaining sphere sweep; removed wedge = 2π - phiLen
const geo = new THREE.SphereGeometry(1, 40, 24, phiStart, phiLen);
```
The removed wedge is centered at azimuth φc = phiStart + phiLen + π (mod 2π). I want the mouth to face the local -Z direction (so when the mesh yaw = move direction + π… hmm). Let me pick numbers: phiStart=0, phiLen=4.2 (≈ 240°). Removed wedge from 4.2 to 2π → center at (4.2+2π)/2 = (4.2+6.283)/2=5.24 rad. Azimuth mapping at phi: x=-r cosφ sinθ, z= r sinφ sinθ. At φ=5.24: cos5.24≈0.5, sin5.24≈-0.866 → x=-r*0.5*sinθ, z=-0.866 r sinθ → the direction (-0.5,-0.866) ≈ 240°… the direction is (-x? ) let me compute: x=-cosφ * sinθ = -(0.5)*s, z= sinφ*s = -0.866 s. So the direction (x=-0.5, z=-0.866) in horizontal: that's -Z with a -X lean, azimuth ~ atan2? The direction angle from +X axis: atan2(z, x) = atan2(-0.866, -0.5) = -120° i.e. 240°. I want the mouth at -Z = atan2(-1,0) = -90° (270°). So I need a rotation about Y by (270°-240°)=+30°. Rather than hardcoding the magic, in code: compute phiStart = ? Let me solve: mouth center azimuth (atan2 form) = desired -90° = -π/2. Center φc satisfies: atan2(sin φc, -cos φc) = -π/2 → sin φc = -1, -cos φc = 0 → φc = 3π/2. So I want (phiStart + phiLen + π) mod 2π = 3π/2 → phiStart + phiLen = π/2. With phiLen = 4.0 (229°, mouth wedge = 131°… that's a wide max opening; animate scaleX 1→0.6 for chomp? Actually the wedge angle is fixed at 2.28 rad (131°) — that's the "open" shape; scaleX=0.4 → wedge widens? Wait, I concluded earlier: X scale shrinks toward the mouth plane (Z) widens the wedge? Let me re-verify: the cut faces are vertical planes through the Y axis at azimuth ±Δ. Points on those faces: direction (cosα, sinα) horizontal, α_mouth = φc (in atan2 sense) ± Δ, where Δ = (2π-phiLen)/2 = (6.283-4.0)/2 = 1.142 rad (65.4°). X scale s: a point (x,y,z)→(s x, y, z). The horizontal direction angle of a face: atan2(z, s x): if s<1 the angle moves toward ±90°? E.g. a point at angle -150° (x=cos150<0… ugh let me use numbers: face direction 1: φc-Δ, in atan2 angle: -90-65.4 = -155.4° → (x,z)=(cos(-155.4), sin(-155.4)) = (-0.908,-0.419). With s=0.5: (−0.454, −0.419) → angle atan2(−0.419,−0.454) = −137.3°. So the face moved from -155° to -137°… toward -90° (the mouth center) — the wedge is narrowing. So s<1 closes the mouth; s>1 widens it (max = base shape). So animate s from 1.0 (open) to ~0.35 (closed) back and forth: a chomp. When eating: a quick s→1.05.

So: phiStart = π/2 - phiLen = 1.5708 - 4.0 = -2.429 (negative is fine, the geometry accepts negative phiStart? It just shifts; negative should be fine too but to be safe phiStart = (π/2 - phiLen) + 2π = 4.854, phiLen 4.0.) Then the mouth automatically faces -Z and no rotation offset is needed.

Eyes: placed at local (±0.35, 0.55, -0.75)? On the upper front of the head (face side = -Z). White sphere r=0.22, pupil r=0.1 at z -0.12 more toward -Z. Should the eyes stay put when I scaleX the mouth? They'd squash too (since parent scale) — acceptable (Pac-Man chomps with the whole body). OK.

The player group: a Group containing the pac mesh (scaled in X for chomp) + eyes + a subtle point light? Add a small warm PointLight (intensity 0.6, distance 12) at the player position — a nice touch and cheap (one dynamic light).

**Ghost lathe profile** (radius, height), from bottom to top:
```
const pts = [
 (0.0, 0.0)  // center of bottom? A lathe ring at x=0 makes a point
 ...
```
Better profile (x, y) from y=0 (hem) to y=1.5 (top):
```
[0.95, 0.00], [0.75, 0.18], [0.95, 0.10]  // hmm zigzag needs a sequence of points along the bottom edge in the y direction
```
The lathe takes a 2D profile in the XY plane (x = radius ≥0, y = height) and revolves it. The hem zigzag: alternate the radius at the bottom y≈0:
```
(0.0, 0.00),  // center of hem (a point on the axis)
(0.62, 0.00), (0.90, 0.14)?
```
A zigzag with an axis point at the center of the hem looks weird (a cone from the center). An actual ghost skirt: the bottom edge is a series of scallops. In a lathe, scallops = alternating radius along the profile at the bottom: points: (0.90,0.16),(0.66,0.00),(0.90,0.10)? The lathe connects them linearly → triangles around the ring. Order from bottom center:
```
p0 (0.00, 0.30)??
```
Hmm, let me design: the ghost body: hem ring around y≈0.1 with r 0.6–0.95; sides bulge out to r=1.0 at y=0.55; then narrow to a dome r 0.4 at y=1.15, apex (0,1.45).

Profile points (revolved; consecutive points make quads):
```
[0.00, 0.10],   // bottom center (axis)
[0.70, 0.10],   // hem, scallop up
[0.95, 0.02],   // scallop down
[0.60, 0.02],   // hmm that double-back creates overlapping…
```
A scallop with just radius-variation at one ring can't do it — the scallop needs a radius oscillation along the circumference, which in the lathe profile = alternating consecutive points' radius at similar y:
```
[0.00, 0.10] axis bottom
[0.50, 0.02]
[0.85, 0.16]
[0.55, 0.02]
[0.85, 0.16]  -> wait the radius has to continue to the side at the end
```
This alternating pattern makes a zigzag band; but the final point must be at the max radius to connect to the side. With 4 scallops over 360° the profile needs ~8 alternate points, and the geometry's radialSegments (e.g. 32) will interpolate the ring — the zigzag will be smoothed but still wavy. With 16 radial segments and 8 scallop points the wave matches. Let me do:

```
const hem = [
  [0.00, 0.12],
  [0.45, 0.00],
  [0.80, 0.18],
  [0.50, 0.00],
  [0.80, 0.18],
  [0.50, 0.00],
  [0.80, 0.18],
  [0.50, 0.00],
  [0.80, 0.18],
];
const body = [
  [0.85, 0.45],
  [0.95, 0.75],
  [0.80, 1.10],
  [0.45, 1.35],
  [0.00, 1.45],
];
profile = [...hem, ...body]
```
Wait, the hem starts at the axis (0, 0.12), zigzags, and ends at (0.80, 0.18), then body continues at (0.85, 0.45) → a decent ghost! LatheGeometry(profile, 20). Then a slight overall scale (1.2). The eyes on the front (local -Z? I'll orient the ghost toward the target: the group's yaw = atan2 of the velocity; the eyes on the local -Z face… I need to be consistent: for the player, the mouth is at -Z and yaw = movement direction? Yaw θ rotates +X toward -Z… let me define: to face direction d (horizontal), set the group's rotation.y = Math.atan2(d.x, d.z)?? For an object whose "front" is local -Z: after rotation.y = a, the -Z axis maps to direction ( -sin? ) Let me compute: rotation.y = a rotates vectors: v' = R_y(a) v. Local -Z = (0,0,-1) → R_y(a): x' = -sin(a)*(-1)?? R_y(a) = [cos a, 0, sin a; 0,1,0; -sin a, 0, cos a]. Applied to (0,0,-1): x' = sin a * -1?? Let me multiply: x' = cos a*0 + 0 + sin a*(-1) = -sin a. z' = -sin a*0 + cos a*(-1) = -cos a. So the front direction = (-sin a, 0, -cos a). I want that to equal the normalized d: -sin a = d.x, -cos a = d.z → sin a = -d.x, cos a = -d.z → a = atan2(-d.x, -d.z). Good: `group.rotation.y = Math.atan2(-d.x, -d.z)`.

Hmm wait, but with the mouth geometry I designed: the mouth center is at local -Z, yes (I solved φc so the mouth center atan2 angle = -π/2 → direction (x=cos, z=sin of -90°) = (0,-1) → -Z ✓.

Ghost eyes on the local -Z front too.

**Ghost eyes** group: for each side s ∈ {-1, 1}: white sphere (0.16) at (0.34 s, 0.95, -0.62); pupil sphere (0.075) at eye position + (0, 0, -0.10) and a pupil group for looking: offset pupils toward the target: compute the target direction in the ghost's local space? Simpler: compute the pupil offset in world: look direction l (world, horizontal); pupil position = eyeWorldPos + l*0.09, and set the pupil's world… the pupil is a child of the ghost group which is yaw-rotated; easier: set the pupil's local position = eyeLocal + R_y(-a) * (l*0.09 + forward*0.10). Or even simpler: skip the precise look; just put the pupils slightly forward and animate a "blink" scale. I'll do a local transform: pupil local z offset base -0.10, plus a lateral offset = (l rotated into local) * 0.06: localLook = (cos? ) using: a = group.rotation.y; local x offset = (l.x * cos a + l.z * (-sin a))?? R_y(-a) l: x' = cos(-a) l.x + sin(-a) l.z = cos a l.x - sin a l.z; z' = -sin(-a) l.x + cos(-a) l.z = sin a l.x + cos a l.z. Then pupil local pos = eye + (lx*0.06, 0, lz*0.06 - 0.10). OK I'll implement it — cheap and lively.

**Frightened material:** shared MeshStandardMaterial blue (0x2244ff, emissive 0x0022aa) and white flash (0xeeeeff emissive 0x8899ff?). Toggle a 140ms interval when `frightened` in the update loop: `mat = (t % 0.28 < 0.14) ? blueMat : whiteMat`. On exit: restore the original color material. Each ghost saves its own base material (unique color per ghost — 4 unique, no problem, or share per type; each ghost gets its own material instance of a base color for future tinting).

**Pickups:**
Pill: SphereGeometry(0.32, 12, 10) shared geometry; material emissive 0xffcc00, color 0xffdd33, emissiveIntensity 1 (MeshStandardMaterial). A slight pulse via scale or emissiveIntensity via a shared material — a global pulse is OK.
Powerup: OctahedronGeometry(0.62) magenta 0xff44ff emissive 0x8800ff, + glow sprite. Rotation animation (self-rotate), bob. Respawn logic.

**Burst particles:** a pool of {mesh, vel, life}. On spawn: a small sphere (0.09, 6, 5) with a random color per event; vel is random sphere * (3..7), life 0.45; update: pos += vel dt; vel.y -= 9.8*dt*0.6? In a space-like arena — maybe no gravity, just damping; life fade → scale = life/max. Keep a simple array, 120 cap.

**Input:**
```js
class Input {
  keys = {}
  yaw=0 pitch=0 (target from mouse)
  bind(): keydown/up (code), mousedown → request pointer lock on canvas; mousemove on pointerlock → targetYaw -= e.movementX*s; targetPitch -= e.movementY*s clamp [-1.2, 1.2]; also a drag fallback when not locked: track last mouse.
}
```
Movement vector: forward = (cos? ) from yaw/pitch: forward = ( -sin yaw * cos pitch, sin pitch, -cos yaw * cos pitch )? Camera is behind the player: camera offset direction from player = (sin yaw * cos? …). Let me define camera: camera positioned at player + offset, offset = ( sin(yaw)*cosPit * dist, -? …). Simpler: define the camera orbit: the camera is at azimuth yaw around the player with pitch elevation e:
```
camOffset = new Vector3(Math.sin(yaw)*Math.cos(e), -Math.sin(e)*? , Math.cos(yaw)*Math.cos(e))
```
Hmm let me do this: the camera is behind the player relative to the look direction L (the direction the camera is looking forward): L = ( -sin(yaw)cos(p), sin(p), -cos(yaw)cos(p) ) (matching the "front=-Z at yaw 0" convention: yaw 0 → L=(0, sin p, -1) ✓). Camera position = playerPos - L * dist + up*1.5 (slightly above). camera.lookAt(playerPos + L*6). Movement forward = L's horizontal? For a flight game, W = full L (including pitch) — flying toward where you're looking, fun. Strafe A/D = ±right, right = (L × up)? right = ( cos(yaw)*? ) compute: right = new Vector3(L.z? ) cross(L, (0,1,0)) normalized → gives the right vector. Q/E? I chose Space up / Shift down for vertical + W includes pitch. Good:
- W: v += L * a
- S: v -= L * a
- A: v -= right * a
- D: v += right * a
- Space: v.y += a
- ShiftLeft: v.y -= a
Damping: v *= exp(-2.2 dt); clamp |v| ≤ 26. Player position += v dt. The group's yaw lerps to the velocity direction (horizontal) when speed > 1; bank = clamp(angular velocity) — skip the bank or a simple roll = lateral accel * -0.03 lerp. I'll add a gentle roll for style.

Camera smoothing: lerp camPos toward target each frame with a factor 1 - exp(-10 dt) (snappy). Also clamp the camera inside the arena.

**Game loop:** a fixed dt clamp (min(dt, 0.05)). States:
- 'menu': the scene idles (camera slow orbit, ghosts wander?) simple: show only the starfield + a title; on start → 'ready' (READY! 1s) → 'playing'.
- 'playing': update everything.
- 'dying': 1.4s timer: player spins/chomps, input ignored; then respawn (lives left) → 'ready' 1s → playing; or → gameover: stop, show overlay, R to restart.
- 'paused': skip updates, show PAUSED.

Events via a simple callback: game.onScore(cb) or the game directly calls hud methods. Keep the Game class owning the logic and passing hud + sfx.

Collision (player vs pill): check a distance² against the list of ~90 pills per frame — trivial. Use squared distance.

Powerup pickup → game.startSuper(10s). HUD power bar width %.

Ghost eaten during super: score += 250? Classic combo 200/400/800/1600 — good: a combo counter per super: 100, 200, 400, 800. Implement ghostCombo, reset on super end.

Ghost respawn: state 'hidden' 3.5s then appear at a random corner top, invulnerable 2s (still blue? no — normal color but with a spawn "pulse" scale 0→1 and no collision while invuln? Invulnerable means the player can't be touched either? During respawn after being eaten the ghost is a normal-colored ghost — the player shouldn't be punished: 1.5s invulnerability (ghost flickers, no collision). OK.

**HUD DOM ids:** score, hi, wave, lives (a span of pac emojis? use colored dots ●), powerwrap/powerfill, message, overlay (title, start button, help), and a red flash div for hits.

**CSS:** dark background, HUD font monospace ("Courier New"), neon colors, absolutely positioned with pointer-events none except the overlay button.

Edge: a pointer-lock exit (Esc) → treat as pause? Show "click to resume" — keep: a click on canvas during playing re-locks. Pause only with P/Esc: Esc also exits lock → auto-pause on lock exit during playing. Good: on pointerlockchange, if not locked and state is playing → pause. Resume on click (overlay "PAUSED — click to resume").

Audio unlock: create/resume ctx on the first keydown/mousedown.

**High score:** localStorage 'pac3d-highscore'.

**README.md** — update: title, run instructions (python http.server or npx serve), controls, features. The user asked to build a game; updating the README is reasonable (it's a nearly empty placeholder). The instruction says don't create docs unless asked, but updating the existing README with how to run is standard for a game project; I'll keep it concise. I think it's justified.

Now — check npm/network before choosing a CDN. Let me run the checks.

Then write the files. Also add a package.json? Not needed for a CDN approach. Add a README with run instructions.

**Potential pitfalls:**
- `SphereGeometry` with a negative phiStart: I computed phiStart = 4.854 (positive) ✓ phiLength 4.0.
- The ghost lathe profile's first and last x=0 points: a lathe handles axis points without trouble.
- Shared geometry for many pills: yes, 1 geometry, 1 material; each pill is a Mesh added to the scene; removal = scene.remove + a respawn of a fresh Mesh (reuse the object: keep the same mesh and just teleport it!). DRY: a Pills manager with N meshes; on eat: score, sfx, burst, respawn that mesh at a random position.
- Powerups: same, with a lifecycle (active/inactive with a timer).
- The renderer's pixel ratio clamped to 2.
- Resize handler.
- Shadows: a directional light casting with a floor? A floor is a translucent grid — shadow reception looks odd; skip shadows entirely (faster, cleaner in a neon space). Use emissive materials + fog. OK skip shadow maps.

Lighting: ambient 0x334, hemisphere light (sky 0x8899ff, ground 0x110022, 0.7) + a directional 0.8 from above + a point light on player. Materials: MeshStandardMaterial works with these lights.

Fog: new THREE.Fog(0x05060f, 60, 220).

Starfield: a Points on a random sphere shell of radius 260..400, size 1.2, sizeAttenuation, color 0x88aaff, transparent opacity 0.8. Rotate slowly.

Arena: size X=90 (±45), Y=44 (0..44? center 22), Z=90. Use a center: arena half-extents hx=45, hy=22, hz=45, center (0,22,0)? Simpler: center (0,0,0), y is -20..20. Pills y -18..18. Grid floor at y=-20: GridHelper(90, 18, 0x2a3, 0x1a2) opacity 0.35 transparent. Boundary: a BoxHelper-style LineSegments(BoxGeometry(90,40,90), 0x3344ff) opacity 0.5 + large BoxGeometry(90,40,90) with MeshBasicMaterial BackSide, color 0x0a0f2a, opacity 0.15, transparent — a subtle interior shell. Good.

Ghost spawn corners: (±35, 14, ±35).

Player spawn: (0, 0, 0).

Pill random position: margin 3 from walls, min distance 2.2 from other pills (rejection sampling, 40 tries then accept).

Difficulty scaling: wave n: ghostSpeedMul = 1 + 0.07*(n-1) cap 1.6; also +2% per pill? No.

Now let me write the files. Order: utils, audio, input, player, ghost, pickups, game, hud, main, index.html, styles? (I'll inline CSS in index.html to reduce file count — or a separate styles.css for cleanliness; let's go with a separate src/style.css.)

Actually, for DRY, let me consolidate: 1 geometry builder in `src/meshes.js` (createPac, createGhost, createGlowTexture). File list:
- index.html
- src/style.css
- src/main.js
- src/util.js
- src/audio.js
- src/input.js
- src/meshes.js
- src/player.js
- src/ghosts.js
- src/pickups.js
- src/particles.js
- src/hud.js
- src/game.js
- README.md

~14 files. Let me write each carefully to avoid bugs. Let me draft the main code in my head with exact three.js calls.

**util.js**
```js
import * as THREE from 'three';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rand = (a, b) => a + Math.random() * (b - a);
export const randInt = (a, b) => Math.floor(rand(a, b + 1));
export const lerp = (a, b, t) => a + (b - a) * t;

export function dampedDelta(cur, target, lambda, dt) {
  // moves cur toward target, returns new value
  return lerp(cur, target, 1 - Math.exp(-lambda * dt));
}

export function randomPointInBox(hx, hy, hz, margin) {
  return new THREE.Vector3(
    rand(-(hx - margin), hx - margin),
    rand(-(hy - margin), hy - margin),
    rand(-(hz - margin), hz - margin),
  );
}

export const tmpVec = new THREE.Vector3(); // scratch
```

**audio.js**
```js
export class Sound {
  constructor() { this.ctx = null; this.master = null; this.superOsc = null; }
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone({ freq = 440, end = null, dur = 0.1, type = 'square', vol = 1, delay = 0 }) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(1, end), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  pill() { this.tone({ freq: 650, end: 990, dur: 0.07, type: 'square', vol: 0.5 }); }
  power() { [523, 659, 784, 1047].forEach((f, i) => this.tone({ freq: f, dur: 0.09, type: 'triangle', vol: 0.8, delay: i * 0.07 })); }
  ghost() { this.tone({ freq: 500, end: 90, dur: 0.35, type: 'sawtooth', vol: 0.9 }); }
  hit() { this.tone({ freq: 160, end: 40, dur: 0.5, type: 'sawtooth', vol: 1 }); }
  gameOver() { [392, 330, 262, 196].forEach((f, i) => this.tone({ freq: f, dur: 0.22, type: 'square', vol: 0.7, delay: i * 0.18 })); }
  wave() { [440, 554, 659].forEach(...) }
  startSuper() { if(!this.ctx||this.superOsc) return; two oscillators 220/221 triangle, gain 0.05, LFO on gain 4Hz }
  stopSuper() { ramp stop }
}
```
Super drone: osc1 196Hz triangle + osc2 197.5 (beat), gain 0.04, LFO 5Hz depth 0.03 → a spooky wobble.

**input.js**
```js
import * as THREE from 'three';

export class Input {
  constructor(dom) {
    this.keys = new Set();
    this.yaw = 0;          // current camera yaw (radians)
    this.pitch = 0.35;     // starting slightly looking up? Let's start at 0.15
    this.tYaw = this.yaw; this.tPitch = this.pitch;
    this.locked = false;
    this.onLockChange = null;
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    dom.addEventListener('click', () => { if (!this.locked) dom.requestPointerLock(); });
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === dom;
      this.onLockChange?.(this.locked);
    });
    document.addEventListener('mousemove', (e) => {
      if (!this.locked) return;
      this.tYaw -= e.movementX * 0.0022;
      this.tPitch = clamp(this.tPitch - e.movementY * 0.0022, -1.25, 1.25);
    });
  }
  axis() {
    const k = this.keys;
    const x = (k.has('KeyD')||k.has('ArrowRight')?1:0) - (k.has('KeyA')||k.has('ArrowLeft')?1:0);
    const z = (k.has('KeyW')||k.has('ArrowUp')?1:0) - (k.has('KeyS')||k.has('ArrowDown')?1:0);
    const y = (k.has('Space')?1:0) - (k.has('ShiftLeft')||k.has('ShiftRight')?1:0);
    return { x, y, z };
  }
  look() { // camera forward vector
    const cp = Math.cos(this.pitch);
    return new THREE.Vector3(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp);
  }
  update(dt) {
    this.yaw = lerp(this.yaw, this.tYaw, 1 - Math.exp(-14 * dt));
    this.pitch = lerp(this.pitch, this.tPitch, 1 - Math.exp(-14 * dt));
  }
}
```
Note: preventDefault on arrows/Space to prevent scrolling.

**meshes.js**
```js
import * as THREE from 'three';

export function makeGlowTexture(color = '#ffffff') {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, color); grad.addColorStop(0.4, color + '??' hmm alpha
```
Better: use rgba: parse? Just pass an rgb like '168,85,247'.
```js
export function makeGlowTexture(rgb) {
  ...
  grad.addColorStop(0, `rgba(${rgb},0.9)`);
  grad.addColorStop(0.35, `rgba(${rgb},0.35)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad; g.fillRect(0,0,128,128);
  const t = new THREE.CanvasTexture(c); return t;
}

export function makePacGeo() {
  const phiLen = 4.0;
  const phiStart = Math.PI / 2 - phiLen + Math.PI * 2; // = 4.854
  return new THREE.SphereGeometry(1, 40, 24, phiStart, phiLen);
}
```
Wait, verify: I want (phiStart + phiLen) % 2π = π/2. phiStart + phiLen = π/2 - phiLen + 2π + phiLen = 2π + π/2 ✓.

The eyes will be built in player.js.

```js
const ghostProfile = [
  new THREE.Vector2(0.00, 0.12),
  new THREE.Vector2(0.48, 0.00),
  new THREE.Vector2(0.84, 0.16),
  new THREE.Vector2(0.52, 0.00),
  new THREE.Vector2(0.84, 0.16),
  new THREE.Vector2(0.52, 0.00),
  new THREE.Vector2(0.84, 0.16),
  new THREE.Vector2(0.52, 0.00),
  new THREE.Vector2(0.84, 0.16),
  new THREE.Vector2(0.88, 0.50),
  new THREE.Vector2(0.96, 0.82),
  new THREE.Vector2(0.78, 1.14),
  new THREE.Vector2(0.42, 1.38),
  new THREE.Vector2(0.00, 1.48),
];
export function makeGhostGeo() {
  const geo = new THREE.LatheGeometry(ghostProfile, 20);
  geo.computeVertexNormals();
  return geo;
}
```
The hem pattern: alternating (0.48,0),(0.84,0.16) ×4 then end at (0.84,0.16) and continue up. 4 scallops on a 20-segment lathe — decent.

Hmm wait: consecutive profile points (0.84,0.16)→(0.52,0.00)→(0.84,0.16) make a V in the profile → a zigzag around the circumference. But the first point (0,0.12)→(0.48,0) is a slight slope at the axis: fine.

**particles.js**
```js
import * as THREE from 'three';

export class Particles {
  constructor(scene, max = 160) {
    this.scene = scene; this.items = []; this.max = max;
    this.geo = new THREE.SphereGeometry(0.1, 6, 5);
  }
  burst(pos, color, count = 10, speed = 6) {
    for (let i = 0; i < count && this.items.length < this.max; i++) {
      const m = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ color }));
      m.position.copy(pos);
      const v = new THREE.Vector3(rand(-1,1), rand(-1,1), rand(-1,1)).normalize().multiplyScalar(rand(0.4,1) * speed);
      const life = rand(0.25, 0.5);
      this.items.push({ m, v, life, max: life });
      this.scene.add(m);
    }
  }
  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.m); p.m.material.dispose(); continue;
      }
      p.m.position.addScaledVector(p.v, dt);
      p.v.multiplyScalar(Math.exp(-2.5 * dt));
      const s = p.life / p.max;
      p.m.scale.setScalar(s);
    }
  }
  clear() { for (const p of this.items) { this.scene.remove(p.m); p.m.material.dispose(); } this.items.length = 0; }
}
```
Per-burst materials (MeshBasicMaterial is cheap). OK.

**player.js**
```js
import * as THREE from 'three';
import { makePacGeo } from './meshes.js';
import { clamp, lerp } from './util.js';

export class Player {
  constructor(scene) {
    this.group = new THREE.Group();
    this.body = new THREE.Mesh(makePacGeo(), new THREE.MeshStandardMaterial({ color: 0xffdd33, emissive: 0x664400, emissiveIntensity: 0.55, roughness: 0.4 }));
    this.group.add(this.body);
    // eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff }); // basic for brightness? white with standard might look gray; use basic
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x101018 });
    this.eyes = [];
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), eyeMat);
      eye.position.set(0.42 * s, 0.55, -0.62);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), pupilMat);
      pupil.position.set(0, 0, -0.13);
      eye.add(pupil);
      this.group.add(eye); this.eyes.push(eye);
    }
    this.light = new THREE.PointLight(0xffee88, 60, 18, 1.8); // hmm intensity units: three r155+ uses physically correct lights by default! PointLight intensity is candela-ish; since r155 `useLegacyLights` is false by default, the intensity needs to be higher.
```
Careful: in newer three (r155+), lights are physically based: a PointLight with intensity 1 is very dim (candela). The PointLight constructor (color, intensity, distance, decay): with decay=2 physical, intensity ~ candela. For a range of ~15 units you need intensity like 50–200. Let me set a PointLight with decay 2 intensity 120, distance 40? I'll tune: PointLight(0xffd, 150, 30, 2). Hmm risk of blowout; use 80. I can't visually test — I'll pick a conservative 60 and mention it. Actually safer: make the player light subtle: intensity 40. Also the directional light intensity in the new version: 1–3 is fine. Hemisphere: 0.6–1. These are standard now.

Position: this.group.position.set(0,0,0). scene.add.
    this.vel = new THREE.Vector3();
    this.yaw = 0; this.roll = 0; this.chomp = 0;
    this.radius = 1.0;
    this.alive = true; this.dying = false;
  }

  reset(pos) { this.group.position.copy(pos); this.vel.set(0,0,0); this.alive = true; this.dying = false; }

  update(dt, input, bounds, eatEvent) {
    if (this.dying) {
      // spin and shrink
      this.group.rotation.y += 10 * dt;
      this.group.rotation.x += 8*dt;
      const s = Math.max(0.01, this.group.scale.x - dt * 1.2); ... hmm save start time
      return;
    }
    const { x, y, z } = input.axis();
    const look = input.look();
    const right = new THREE.Vector3(look.z? no: right = new THREE.Vector3().crossVectors(look, UP).normalize();
```
right = look × up: with look=(0,0,-1), up=(0,1,0): cross = ( (0)(0)-(-1)(1), (-1)(0)-(0)(0), (0)(1)-(0)(0) ) = (1, 0, 0) ✓ pointing right (+X) — if forward is -Z and up is +Y, right is +X ✓.
```js
    const thrust = 30;
    const v = this.vel;
    v.addScaledVector(look, z * thrust * dt);
    v.addScaledVector(right, x * thrust * dt);
    v.y += y * thrust * dt;
    v.multiplyScalar(Math.exp(-2.1 * dt));
    const sp = v.length();
    const maxSp = 27;
    if (sp > maxSp) v.multiplyScalar(maxSp / sp);
    this.group.position.addScaledVector(v, dt);
    // clamp to bounds
    const p = this.group.position;
    const m = 1.4;
    if (p.x < -bounds.x + m) { p.x = -bounds.x + m; v.x = Math.max(0, v.x); }
    ... etc (6 sides)
    // face the velocity direction
    if (sp > 2) {
      const targetYaw = Math.atan2(-v.x, -v.z);
      this.yaw = dampAngle(this.yaw, targetYaw, 8, dt);
    }
    this.group.rotation.set(0, this.yaw, 0);
    // bank roll from lateral accel change: skip, keep small roll 0. Actually the group rotation set overwrites the roll; incorporate: rotation.z = clamp(-lateral * 0.04)
    // chomp
    this.chomp += dt * 9 + sp * dt * 0.35;
    const s = 1 - 0.45 * (0.5 + 0.5 * Math.sin(this.chomp)); // 1→0.55→1
    this.body.scale.x = s;
  }

  eatPulse() { this.body.scale.x = 1.25; } // decays naturally with the next frame's chomp
  startDying() { this.dying = true; this.dieT = 0; }
  update dying: dieT += dt; rotation scale: s = 1 - dieT/1.6 → scale all axes * s
  get dead() { return this.dieT >= 1.6 }
}
```
dampAngle helper: shortest-angle lerp:
```js
function dampAngle(cur, target, lambda, dt) {
  let d = (target - cur) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return cur + d * (1 - Math.exp(-lambda * dt));
}
```
Put it in util.js.

Also a slight bank: from a cross-product of lateral accel with velocity — skip for simplicity; add a roll proportional to the strafe input: target roll = -x * 0.25; this.roll = damp(this.roll, -x*0.3, 6, dt); then set group.rotation.order? Apply rotation.y then .z in order 'YZX'? group.rotation.set(pitchX?, yaw, roll) in default order XYZ — set rotation.x = 0, y = yaw, z = roll with order… default XYZ applies the rotations in the order… well, with a small roll it'll look fine: after rotation.set(0, this.yaw, this.roll), the mesh children (eyes) inherit — the body's scale.x is applied after the parent rotation — the chomp still works (scale in the local X then yaw the body). Wait: the parent's scale is applied before the rotation (T·R·S) — body local X → rotated → chomp is along the mouth plane ✓ because the yaw rotation carries the local X. ✓.

**ghosts.js**
```js
import * as THREE from 'three';
import { makeGhostGeo } from './meshes.js';
import { clamp, rand } from './util.js';

const GHOST_TYPES = [
  { color: 0xff3b3b, speed: 15, mode: 'chase',  aggress: 1.0 },
  { color: 0xff7ad9, speed: 13.5, mode: 'lead',  aggress: 0.8 },
  { color: 0x4de3ff, speed: 14.5, mode: 'wander',aggress: 0.6 },
  { color: 0xff9f43, speed: 17.5, mode: 'lunge', aggress: 1.2 },
];

export class GhostGroup {
  constructor(scene) {
    this.scene = scene;
    this.geo = makeGhostGeo();
    this.ghosts = GHOST_TYPES.map((t, i) => this.makeGhost(t, i));
    this.frightened = false;
    this.frightT = 0;
    this._corner = 0;
  }
  makeGhost(type, i) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: type.color, emissive: new THREE.Color(type.color).multiplyScalar(0.28), roughness: 0.35 });
    const body = new THREE.Mesh(this.geo, mat);
    body.scale.setScalar(1.15);
    g.add(body);
    // eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x1b2a6b });
    const eyesG = new THREE.Group();
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), eyeMat);
      eye.position.set(0.30 * s, 0.98, -0.58);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), pupilMat);
      pupil.position.set(0, 0, -0.10);
      eye.add(pupil);
      eyesG.add(eye);
    }
    eyesG.scale.setScalar(1.15);
    g.add(eyesG);
    const ghost = {
      group: g, body, eyesG, mat,
      vel: new THREE.Vector3(),
      type, i, phase: rand(0, Math.PI * 2),
      state: 'fly',        // fly | fled? no: state 'fly' | 'eating'(being devoured) | 'hidden'
      stateT: 0, invuln: 0,
      wanderT: 0, wanderDir: new THREE.Vector3(0,1,0),
      lungeCd: 0,
      baseSpeed: type.speed,
    };
    this.spawnAll(); // set positions... called after all are created
    this.scene.add(g);
    return ghost;
  }
  spawnCorner(i) {
    const cs = [[-1,-1],[1,-1],[-1,1],[1,1]];
    const [x, z] = cs[i % 4];
    return new THREE.Vector3(x * 34, 12 + rand(-3, 3), z * 34);
  }
  spawnAll() {
    this.ghosts.forEach((g, i) => {
      g.group.position.copy(this.spawnCorner(i));
      g.vel.set(0, 0, 0);
      g.state = 'fly'; g.invuln = 3;
    });
  }
  respawn(g) {
    const corners = [0,1,2,3].filter(i => i !== g.i);
    const c = corners[Math.floor(Math.random() * corners.length)];
    g.group.position.copy(this.spawnCorner(c));
    g.vel.set(0, 0, 0);
    g.state = 'hidden'; g.stateT = 3.2; g.invuln = 4;
  }
  setFrightened(on) { this.frightened = on; this.blinkT = 0; }
  update(dt, playerPos, superTime, bounds, onEatGhost) {
    this.blinkT = (this.blinkT + dt) % 0.26;
    const blinkWhite = this.blinkT < 0.11;
    for (const g of this.ghosts) {
      const grp = g.group;
      if (g.state === 'hidden') {
        g.stateT -= dt;
        grp.visible = false;
        if (g.stateT <= 0) { grp.visible = true; g.state = 'fly'; }
        continue;
      }
      grp.visible = true;
      // steering
      let want = new THREE.Vector3();
      const toPlayer = tmp.sub(playerPos, grp.position);
      const distP = toPlayer.length() || 1;
      if (this.frightened) {
        want.copy(toPlayer).multiplyScalar(-1 / distP);
        want.x += rand(-0.5, 0.5) * 3; want.y += rand(-0.5, 0.5) * 2; want.z += rand(-0.5, 0.5) * 3;
        // also avoid walls:
        this.addWallSteer(want, grp.position, bounds, 2.2);
        g.speed = g.baseSpeed * 0.62;
      } else {
        switch (g.type.mode) {
          case 'chase': want.copy(toPlayer).multiplyScalar(1 / distP); break;
          case 'lead': {
            const lead = tmp2.copy(playerPos); // game passes playerVel? pass a predicted point
            ...
          }
        }
      }
    }
  }
}
```
Pass playerVel for lead/lunge: update(dt, playerPos, playerVel, superTime, bounds, onEatGhost).

- lead: target = playerPos + playerVel * 0.6 → direction.
- wander: every 0.7s pick a random wanderDir on a sphere, biased 40% toward the player: target = playerPos*0.4 + random*60 → direction from current position.
- lunge: normally chase at 0.8 speed; every ~4s for 0.8s, speed *= 1.8 (a lunge).
Add wall-avoidance in all modes: if within 7 of any wall, push inward proportional.

Add ghost-ghost repulsion: for pairs within 3: push apart.

Speed cap: clamp v to g.speed; acceleration: v += want.normalize? want is roughly unit (wall steer adds) → normalize want, v = lerp toward want*speed with accel 6:
```
const accel = this.frightened ? 5 : 7;
g.vel.addScaledVector(want.norm, accel * dt * 6?)
```
Better: target velocity tv = want.normalized * speed; g.vel.lerp(tv, 1 - exp(-3.2 dt)); pos += vel dt. The lerp gives smooth steering.

Invulnerability: g.invuln -= dt; while invuln>0 && frightened? Flicker visible = (invuln>0 ? Math.floor(g.invuln*10)%2===0 : true).

Material handling: if frightened: body.material = blinkWhite ? whiteMat : blueMat; eyesG material? Keep. Else: body.material = g.mat. Shared blueMat/whiteMat are lazy-created. Also when frightened, the pupils small: eyesG.scale.setScalar(1.15*0.7)? And eyeMat color → 0xffd0d0? Keep simple: just scale the eyes slightly smaller.

Eating: game detects a collision (dist < 2.3) during super && ghost.state==='fly' && !hiding: call onEatGhost(g), the ghosts module: g.state='hidden'? Better a death animation: state 'popped': scale down over 0.35s then respawn. Implement state 'popped' with stateT 0.35: in update: s = stateT/0.35; grp.scale.setScalar(s); on end → respawn(g). Game scores via onEatGhost once.

Also normal collision (not super) → game.onPlayerHit(g).

Ghost bob: grp.position.y += ... apply after movement: save base? Just add a sine wave to render position: a bobY = Math.sin(t*3.4 + phase)*0.22 added to a group.position.y offset each frame double-counts! Instead: store g.hover offset: grp.position.y = baseY? Simplest: don't accumulate, compute from vel integration as usual, and add a bob each frame to a child body: body.position.y = Math.sin(t*3.2+phase) * 0.12 (local) + eyesG the same. Yes, offset children, don't offset the group. Also body scale pulse: body.scale.setScalar(1.15 * (1 + 0.05 sin)), plus a slight wobble rotation: body.rotation.y = sin(t*2+phase)*0.15. A nice undulation.

Pupil look (when not frightened): compute a look direction in the ghost's local frame → pupil position. The pupil is a child of the eye (a child of the eyesG, a child of the group). Set pupil local position: base (0,0,-0.10) + lookLocal*0.06, lookLocal = the desired look direction (player dir) transformed into the group's local space: local = R_y(-yaw) * dir, yaw=grp.rotation.y:
```
const lx = dir.x * Math.cos(yaw) - dir.z * Math.sin(yaw)??
```
From before: R_y(-a)(x,z): x' = cos a * x + sin a * z? Earlier I derived for R_y(-a): x' = cos a l.x + sin a l.z? Let me redo: R_y(a) = [[c,0,s],[0,1,0],[-s,0,c]], applied to vector v: x' = c x + s z; z' = -s x + c z. That's R_y(+a). I want a direction in the parent (world, yaw-0) expressed in the group's local = R_y(-a) v = R_y(a)ᵀ v: x' = c x - s z; z' = s x + c z. So:
```
const c = Math.cos(yaw), s = Math.sin(yaw);
const lx = dir.x * c - dir.z * s;
const lz = dir.x * s + dir.z * c;
pupil.position.set(lx*0.06, 0, lz*0.06 - 0.10);
```
✓ (the yaw of the ghost group is set to face the velocity, so this makes the pupils lead the look toward the player.)

**pickups.js**
```js
import * as THREE from 'three';
import { makeGlowTexture } from './meshes.js';
import { rand, randomPointInBox } from './util.js';

export class Pickups {
  constructor(scene, bounds) {
    this.scene = scene; this.bounds = bounds; // {x,y,z} half-extents
    // pills
    this.pillGeo = new THREE.SphereGeometry(0.34, 12, 10);
    this.pillMat = new THREE.MeshStandardMaterial({ color: 0xffe14d, emissive: 0xaa7700, emissiveIntensity: 0.9, roughness: 0.3 });
    this.pills = Array.from({ length: 90 }, () => {
      const m = new THREE.Mesh(this.pillGeo, this.pillMat);
      scene.add(m);
      return m;
    });
    this.placePills();
    // powerups
    this.powGeo = new THREE.OctahedronGeometry(0.75);
    this.powMat = new THREE.MeshStandardMaterial({ color: 0xe14dff, emissive: 0x8800ff, emissiveIntensity: 1.2, roughness: 0.25 });
    this.powGlow = new THREE.SpriteMaterial({ map: makeGlowTexture('200,80,255'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    this.powerups = Array.from({ length: 3 }, () => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(this.powGeo, this.powMat);
      glow = new THREE.Sprite(this.powGlow); glow.scale.setScalar(4.2);
      g.add(m, glow);
      g.visible = false;
      scene.add(g);
      return { g, timer: rand(4, 12), life: 0 };
    });
  }
  placePills() {
    const pts = [];
    this.pills.forEach(m => {
      let p, ok = false;
      for (let i = 0; i < 50 && !ok; i++) {
        p = randomPointInBox(this.bounds.x, this.bounds.y, this.bounds.z, 3);
        ok = pts.every(q => q.distanceToSquared(p) > 4.2**2? use 4.5);
      }
      pts.push(p); m.position.copy(p);
    });
  }
  eatAt(pos, r) -> { type:'pill'|'power', mesh } | null
  respawnPill(mesh) { new random position (any, avoid too close to player? avoid within 6 of player: try 20). }
  update(dt, t, playerPos) {
    // powerup spawn/expire
    for (const p of this.powerups) {
      if (p.g.visible) {
        p.life -= dt;
        p.g.rotation.y += dt * 2.4; p.g.rotation.x += dt * 1.1;
        const s = 1 + 0.12 * Math.sin(t * 5);
        p.g.children[0].scale.setScalar(s);
        if (p.life <= 0 || p.life < 3 && Math.floor(t*8)%2===0) p.g.visible = p.life > 0 && !(p.life < 3 && Math.floor(t*8)%2===0); // fade blink in last 3s
      } else {
        p.timer -= dt;
        if (p.timer <= 0) { place at random point at least 10 from player, set visible, life = 20, timer = 18 (respawn delay after expiry) }
      }
    }
    // pill emissive pulse: this.pillMat.emissiveIntensity = 0.7 + 0.35*Math.sin(t*3)
  }
  reset() { placePills; reset powerups (staggered timers) }
}
```
Wait, the respawn timer logic: when a powerup expires, schedule the next appearance: set p.timer = rand(8, 16). On pickup: p.timer = rand(6, 14). Keep a single field.

Eat check is done in the game: loop over pills: d² < (r+0.5)² → score, effect, pickup.eatPill(mesh, playerPos). Powerups: d² < (r+1.0)².

**hud.js**
```js
export class Hud {
  constructor(root) {
    this.el = {
      score: byId('score'), hi: byId('hi'), wave: byId('wave'), lives: byId('lives'),
      powerWrap: byId('power-wrap'), powerFill: byId('power-fill'),
      msg: byId('msg'), overlay: byId('overlay'), flash: byId('flash'),
    };
  }
  score(v) { this.el.score.textContent = String(v).padStart(5, '0'); pulse the score }
  hi(v) {}
  wave(v) {}
  lives(n) { this.el.lives.textContent = '●'.repeat(n) + '○'.repeat(Math.max(0, 3 - n)); }
  power(fraction) { wrap hidden if 0; fill width % }
  message(text, ms) { show, fade via CSS class + timeout, save handle }
  flash() { add class 'on', remove after 300ms }
  showOverlay(title, sub, buttonLabel) / hideOverlay()
}
```
Lives icon: use a small yellow ●.

**game.js** — the conductor:
```js
import * as THREE from 'three';
...
export class Game {
  constructor(renderer, scene, camera, hud, sfx) {
    this.state = 'menu'; // menu | ready | playing | dying | gameover | paused
    this.score = 0; this.hi = +(localStorage.getItem('pac3d-hi') || 0);
    this.lives = 3; this.wave = 1;
    this.bounds = { x: 45, y: 20, hz? } → use {x:45,y:20,z:45}
    this.player = new Player(scene);
    this.ghosts = new GhostGroup(scene);
    this.pickups = new Pickups(scene, this.bounds);
    this.particles = new Particles(scene);
    this.superT = 0; this.superDur = 10; this.ghostCombo = 0;
    timers: this.stateT
  }

  start() { from menu: reset everything }
  reset() { score 0, lives 3, wave 1, superT 0, player.reset(center), ghosts.spawnAll(), pickups.reset(), sfx... state='ready', stateT=1.2, hud.message('READY!') }
  nextWave() { wave++, ghost speed scale, pickups.placePills? (new wave: re-place pills) — call pickups.resetPills() (keep powerups), state ready 1.2, hud.message('WAVE ' + wave) }

  update(dt, input, t) {
    input.update(dt); // smooth yaw/pitch
    camera rig update (chase cam): compute from player + input.
    switch (state) {
      case 'ready': stateT -= dt; if <=0 state='playing'; (player frozen; ghosts drift slightly?) keep them drifting slowly.
      case 'playing': this.playing(dt, input, t); break;
      case 'dying': dieT += dt; player anim; if done: lives>0 ? (player.reset, state ready 1.0 'READY!') : gameover(); break;
      case 'gameover': camera slow orbit; break;
      case 'paused': break;
      case 'menu': idle camera; break;
    }
    always: particles.update(dt); if playing/ready: pickups.update(dt, t, playerPos) (powerups appear even in ready? OK).
    hud update (score/hi/lives/wave/power) — only on change? just set each frame, it's cheap.
  }

  playing(dt, input, t) {
    const player = this.player;
    player.update(dt, input, this.bounds);
    // eat
    const pp = player.group.position;
    const eaten = this.pickups.eatAt(pp, 1.6, 1.9);
    for (pill hit) { score += 10 * wave? keep 10; if wave>1: 10*? keep 10; sfx.pill(); particles.burst(pill.position, 0xffe14d, 8, 5); player.eatPulse(); pickups.eatPill(mesh, pp);
      if (all pills eaten) this.nextWave(); }
    for (power hit) { score += 50; sfx.power(); startSuper(); particles.burst(...0xd24dff, 16, 8); pickups.eatPower(i, pp) }
    // super
    if (this.superT > 0) { this.superT -= dt; if (<=0) { ghosts.setFrightened(false); sfx.stopSuper(); ghostCombo = 0; } }
    // ghosts
    this.ghosts.update(dt, pp, player.vel, this.bounds, (g, scared) => {
      if (scared) {
        const pts = [100, 200, 400, 800][Math.min(3, this.ghostCombo++)];
        this.addScore(pts); sfx.ghost(); particles.burst(g.group.position, 0x66aaff, 18, 9);
        this.ghosts.respawn(g);
      } else {
        this.onPlayerHit();
      }
    });
    // pill check + powerup check in pickups update? I'll do it in the game above.
    // wave check: pickups.allPillsEaten()
  }

  onPlayerHit() {
    this.lives--; hud.lives; hud.flash(); sfx.hit();
    superT = 0; ghosts.setFrightened(false); sfx.stopSuper();
    this.state = 'dying'; this.stateT = 0;
    this.player.startDying();
  }

  startSuper() { this.superT = this.superDur; this.ghostCombo = 0; this.ghosts.setFrightened(true); sfx.startSuper(); hud.message('POWER! EAT GHOSTS!', 1800); }
  addScore(n) { score += n; if (score > hi) hi = score, localStorage set }
  gameover() { state='gameover'; sfx.gameOver(); hud.showOverlay('GAME OVER', `score ${score} — best ${hi}`, 'Play Again'); }
}
```
Ghost collision check happens inside GhostGroup.update: compute distance to the player; if < 2.35 (player r1 + ghost r~1.3): if frightened → onEatGhost(g, true) once (ensure state fly, not popped/hidden); else if invuln<=0 → onEatGhost(g, false). The callback signature (g, scared). But careful: multiple ghosts hit in the same frame → onPlayerHit twice; guard: in the game callback, if state !== 'playing' → ignore.

The camera rig in the game (or the player?). Put the camera in main? Better in the game.update:
```js
updateCamera(dt, t) {
  const p = this.player.group.position;
  const look = this.inputRef.look(); // need the input in the game: pass input to update.
  const dist = 9.5, upLift = 2.2;
  const camPos = tmp.set(p.x - look.x * dist, p.y - look.y * dist * 0.8 + upLift, p.z - look.z * dist);
  // keep camera inside bounds
  clamp to bounds - 1
  this.cam.position.lerp(camPos, 1 - Math.exp(-9 * dt));
  this.cam.lookAt(p.x + look.x * 8, p.y + look.y * 6 + 0.5, p.z + look.z * 8);
}
```
Menu state: a slow orbit around the center: angle = t*0.15, radius 40, y 12; lookAt the center.

**main.js**
```js
import * as THREE from 'three';
import { Game } from './game.js';
import { Hud } from './hud.js';
import { Sound } from './audio.js';
import { Input } from './input.js';

function createStarfield(scene, count) {...}
function createArena(scene, bounds) {...}

const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070f);
scene.fog = new THREE.Fog(0x05070f, 70, 240);
const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 600);
scene.add(new THREE.HemisphereLight(0x8fb3ff, 0x1a0f2e, 0.85));
const dir = new THREE.DirectionalLight(0xffffff, 1.6); dir.position.set(30, 50, 20); scene.add(dir);
createArena(scene); createStarfield(scene);
const hud = new Hud(); const sfx = new Sound(); const input = new Input(canvas);
const game = new Game({ scene, camera, renderer });
// overlay button wiring: hud.onStart(() => { sfx.unlock(); game.start(); canvas.requestPointerLock(); })
// unlock audio on any key/click: window once
input.onLockChange = (locked) => game.onLockChange(locked);
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  game.update(dt, input, now / 1000);
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
addEventListener('resize', () => { camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
// R to restart on gameover: game handles via key? input.keys — check R in game.update: if state is gameover && keys has KeyR → start.
```
Hud.onStart callback + a 'PAUSED' overlay with resume button. Let me define Hud API:
- hud.setOverlay({ title, sub, buttons: [{label, action}] })? Simpler: hud.showOverlay(title, sub, buttonLabel) returns; the game passes a callback via a hud.onAction handler that main sets. Let me do: the hud exposes showOverlay(title, sub, btnLabel), hideOverlay(); the canvas overlay button id 'overlay-btn'; the game sets this.onOverlayAction (a main-provided closure): main: document.getElementById('overlay-btn').onclick = () => { sfx.unlock(); game.handleOverlayAction(); }. game.handleOverlayAction: if menu/gameover → start(); if paused → resume.

Also Esc/pause: in game.onLockChange(locked): if (!locked && state==='playing') → pause (state='paused', showOverlay('PAUSED','click to resume', 'Resume')). If (locked && state==='paused') → resume. Also toggle with P key: check in update.

The ready state: show READY! via hud.message.

**Bounds constant:** export from game.js? Arena creation needs the same bounds: put `export const BOUNDS = { x: 45, y: 20, z: 45 };` in util.js. Use everywhere.

Starfield: BufferGeometry from a Float32Array of count*3; Points with PointsMaterial({color 0x9db8ff, size: 1.6, sizeAttenuation: true, transparent, opacity .85}); positions: random direction on a sphere with radius rand(150, 320). Also a second layer of orange dim stars.

The arena:
- Box shell: new THREE.Mesh(new THREE.BoxGeometry(2Bx, 2By, 2Bz), new THREE.MeshBasicMaterial({ color: 0x16204d, side: THREE.BackSide, transparent: true, opacity: 0.22 }));
- Edges: new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(...)), new THREE.LineBasicMaterial({ color: 0x3d5aff, transparent: true, opacity: 0.55 }));
- Floor grid: a GridHelper(90, 18, 0x2b3f8f, 0x18244f) at y = -20; material transparent opacity 0.5 — the GridHelper's material: gridHelper.material is an array? A single LineBasicMaterial with vertexColors; set .transparent/.opacity.

**index.html**
```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>PAC-3D // Fly & Devour</title>
<link rel="stylesheet" href="src/style.css"/>
<script type="importmap">
  { "imports": { "three": "https://unpkg.com/three@0.170.0/build/three.module.js" } }
</script>
</head>
<body>
<canvas id="game"></canvas>
<div id="hud">
  <div class="row top">
    <div class="stat">SCORE <span id="score">00000</span></div>
    <div class="stat">HI <span id="hi">00000</span></div>
    <div class="stat">WAVE <span id="wave">1</span></div>
    <div class="stat lives" id="lives">●●●</div>
  </div>
  <div id="power-wrap" class="hidden"><div id="power-fill"></div><span>POWER</span></div>
  <div id="msg"></div>
  <div id="controls">click: lock mouse · WASD/arrows fly · space up · shift down · W to eat · P pause</div>
  <div id="flash"></div>
</div>
<div id="overlay">
  <h1>PAC<span>·3D</span></h1>
  <p id="overlay-sub">Fly. Eat pills. Dodge 4 hunting ghosts.</p>
  <ul>...controls...</ul>
  <button id="overlay-btn">START</button>
</div>
<script type="module" src="src/main.js"></script>
</body>
</html>
```
The overlay covers the screen; hidden class toggles.

CSS: neon arcade styling.

Now — a careful review of the ghost frightened material and the eyes when frightened: eyesG visible; pupils are fine.

Another mechanic from the request: "a powerup that gives a limited super power to each the ghosts (they will turn into a blue flashing color and try to fly away from you)" — wait, re-reading: "add powerups that gives you limited super powers to each the ghosts (they will turn into...)". Interpretation: the powerup gives a limited-time super power that affects all ghosts: they turn blue, flash, and flee. That's classic Pac-Man. My design matches (10s limit, blue flash, flee). ✓ "multi colour ghosts" ✓ 4 colors.

Let me also double-check three r170 API details:
- `new THREE.WebGLRenderer({ canvas, antialias: true })` ✓
- `renderer.setPixelRatio` ✓
- HemisphereLight(sky, ground, intensity) ✓
- PointLight(color, intensity, distance, decay) ✓
- Sprite + SpriteMaterial({map, blending, depthWrite, transparent}) ✓
- CanvasTexture ✓ (colorSpace: default; a glow sprite is fine; set texture.colorSpace = THREE.SRGBColorSpace? For an additive glow it's fine either way.)
- GridHelper(size, divisions, color1, color2) ✓
- EdgesGeometry ✓
- SphereGeometry(r, ws, hs, phiStart, phiLength) ✓ (thetaStart/Length default 0..π)
- LatheGeometry(points, segments) ✓ (points in the XY plane, rotated around the Y axis) ✓ — lathe: "points to revolve, in the XY plane"? LatheGeometry revolves around the Y axis; the points should be in the XY plane with x≥0. ✓ (Vector2 x=radius, y=height) ✓.
- Fog ✓
- No need for `mathUtils`.
- Clock: I'll use the performance.now delta.
- Object3D.rotation order default 'XYZ' ✓.
- `scene.background = new THREE.Color(...)` ✓.
- Points material size with sizeAttenuation ✓.
- In r152+, `useLegacyLights` is false; light intensities: DirectionalLight 1.6 OK; Hemisphere 0.85 OK; the player's PointLight with decay 2 physical: intensity in candela; to illuminate a radius of ~15–30 units needs several hundred? At 10 units with decay², 100 cd → 1 lux… the renderer exposure default is 1, tone mapping default None. PointLight(color, 80, 35, 2): 20 units → 80/400 = 0.2 — subtle. Use 200? The player light is a minor accent; the hemisphere+directional carry the scene. I'll use 90 with distance 26. Fine — worst case it's subtle.
- MeshStandardMaterial emissive emissiveIntensity ✓.

Shadows off — fine.

**Verify the pac geometry phiStart**: SphereGeometry(1, 40, 24, 4.854, 4.0). φ goes from 4.854 to 8.854 (= 2π+2.571→ mod 2π = 2.571 = π/2 + … wait 8.854 - 6.283 = 2.571 rad ≈ 147°). The removed wedge: from 2.571 to 4.854? In the φ domain mod 2π: the existing sphere covers φ ∈ [4.854, 6.283] ∪ [0, 2.571]. Removed: [2.571, 4.854], center (2.571+4.854)/2 = 3.7125 rad. I need the center at φc = 3π/2 = 4.712 to get a mouth at -Z?? Contradiction! Let me recompute the desired φc.

Mouth direction: I want the center to be at the removed wedge where the horizontal direction is -Z. At a φ the horizontal direction is (x, z) = (-cosφ, sinφ) (from the vertex formula: x = -r cosφ sinθ, z = r sinφ sinθ; horizontal dir = (-cosφ, sinφ)). Want this ∝ (0, -1): -cosφ = 0 → φ = π/2 or 3π/2; sinφ = -1 → φ = 3π/2. So the removed wedge center must be φc = 3π/2 = 4.7124.

Removed wedge center = (phiStart + phiLength + (2π - phiLength)/2 … let me define: existing covers [phiStart, phiStart+phiLength]. Removed = [phiStart + phiLength, phiStart + 2π] (mod). Center (mod 2π) = phiStart + phiLength + (2π - phiLength)/2 = phiStart + π/2 + π = phiStart + 3π/2 (mod 2π).

I want: (phiStart + 3π/2) mod 2π = 3π/2 → phiStart ≡ 0 (mod 2π). So phiStart = 0, phiLength = 4.0 works! I overcomplicated earlier. With phiStart=0: existing covers [0, 4.0], removed [4.0, 2π], center (4.0+6.283)/2 = 5.1416?? That doesn't match the formula… formula: removed center = phiStart + 3π/2 = 4.712 ✓ (the mod of 4.0+6.283=10.283 is 4.0 → (10.283… wait, removed interval in the un-wrapped domain is [4.0, 6.283], center 5.1416; mod 2π that's 5.1416; but the formula gave 4.712. Discrepancy because (2π - phiLength)/2 = (6.283-4)/2 = 1.1415; center = phiStart + phiLength + 1.1415 = 4 + 1.1415 = 5.1415. And phiStart + 3π/2 = 4.712. I made an arithmetic error: phiStart + phiLength + (2π - phiLength)/2 = phiStart + (phiLength + 2π - phiLength)/2 = phiStart + π! Center = phiStart + π (mod 2π)!! Of course: the removed interval length is 2π - phiLength, center is phiStart + phiLength + (2π - phiLength)/2 = phiStart + π. So the removed wedge is always centered at phiStart + π.

I want the center = 3π/2 → phiStart = π/2 ✓ (matching my first calc!). With phiStart = π/2 (1.5708), phiLength = 4.0: existing [1.5708, 5.5708], removed [5.5708, 2π+1.5708] → center mod 2π = 1.5708 + π = 4.7124 = 3π/2 ✓✓.

So: `new THREE.SphereGeometry(1, 40, 24, Math.PI/2, 4.0)`. The mouth faces local -Z ✓. The mouth wedge angle = 2π - 4.0 = 2.283 rad = 130.7° (max opening at scaleX=1). Chomp scale 0.35..1.05.

At scaleX s, the effective mouth angle: face azimuths ±(130.7°/2)=±65.4° from -Z in the horizontal… wait, the removed wedge spans ±65.4° around -Z; after X scaling, face half-angle in the horizontal ≈ … the faces are at azimuth ±65.4°; X scale s: a face direction with horizontal angle β (measured from +X): new angle β' = atan2(z, s·x) = atan2(sinβ, s·cosβ). At β = -90°±65.4° → β₁=-24.6°, β₂=-155.4°. s=0.5: β₁' = atan2(sin-24.6, 0.5 cos-24.6) = atan2(-0.416, 0.454) = -42.4°; β₂' = atan2(-0.416, 0.5*(-0.907)) → atan2(-0.416, -0.454) = -137.6°. Mouth opening = 42.4+137.6-180 → |−42.4 − (−137.6)| = 95.2°. s=1: 42.4? opening = |−24.6+155.4| = 130.8 ✓. So s ∈ [0.35, 1.05] gives an opening of ~80°..138°. A good chomp range. Animate s = 0.7 + 0.35*(0.5+0.5 sin(chomp))? That's 0.35..1.05 ✓.

Eyes at local (±0.42, 0.55, -0.62): the head radius is 1 → the point (0.42, 0.55, 0.62) norm = sqrt(0.176+0.303+0.384)=sqrt(0.863)=0.929 — slightly inside the head; the eye r 0.24 pokes out ✓. With scaleX 0.35 the eye at x ±0.42 → ±0.147 (the eyes get closer — a squint while eating, acceptable/cute).

**Ghost scale**: geometry top ~1.48*1.15 = 1.7, max radius 0.96*1.15=1.10. Collision radius 1.2. Player r 1.0 (geometry 1). Eat distance: pill pickup 1.7 (pill r .34 + player 1.0 + margin); ghost 2.2.

**Wave speed up**: in GhostGroup, speedMul field set by the game: `this.speedMul = 1 + 0.08*(wave-1)` cap 1.7; in update: g.speed = g.baseSpeed * this.speedMul * (frightened? 0.62 : 1) * (lunging? 1.9 : 1).

Also initial invulnerability so a respawned player isn't instantly hit: in ghost.spawnAll and respawn: invuln 2.5; the game also gives the player a brief grace: player invuln 2s (game-side: hitGrace timer on player/ghost collision; the player mesh flashes via body material opacity? Player invulnerability: skip hit check, player flickers via body material transparent opacity oscillation. Keep: on player reset: this.grace = 2.0; in the game collision check: if grace>0 skip & flicker material (toggle visible of the body? use body.material transparent). Implement in the game.

**Pills-per-wave & next wave**: count pills remaining; when 0 → nextWave: re-place pills, ghost speedMul up, message 'WAVE n', state 'ready' 1.0 (player kept, ghosts continue drifting? during ready ghosts stay at position (no update) — simplest: continue updating ghosts in ready too but no hit. Actually keep ghost update running in ready too (drift away from the player? frightened false → chase a frozen player = they gather at the spawn — that's classic and a bit scary). Keep ghosts updated in 'ready' too but no hit. Player input frozen during ready (skip player.update; keep camera). OK.

Score: pill = 10; powerup = 50; ghost = 100*2^combo (100, 200, 400, 800 cap).

**Now input look smoothing**: input.update(dt) with a lerp lambda 14 — but pointer lock movement sets tYaw directly; a slight smoothing is fine.

**Pause key P**: in game.update: if input.keys has 'KeyP' (edge-triggered: track prevKeys) → toggle if playing/paused. Edge-trigger: keep this._prevP.

**R restart** on gameover: edge-trigger KeyR → start().

Also Enter to start on menu.

**hud.message(text, ms)**: set text, add class 'show', clearTimeout previous, if ms timeout → remove 'show'. CSS transition opacity.

**The power bar**: shown during super: width = superT/superDur.

Flash: a div with a red radial gradient overlay, class 'on' opacity 1 → 0 with a transition, remove the class after 40ms (transition 400ms).

Let me also think about the "READY!" flow: after reset: state 'ready', stateT 1.4. During ready, ghosts still updated (drifting/chasing), player frozen at spawn, camera at the rig. Then playing.

On player death (state 'dying'): the player spins and shrinks over 1.5s: in Player.update when dying: dieT; scale = max(0, 1 - dieT/1.4); rotation.y += 12dt; rotation.x += 9dt; when dieT≥1.4: done flag. Game: after done: if lives>0: player.reset(spawn (0,0,0)? use (0, 0, 0)); grace; state ready 1.2 'READY!'; else gameover.

Ghost spawnAll at start: 3s invulnerability so the player can orient.

I think the design is solid. Now — the `eatAt` function: the game does the distance check directly against the pickups arrays (simpler than pickups exposing it): pickups exposes pills (meshes) and powerups (groups with visible). Game:
```js
for (const m of this.pickups.pills) {
  if (m.visible && m.position.distanceToSquared(pp) < 1.7*1.7) this.eatPill(m);
}
for (const p of this.pickups.powerups) {
  if (p.g.visible && p.g.position.distanceToSquared(pp) < 2.0*2.0) this.eatPower(p);
}
```
eatPill: score, sfx, burst at m.position, player.eatPulse(), pickups.eatPill(m) → m.visible=false? Then respawn: place at a new random position immediately and keep visible → but the same-frame recheck? The loop continues but the position moved (if it's still within 1.7 of the player it re-eats the same frame — negligible; also the eatPill sets a brief 0.4s cooldown invisible state then re-places? simpler: m.visible=false then pickups.resamplePill(m, pp) sets a new position & visible=true, but ensure >4 distance from player (25 tries). Since it's far, no same-frame re-eat.
Wave check: count visible pills === 0 → nextWave.

Powerup eatPower: p.g.visible=false; p.timer = rand(8, 16); effects; startSuper.

pickups.update: pill material pulse; powerup: if visible: rotate, life -= dt, expire (visible=false, timer=rand(8,16)), blink in last 3s (visible = floor(t*8)%2). Else timer -= dt → spawn: position = random point at least 12 from the player (25 tries), life = 22, visible=true.

Also the starfield slow rotation in main or in the game: save the starfield in the scene and pass to the game? main: stars.rotation.y += dt*0.005 after render — needs a reference; do it in the game? Keep a small list of "ambient" objects in the game: game.ambient = [stars, arena?] the main's createArena returns an objects array. Simpler: main owns the ambient update:
```js
function frame(){ ...; stars.rotation.y += dt*0.004; game.update(...); renderer.render(); }
```
✓.

**Ghost-ghost separation:**
```js
for (let i = 0; i < n; i++) for (let j = i+1; j < n; j++) {
  a, b groups; if either hidden/popped continue;
  d = a.pos.distanceTo(b.pos); if (d < 2.8 && d > 0.001) { push = (a.pos - b.pos).normalize() * (2.8 - d) * 2.5; a.vel += push*dt? }
```
Add to velocity: a.vel.addScaledVector(dir, (2.8-d)*3*dt); b opposite. ✓

**Wall steal helper:**
```js
wallSteer(out, pos, B, m) {
  out.x += pos.x > B.x - m ? 1 : pos.x < -B.x + m ? -1 : 0;  // hmm sign: if near +x wall, steer -x
```
Careful: near the +x wall → steer negative x: `pos.x > B.x - m → out.x -= 1`. Near -x → out.x += 1. Same for y,z. Weight 1.2 (stronger than the chase ~1). Then normalize.

Flee mode: want = -toPlayer normalized + jitter + wallSteer*1.5.

**Frightened ghost cornering**: a wall clamp for ghosts too (a m=1.5 clamp, zero the velocity like the player) so they don't phase through the box when fleeing. ✓

**Lunge timing**: g.lungeCd -= dt; if mode lunge && !frightened: if (lungeCd <= 0) { g.lunging = 0.7; g.lungeCd = rand(3, 5); } if (g.lunging > 0) { g.lunging -= dt; speed *= 1.8; }

**Wander**: g.wanderT -= dt; if <=0 { g.wanderT = rand(0.5, 1.1); g.wanderDir.set(rand(-1,1), rand(-1,1), rand(-1,1)).normalize(); } target = position + playerPos*? target point = playerPos*1 + wanderDir*25 → dir = (target - pos).normalize() — biased toward the player with a large random offset. ✓

**Lead**: target = playerPos + playerVel*0.55.

**Chase**: straight.

All + wallSteer(1.0). Want normalized (if zero → keep current vel). targetVel = want * speed; g.vel.lerp(targetVel, 1 - exp(-3.0*dt)) (frightened: 2.2 sluggish). Position += vel*dt.

Ghost hit check in ghost update: if state fly && invuln<=0: d = pos.distanceTo(playerPos); if d < 2.3 → cb(g, this.frightened). If frightened → the game pops it (state 'popped') — do it in the callback: this.ghosts.popGhost(g): state='popped', stateT=0.4 (in update animate scale 0→? set to 1: scale = stateT/0.4 → shrinks; on end respawn). Guard double-pop: only if state==='fly'.

**pupil look target**: when frightened → a random jitter (panicked eyes): dir = a random unit vector that changes every 0.15s (save g.panicDir, g.panicT).

OK I also need a `tmp` vector utility: use a shared `const _v = new THREE.Vector3()` in the module — a careful reuse to avoid allocations.

Now let me think about the **HUD message z-index & pointer-events**: hud is pointer-events none; the overlay is auto.

**Start flow**: menu → button click: sfx.unlock(); game.start(); request pointer lock (must be from a user gesture ✓ the click).

Also handle the browser blocking pointer lock: the fallback drag-look: when not locked & dragging with the mouse button on the canvas: implement in Input: mousedown (button 0) on canvas while unlocked → drag: movementX from the previous mousemove. Add: track this.dragging; mousemove always: if locked → pointer-lock delta; else if dragging → treat movementX as an absolute delta (clientX diff). Compute: save last position; delta = e.clientX - lastX. Works for both. Keep.

Now, write style.css: dark, HUD in top-left etc. Let me draft:

```css
:root { --neon: #ffe14d; --cyan: #4de3ff; --bg: #05070f; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 100%; height: 100%; overflow: hidden; background: var(--bg); font-family: "Consolas", "Menlo", monospace; }
#game { position: fixed; inset: 0; width: 100%; height: 100%; display: block; }
#hud { position: fixed; inset: 0; pointer-events: none; color: #cfe2ff; text-shadow: 0 0 8px rgba(80,140,255,.7); user-select: none; }
.row.top { position: absolute; top: 14px; left: 18px; right: 18px; display: flex; gap: 26px; font-size: 18px; letter-spacing: 2px; }
.stat span { color: var(--neon); }
#lives { color: var(--neon); font-size: 20px; }
#power-wrap { position: absolute; top: 52px; left: 18px; width: 220px; height: 12px; border: 1px solid #9a5cff; background: rgba(30,10,60,.5); }
#power-fill { height: 100%; width: 100%; background: linear-gradient(90deg, #9a5cff, #ff4dff); box-shadow: 0 0 12px #b06aff; transition: width .1s linear; }
#power-wrap.hidden { display: none; }
#msg { position: absolute; top: 34%; width: 100%; text-align: center; font-size: 42px; letter-spacing: 6px; color: var(--neon); opacity: 0; transition: opacity .25s; }
#msg.show { opacity: 1; }
#controls { position: absolute; bottom: 12px; width: 100%; text-align: center; font-size: 12px; letter-spacing: 1px; color: #6f83b8; }
#flash { position: fixed; inset: 0; background: radial-gradient(ellipse at center, rgba(255,0,40,.25), rgba(255,0,40,.55)); opacity: 0; transition: opacity .45s; }
#flash.on { opacity: 1; transition: none; }
#overlay { position: fixed; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; background: rgba(4,6,15,.72); backdrop-filter: blur(3px); color: #eaf2ff; text-align: center; }
#overlay.hidden { display: none; }
#overlay h1 { font-size: 74px; letter-spacing: 10px; color: var(--neon); text-shadow: 0 0 24px rgba(255,225,77,.6); }
#overlay h1 span { color: var(--cyan); }
#overlay ul { list-style: none; font-size: 14px; line-height: 1.9; color: #9fb4e8; letter-spacing: 1px; }
#overlay button { pointer-events: auto; cursor: pointer; font: inherit; font-size: 20px; letter-spacing: 4px; padding: 12px 34px; color: #05070f; background: var(--neon); border: none; box-shadow: 0 0 24px rgba(255,225,77,.55); }
#overlay button:hover { background: #fff3a0; }
```
The flash trick: set 'on' (opacity 1, no transition), then force reflow, remove → transitions back to 0. In JS: el.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('on')));

Now the README:
```md
# PAC·3D

A 3D Pac-Man flight game in three.js. Fly a neon arena, eat yellow pills,
avoid four hunting ghosts, and grab power crystals to turn the tables —
ghosts flash blue and flee for 10s (eat them for combo points).

## Run
No build step; three.js loads from a CDN (internet needed on first load).

    python3 -m http.server 8000
# open http://localhost:8000
(needs a local server because ES modules are blocked on file://)

## Controls
- Mouse (click canvas to lock): look around
- W A S D / arrows: fly
- Space: up, Shift: down
- P: pause, R: restart after game over

## Play
- Eat pills (+10). Clear the arena to advance the wave (ghosts get faster).
- Power crystal: 10s of power — ghosts turn blue, flash and flee; eat them for 100/200/400/800.
- 3 lives. High score is saved in localStorage.
```

Good. Now — should I check network for the unpkg pin? If the user is offline it breaks, but there's no alternative without npm. Let me quickly check connectivity with a curl to unpkg (HEAD). Also node/npm availability for alternative serving. Run:
- `node -v 2>/dev/null; npm -v 2>/dev/null; python3 -V`
- `curl -sI --max-time 6 https://unpkg.com/three@0.170.0/build/three.module.js | head -5`

Then write the files. Then test: I can't run the browser here, but at least I can do a syntax check: run `node --check` on each JS file? node --check works for CommonJS; for ESM you need .mjs or package type module… `node --input-type=module --check < file`? There's `node --check file.mjs`. Trick: `node --input-type=module -e "await import('...')"` — but the import will fail (document undefined) — the syntax check is enough: copy to .mjs and node --check? `node --check` honors the extension for the module type: if the file ends in .mjs → parsed as ESM ✓. So: for f in src/*.js: cp f /tmp/x.mjs; node --check /tmp/x.mjs. If node isn't installed, skip (and rely on care).

Better: install three via npm in a scratch dir and import the module with node + a DOM shim? Overkill. The syntax check + careful code is enough. Actually — I could run a small smoke test in node with a minimal DOM stub? three.js module only loads WebGL at renderer creation; just importing 'three' in node works (no DOM needed for import). My modules import 'three' and define classes; the constructor touches the DOM (canvas). I can import all modules (syntax + import graph) in node with a DOM stub:
```js
// smoke.mjs
globalThis.window = { addEventListener(){}, AudioContext: undefined, pointerLockElement: undefined };
globalThis.document = { addEventListener(){}, createElement: () => ({ getContext: () => ({}), style:{} }), ... };
```
The modules at import time: input only in the constructor; audio also constructor; the meshes' makeGlowTexture is called in the Pickups constructor (document.createElement canvas, getContext '2d' returns an object with createRadialGradient → need a stub returning {addColorStop(){}}). The Player/Ghost constructors create meshes — pure three.js, OK in node. Game's constructor needs scene/camera — constructable in node (three works headless for scene graph ops). WebGLRenderer fails in node (needs a canvas) — so the smoke test: construct scene, camera (a PerspectiveCamera is fine), Player, GhostGroup, Pickups, Particles, Hud (DOM stubs for getElementById), Game (without a renderer) and run a few update() ticks with a fake input. That's a real logic smoke test! Let me do it — it'd catch most runtime errors (typos, bad API use in scene-graph code).

Fake input for the test: an object with keys Set, axis() → {x:1,y:0,z:1}, look() → a Vector3, update(dt){}, tYaw etc. Hud: getElementById returns a stub {textContent, classList {add,remove}, style, addEventListener? (the start button wiring is main, not hud) — the Hud's constructor is just byId calls. Provide a document.getElementById → element stub.

main.js's import would fail in node (WebGLRenderer at module top? I'll construct the renderer in the top-level main.js — the smoke test won't import main.js; it'll import the game.js chain + the other classes. main.js is the browser bootstrap; its syntax is still checked.

Let me write the smoke test in /tmp (not in the repo? A test file in the repo might be nice: `tools/smoke.mjs`? CLAUDE.md: don't create files unless needed… a smoke script is useful; but to keep the repo clean, put it in /tmp.)

The audio.js import in node: the Sound's class definition is fine; the constructor is OK. The game.js imports audio (class definition only) ✓.

The particles' constructor: only three ✓ (the scene parameter).

Pickups' constructor: makeGlowTexture → document.createElement('canvas') must return an object with getContext('2d') → the stub returns { createRadialGradient: () => ({ addColorStop(){} }), fillRect(){} , fillStyle: null }. CanvasTexture(c) — three's CanvasTexture accepts a canvas; it doesn't touch the context at construction (sets image). In node, three's CanvasTexture constructor: `super(image)` → Texture — no DOM calls? Texture's constructor sets .source etc. A Source with image — fine in node? three's Source constructor: `this.data = data; ...` no DOM. OK.

Game's constructor: localStorage! `localStorage.getItem` — node has no localStorage (node 20? Node 22+ has a global localStorage with the --localstorage-file flag? Not by default; Node 21/22: `experimental` — not present). Guard: `const hi = (typeof localStorage !== 'undefined' && localStorage.getItem('pac3d-hi')) || 0`. Wrap with try/catch. In the smoke: define globalThis.localStorage = { getItem: () => null, setItem(){} }.

performance.now() is in node ✓.

OK. Also `import * as THREE from 'three'` in node — three is an npm package; a scratch dir with `npm i three@0.170.0` for the node smoke test (needs network). If network is available (we'll verify), run: mkdir /tmp/pac-test && npm init -y && npm i three@0.170.0, copy src there? The test should import from the repo's src: run the smoke in a repo-adjacent tmp, with a symlink to node_modules: /tmp/pac-smoke/{node_modules (npm i three), smoke.mjs that imports '/home/ling/.../src/game.js'} — node resolves 'three' from the importer's path upward: /repo/src/game.js → look in /repo/src/node_modules, /repo/node_modules, … not /tmp. So place node_modules in the repo? I don't want to commit node_modules (gitignore? no .gitignore exists). Simpler: temporarily `npm i three` in the repo (the repo has no package.json) → creates repo/node_modules + package.json + lock — a bit dirty but useful? Actually it's fine: the repo gets a package.json that lists three as a dep, but… the game loads three from a CDN via the importmap, not node_modules — inconsistent.

Alternative: skip the runtime smoke test; only `node --check` the syntax + careful review. Hmm, a runtime smoke is much more valuable (catches the API typos that are the main risk). Compromise: copy the src files into /tmp/pac-smoke/, npm i three there, run the smoke importing ./src/*.js inside /tmp/pac-smoke. The src copy references the same relative imports ✓. The CDN vs node difference is irrelevant to the API (same version 0.170.0).

Let me verify the network first; if offline, `npm i` will fail → fallback to syntax-check only (does node exist? check).

Now let me also re-verify a few three.js r170 details I'm relying on:
1. `THREE.EdgesGeometry(new THREE.BoxGeometry(...))` ✓
2. `GridHelper` material: `gridHelper.material` is a LineBasicMaterial (vertexColors true). Setting transparent/opacity ✓.
3. Sprite scale ✓.
4. `PointsMaterial({ size, sizeAttenuation })` ✓.
5. `MeshStandardMaterial.emissive` is a Color ✓, `emissiveIntensity` ✓.
6. `Group.visible` ✓.
7. `Vector3.lerp` ✓, `addScaledVector` ✓, `crossVectors` ✓, `setScalar` ✓.
8. `SpriteMaterial` `blending: THREE.AdditiveBlending` ✓, `depthWrite: false` ✓.
9. CanvasTexture: set `t.colorSpace = THREE.SRGBColorSpace`? Default NoColorSpace → colors are a bit off (darker) — the renderer's outputColorSpace defaults to SRGB; if the texture's colorSpace is NoColorSpace, three treats the texture data as linear → it looks washed/dim. Set SRGBColorSpace for the glow canvas texture (a linear glow is OK either way). I'll set it.
10. r155+: `light.intensity` is physical: DirectionalLight 1.6, Hemisphere 0.85 are fine. PointLight: I'll use (0xffee88, 60, 26, 2).

One more: the player's PointLight as a child of the player group — the group's scale (the chomp scaleX) doesn't move the light (a separate child, position (0,0,0), scale is inherited? A child's position scales with the parent's scale: light at origin → unaffected ✓). Wait the body's scale.x is on the body mesh only (not the group) ✓ good, I'll scale the body not the group for the chomp. And on death: scale the group (all axes) ✓.

Eyes as children of the group (not the body) — they won't chomp; slight inconsistency, acceptable. Actually better: add the eyes as children of the body so they chomp with it? The eye positions (0.42,0.55,-0.62) scaled by body.scale.x (0.35) → the eyes squish inward during chomp — actually charming (a whole body chomp, like the original where the eyes move). In the classic 2D the eyes are inside the chomping body. I'll add the eyes as children of the body ✓. Then the body carries the eyes; the body geometry is the pac shape; the eyes are at local positions within radius 1 — with the wedge cut, is (±0.42, 0.55, -0.62) inside the solid? The solid covers existing φ [90°, 320°]… the eye at -Z (azimuth in φ: direction (x,z)=(0.

---

