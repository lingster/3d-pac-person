import * as THREE from 'three';

export type GamePhase = 'idle' | 'playing' | 'gameover';

export interface GameHud {
	score: number;
	best: number;
	lives: number;
	level: number;
	frightFrac: number;
	pillsLeft: number;
}

export interface GameCallbacks {
	onHud: (h: GameHud) => void;
	onPhase: (p: GamePhase) => void;
}

const WORLD_X = 55;
const WORLD_Z = 55;
const WORLD_Y_MIN = 2.5;
const WORLD_Y_MAX = 30;
const PLAYER_SPEED = 16;
const GHOST_BASE_SPEED = 11.5;
const FRIGHT_DURATION = 8;
const BEST_KEY = 'pac-3d-best';

const GHOST_COLORS = [0xff4757, 0xff7ab8, 0x4dd8ff, 0xff9f43];
const GHOST_SPAWNS = [
	new THREE.Vector3(24, 12, 24),
	new THREE.Vector3(-24, 12, 24),
	new THREE.Vector3(24, 12, -24),
	new THREE.Vector3(-24, 12, -24),
];

interface Obstacle {
	min: THREE.Vector3;
	max: THREE.Vector3;
}

function clampToRange(v: number, min: number, max: number) {
	return Math.max(min, Math.min(max, v));
}

function loadBest() {
	try {
		return Number(localStorage.getItem(BEST_KEY)) || 0;
	} catch {
		return 0;
	}
}

function saveBest(v: number) {
	try {
		localStorage.setItem(BEST_KEY, String(v));
	} catch {
		/* ignore */
	}
}

export class PacGame {
	private container: HTMLElement;
	private cb: GameCallbacks;
	private renderer: THREE.WebGLRenderer;
	private scene: THREE.Scene;
	private camera: THREE.PerspectiveCamera;
	private clock = new THREE.Clock();
	private raf = 0;
	private resizeObs: ResizeObserver;

	private player!: THREE.Group;
	private pacMesh!: THREE.Mesh;
	private pacMouths: THREE.SphereGeometry[] = [];
	private mouthIdx = 0;
	private mouthTimer = 0;
	private vel = new THREE.Vector3();
	private playerLight!: THREE.PointLight;

	private ghosts: {
		group: THREE.Group;
		bodyMat: THREE.MeshStandardMaterial;
		eyes: THREE.Mesh[];
		baseColor: THREE.Color;
		speed: number;
	}[] = [];

	private dots: THREE.InstancedMesh;
	private dotPos: THREE.Vector3[] = [];
	private dotAlive: boolean[] = [];
	private powers: { mesh: THREE.Mesh; pos: THREE.Vector3; alive: boolean }[] = [];
	private obstacles: Obstacle[] = [];

	private keys = new Set<string>();
	private phase: GamePhase = 'idle';
	private score = 0;
	private best = loadBest();
	private lives = 3;
	private level = 1;
	private frightT = 0;
	private frightMax = FRIGHT_DURATION;
	private invulnT = 0;
	private elapsed = 0;
	private lastHud = '';
	private audio: AudioContext | null = null;
	private dummy = new THREE.Object3D();

	constructor(container: HTMLElement, cb: GameCallbacks) {
		this.container = container;
		this.cb = cb;

		this.renderer = new THREE.WebGLRenderer({ antialias: true });
		this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
		this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
		this.renderer.toneMappingExposure = 1.15;
		const canvas = this.renderer.domElement;
		canvas.style.width = '100%';
		canvas.style.height = '100%';
		canvas.style.display = 'block';
		container.appendChild(canvas);

		this.scene = new THREE.Scene();
		this.scene.fog = new THREE.Fog(0x05060f, 70, 220);

		this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);
		this.camera.position.set(0, 26, 70);

		this.buildEnvironment();
		this.player = this.buildPlayer();
		this.scene.add(this.player);
		for (let i = 0; i < 4; i++) this.scene.add(this.buildGhost(i));

		this.dots = new THREE.InstancedMesh(
			new THREE.SphereGeometry(0.34, 10, 8),
			new THREE.MeshStandardMaterial({
				color: 0xffd93b,
				emissive: 0xffc400,
				emissiveIntensity: 0.7,
			}),
			1024,
		);
		this.scene.add(this.dots);
		this.spawnPills();

		window.addEventListener('keydown', this.onKeyDown);
		window.addEventListener('keyup', this.onKeyUp);
		this.resizeObs = new ResizeObserver(() => this.resize());
		this.resizeObs.observe(container);
		this.resize();

		this.clock.start();
		this.loop();
	}

	/* ---- scene ---- */

	private buildEnvironment() {
		this.scene.add(new THREE.AmbientLight(0x5566aa, 0.9));
		const sun = new THREE.DirectionalLight(0xffffff, 1.1);
		sun.position.set(30, 60, 20);
		this.scene.add(sun);
		const centerGlow = new THREE.PointLight(0x3d5afe, 30, 120);
		centerGlow.position.set(0, 24, 0);
		this.scene.add(centerGlow);

		const floor = new THREE.Mesh(
			new THREE.PlaneGeometry(300, 300),
			new THREE.MeshStandardMaterial({ color: 0x04050d, roughness: 0.9, metalness: 0.2 }),
		);
		floor.rotation.x = -Math.PI / 2;
		this.scene.add(floor);
		const grid = new THREE.GridHelper(220, 55, 0x2a3a7f, 0x131c40);
		grid.position.y = 0.02;
		this.scene.add(grid);

		const starGeo = new THREE.BufferGeometry();
		const starPos = new Float32Array(600 * 3);
		for (let i = 0; i < 600; i++) {
			const r = 110 + Math.random() * 120;
			const a = Math.random() * Math.PI * 2;
			const y = Math.random() * 140 - 10;
			starPos[i * 3] = Math.cos(a) * r;
			starPos[i * 3 + 1] = y;
			starPos[i * 3 + 2] = Math.sin(a) * r;
		}
		starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
		const stars = new THREE.Points(
			starGeo,
			new THREE.PointsMaterial({ color: 0x9db4ff, size: 0.7, sizeAttenuation: true, transparent: true, opacity: 0.8 }),
		);
		this.scene.add(stars);

		const rng = (a: number, b: number) => a + Math.random() * (b - a);
		let guard = 0;
		while (this.obstacles.length < 14 && guard++ < 400) {
			const x = rng(-46, 46);
			const z = rng(-46, 46);
			if (Math.abs(x) < 10 && Math.abs(z) < 10) continue;
			if (this.obstacles.some((o) => Math.hypot((o.min.x + o.max.x) / 2 - x, (o.min.z + o.max.z) / 2 - z) < 11)) continue;
			const w = rng(2.6, 5);
			const d = rng(2.6, 5);
			const h = rng(6, 22);
			this.obstacles.push({
				min: new THREE.Vector3(x - w / 2, 0, z - d / 2),
				max: new THREE.Vector3(x + w / 2, h, z + d / 2),
			});
			const box = new THREE.Mesh(
				new THREE.BoxGeometry(w, h, d),
				new THREE.MeshStandardMaterial({ color: 0x0c1330, roughness: 0.5, metalness: 0.4, emissive: 0x0a1140, emissiveIntensity: 0.6 }),
			);
			box.position.set(x, h / 2, z);
			const edges = new THREE.LineSegments(
				new THREE.EdgesGeometry(box.geometry as THREE.BoxGeometry),
				new THREE.LineBasicMaterial({ color: 0x3d5afe, transparent: true, opacity: 0.7 }),
			);
			edges.position.copy(box.position);
			this.scene.add(box, edges);
		}
	}

	private pushOut(pos: THREE.Vector3, radius: number) {
		for (const o of this.obstacles) {
			const minX = o.min.x - radius;
			const maxX = o.max.x + radius;
			const minY = o.min.y - radius;
			const maxY = o.max.y + radius;
			const minZ = o.min.z - radius;
			const maxZ = o.max.z + radius;
			if (pos.x > minX && pos.x < maxX && pos.y > minY && pos.y < maxY && pos.z > minZ && pos.z < maxZ) {
				const pxl = pos.x - minX;
				const pxr = maxX - pos.x;
				const pyl = pos.y - minY;
				const pyr = maxY - pos.y;
				const pzl = pos.z - minZ;
				const pzr = maxZ - pos.z;
				const m = Math.min(pxl, pxr, pyl, pyr, pzl, pzr);
				if (m === pyl) pos.y = minY;
				else if (m === pyr) pos.y = maxY;
				else if (m === pxl) pos.x = minX;
				else if (m === pxr) pos.x = maxX;
				else if (m === pzl) pos.z = minZ;
				else pos.z = maxZ;
			}
		}
		pos.x = clampToRange(pos.x, -WORLD_X, WORLD_X);
		pos.y = clampToRange(pos.y, WORLD_Y_MIN, WORLD_Y_MAX);
		pos.z = clampToRange(pos.z, -WORLD_Z, WORLD_Z);
	}

	private buildPlayer(): THREE.Group {
		const g = new THREE.Group();
		const r = 0.85;
		this.pacMouths = [0.25, 0.85, 1.35, 0.85].map((open) =>
			new THREE.SphereGeometry(r, 28, 18, -open / 2, Math.PI * 2 - open, 0, Math.PI),
		);
		const mat = new THREE.MeshStandardMaterial({
			color: 0xffd93b,
			emissive: 0xffa000,
			emissiveIntensity: 0.35,
			roughness: 0.35,
		});
		this.pacMesh = new THREE.Mesh(this.pacMouths[0], mat);
		g.add(this.pacMesh);

		const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
		const pupilMat = new THREE.MeshStandardMaterial({ color: 0x131538 });
		for (const side of [-1, 1]) {
			const eye = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), eyeMat);
			eye.position.set(-0.42, 0.32, side * 0.34);
			const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), pupilMat);
			pupil.position.set(-0.56, 0.34, side * 0.34);
			g.add(eye, pupil);
		}
		this.playerLight = new THREE.PointLight(0xffd93b, 40, 30);
		g.add(this.playerLight);
		g.position.set(0, 8, 0);
		return g;
	}

	private makeGhostGeometry() {
		const pts: THREE.Vector2[] = [
			new THREE.Vector2(0.02, 0.18),
			new THREE.Vector2(0.26, 0.02),
			new THREE.Vector2(0.5, 0.2),
			new THREE.Vector2(0.72, 0.02),
			new THREE.Vector2(0.8, 0.4),
			new THREE.Vector2(0.74, 0.95),
			new THREE.Vector2(0.48, 1.35),
			new THREE.Vector2(0.02, 1.55),
		];
		return new THREE.LatheGeometry(pts, 24);
	}

	private buildGhost(i: number): THREE.Group {
		const g = new THREE.Group();
		const baseColor = new THREE.Color(GHOST_COLORS[i]);
		const bodyMat = new THREE.MeshStandardMaterial({
			color: baseColor,
			emissive: baseColor,
			emissiveIntensity: 0.4,
			roughness: 0.4,
		});
		const body = new THREE.Mesh(this.makeGhostGeometry(), bodyMat);
		body.scale.setScalar(1.15);
		g.add(body);

		const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
		const pupilMat = new THREE.MeshStandardMaterial({ color: 0x131538 });
		const eyes: THREE.Mesh[] = [];
		for (const side of [-1, 1]) {
			const eye = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), eyeMat);
			eye.position.set(-0.5, 1.05, side * 0.32);
			const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), pupilMat);
			pupil.position.set(-0.66, 1.02, side * 0.3);
			eyes.push(pupil);
			g.add(eye, pupil);
		}
		g.position.copy(GHOST_SPAWNS[i]);
		this.ghosts.push({
			group: g,
			bodyMat,
			eyes,
			baseColor,
			speed: GHOST_BASE_SPEED * [1, 0.92, 1.05, 0.86][i],
		});
		return g;
	}

	private spawnPills() {
		this.dotPos = [];
		this.dotAlive = [];
		this.powers = [];
		const step = 6.6;
		const ys = [6, 15, 24];
		const powerIdx: number[] = [];
		for (let xi = 0; xi <= 16; xi++) {
			for (let zi = 0; zi <= 16; zi++) {
				for (let yi = 0; yi < ys.length; yi++) {
					const p = new THREE.Vector3(xi * step - 52.8, ys[yi], zi * step - 52.8);
					p.x = clampToRange(p.x, -WORLD_X + 3, WORLD_X - 3);
					p.z = clampToRange(p.z, -WORLD_Z + 3, WORLD_Z - 3);
					let blocked = false;
					for (const o of this.obstacles) {
						if (
							p.x > o.min.x - 1.8 && p.x < o.max.x + 1.8 &&
							p.y > o.min.y - 1.8 && p.y < o.max.y + 1.8 &&
							p.z > o.min.z - 1.8 && p.z < o.max.z + 1.8
						) {
							blocked = true;
							break;
						}
					}
					if (blocked) continue;
					this.dotPos.push(p);
					this.dotAlive.push(true);
					if (Math.random() < 0.008) powerIdx.push(this.dotPos.length - 1);
				}
			}
		}
		if (powerIdx.length < 5) {
			for (let i = 0; powerIdx.length < 6 && i < this.dotPos.length; i++) {
				if (Math.random() < 0.01 && !powerIdx.includes(i)) powerIdx.push(i);
			}
		}
		this.dots.count = this.dotPos.length;
		powerIdx.forEach((di, pi) => (this.dotAlive[di] = false));
		const powerMat = new THREE.MeshStandardMaterial({
			color: 0x4dd8ff,
			emissive: 0x4dd8ff,
			emissiveIntensity: 1,
			roughness: 0.2,
		});
		for (const di of powerIdx) {
			const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), powerMat.clone());
			mesh.position.copy(this.dotPos[di]);
			this.scene.add(mesh);
			this.powers.push({ mesh, pos: this.dotPos[di], alive: true });
		}
		this.writeDotMatrix();
	}

	private writeDotMatrix(idx?: number) {
		const write = (i: number) => {
			this.dummy.position.copy(this.dotPos[i]);
			this.dummy.scale.setScalar(this.dotAlive[i] ? 1 : 0.0001);
			this.dummy.updateMatrix();
			this.dots.setMatrixAt(i, this.dummy.matrix);
		};
		if (idx !== undefined) write(idx);
		else for (let i = 0; i < this.dotPos.length; i++) write(i);
		this.dots.instanceMatrix.needsUpdate = true;
	}

	/* ---- audio ---- */

	private beep(freq: number, endFreq: number, dur: number, type: OscillatorType, vol = 0.12) {
		if (!this.audio) return;
		try {
			const t0 = this.audio.currentTime;
			const osc = this.audio.createOscillator();
			const gain = this.audio.createGain();
			osc.type = type;
			osc.frequency.setValueAtTime(freq, t0);
			osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t0 + dur);
			gain.gain.setValueAtTime(vol, t0);
			gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
			osc.connect(gain).connect(this.audio.destination);
			osc.start(t0);
			osc.stop(t0 + dur + 0.02);
		} catch {
			/* ignore */
		}
	}

	private ensureAudio() {
		if (!this.audio) {
			try {
				this.audio = new AudioContext();
			} catch {
				this.audio = null;
			}
		}
		this.audio?.resume().catch(() => {});
	}

	/* ---- public API ---- */

	start() {
		this.ensureAudio();
		this.score = 0;
		this.lives = 3;
		this.level = 1;
		this.frightT = 0;
		this.invulnT = 2;
		this.player.position.set(0, 8, 0);
		this.vel.set(0, 0, 0);
		for (let i = 0; i < this.ghosts.length; i++) {
			this.ghosts[i].group.position.copy(GHOST_SPAWNS[i]);
			this.ghosts[i].speed = GHOST_BASE_SPEED * [1, 0.92, 1.05, 0.86][i] * (1 + (this.level - 1) * 0.12);
		}
		this.spawnPills();
		this.setPhase('playing');
		this.pushHud(true);
	}

	dispose() {
		cancelAnimationFrame(this.raf);
		window.removeEventListener('keydown', this.onKeyDown);
		window.removeEventListener('keyup', this.onKeyUp);
		this.resizeObs.disconnect();
		this.audio?.close().catch(() => {});
		this.scene.traverse((o) => {
			const m = o as THREE.Mesh;
			if (m.geometry) m.geometry.dispose();
			const mat = (m as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
			if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
			else mat?.dispose();
		});
		for (const gm of this.pacMouths) gm.dispose();
		this.renderer.dispose();
		if (this.renderer.domElement.parentElement === this.container) {
			this.container.removeChild(this.renderer.domElement);
		}
	}

	private setPhase(p: GamePhase) {
		this.phase = p;
		if (p === 'gameover' && this.score > this.best) {
			this.best = this.score;
			saveBest(this.best);
		}
		this.cb.onPhase(p);
		this.pushHud(true);
	}

	private pushHud(force = false) {
		const hud: GameHud = {
			score: this.score,
			best: this.best,
			lives: this.lives,
			level: this.level,
			frightFrac: this.frightT > 0 ? this.frightT / this.frightMax : 0,
			pillsLeft: this.dotAlive.filter(Boolean).length + this.powers.filter((p) => p.alive).length,
		};
		const key = `${hud.score}|${hud.lives}|${hud.level}|${hud.frightFrac.toFixed(2)}|${hud.pillsLeft}|${hud.best}`;
		if (force || key !== this.lastHud) {
			this.lastHud = key;
			this.cb.onHud(hud);
		}
	}

	/* ---- input ---- */

	private onKeyDown = (e: KeyboardEvent) => {
		if (this.phase !== 'playing') return;
		const c = e.code;
		if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(c)) {
			e.preventDefault();
		}
		this.keys.add(c);
	};

	private onKeyUp = (e: KeyboardEvent) => {
		this.keys.delete(e.code);
	};

	/* ---- update ---- */

	private loop = () => {
		this.raf = requestAnimationFrame(this.loop);
		const dt = Math.min(this.clock.getDelta(), 0.035);
		this.elapsed += dt;

		if (this.phase === 'playing') this.updatePlaying(dt);
		else this.updateAttract(dt);

		for (const p of this.powers) {
			if (!p.alive) continue;
			const s = 1 + 0.25 * Math.sin(this.elapsed * 4 + p.pos.x);
			p.mesh.scale.setScalar(s);
			p.mesh.rotation.y += dt * 1.5;
		}

		this.renderer.render(this.scene, this.camera);
	};

	private updateAttract(dt: number) {
		const t = this.elapsed;
		this.player.position.set(Math.cos(t * 0.5) * 20, 10 + Math.sin(t * 0.8) * 4, Math.sin(t * 0.5) * 20);
		this.facePlayer(this.player.position, this.vel.set(0, 0, 1).normalize());
		this.pacMesh.geometry = this.pacMouths[this.mouthIdx];
		this.ghosts.forEach((gh, i) => {
			const a = t * 0.6 + (i * Math.PI) / 2;
			gh.group.position.set(Math.cos(a) * 30, 14 + Math.sin(t * 0.9 + i) * 5, Math.sin(a) * 30);
			gh.group.rotation.y = -a + Math.PI / 2;
		});
		const ca = t * 0.07;
		this.camera.position.set(Math.sin(ca) * 85, 30 + Math.sin(t * 0.1) * 4, Math.cos(ca) * 85);
		this.camera.lookAt(0, 10, 0);
	}

	private updatePlaying(dt: number) {
		const input = new THREE.Vector3();
		if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) input.x -= 1;
		if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) input.x += 1;
		if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) input.z -= 1;
		if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) input.z += 1;
		if (this.keys.has('Space') || this.keys.has('KeyR')) input.y += 1;
		if (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.keys.has('KeyF')) input.y -= 1;
		if (input.lengthSq() > 0) input.normalize();

		this.vel.addScaledVector(input, PLAYER_SPEED * Math.min(1, dt * 6));
		const sp = this.vel.length();
		if (sp > PLAYER_SPEED) this.vel.multiplyScalar(PLAYER_SPEED / sp);
		this.player.position.addScaledVector(this.vel, dt);
		this.pushOut(this.player.position, 1.0);
		const dir = sp > 0.5 ? this.vel.clone().normalize() : new THREE.Vector3(0, 0, -1);
		this.facePlayer(this.player.position, dir);

		this.mouthTimer += dt * (sp > 1 ? 9 : 4);
		if (this.mouthTimer >= 1) {
			this.mouthTimer = 0;
			this.mouthIdx = (this.mouthIdx + 1) % this.pacMouths.length;
			this.pacMesh.geometry = this.pacMouths[this.mouthIdx];
		}

		if (this.invulnT > 0) {
			this.invulnT -= dt;
			this.pacMesh.visible = Math.sin(this.elapsed * 25) > -0.4;
		} else {
			this.pacMesh.visible = true;
		}

		if (this.frightT > 0) this.frightT = Math.max(0, this.frightT - dt);
		const fright = this.frightT > 0;

		const tmp = new THREE.Vector3();
		for (let i = 0; i < this.ghosts.length; i++) {
			const gh = this.ghosts[i];
			const pos = gh.group.position;
			const desired = new THREE.Vector3().copy(this.player.position).sub(pos);
			if (fright) {
				desired.multiplyScalar(-1);
				desired.x += Math.sin(this.elapsed * 3 + i * 2) * 2;
				desired.z += Math.cos(this.elapsed * 2.6 + i * 3) * 2;
			}
			desired.normalize();
			for (const o of this.obstacles) {
				const cx = clampToRange(pos.x, o.min.x, o.max.x);
				const cy = clampToRange(pos.y, o.min.y, o.max.y);
				const cz = clampToRange(pos.z, o.min.z, o.max.z);
				tmp.copy(pos).set(pos.x - cx, pos.y - cy, pos.z - cz);
				if (tmp.lengthSq() > 0.0001 && tmp.length() < 7) {
					tmp.normalize().multiplyScalar(7 - tmp.length());
					desired.addScaledVector(tmp, 1.2);
				}
			}
			for (let j = 0; j < this.ghosts.length; j++) {
				if (j === i) continue;
				tmp.copy(pos).sub(this.ghosts[j].group.position);
				if (tmp.length() < 1.8 && tmp.lengthSq() > 0.0001) desired.addScaledVector(tmp.normalize(), 2);
			}
			desired.normalize();
			const spd = gh.speed * (fright ? 1.05 : 1 + (this.level - 1) * 0.15) * (this.frightT < 1 && fright ? 2.2 : 1);
			pos.addScaledVector(desired, spd * dt);
			this.pushOut(pos, 1.0);
			gh.group.rotation.y = Math.atan2(desired.z, -desired.x);
			const wob = 1 + Math.sin(this.elapsed * 8 + i) * 0.04;
			gh.group.scale.set(wob, wob, wob);

			if (fright) {
				const flash = Math.sin(this.elapsed * (this.frightT < 2 ? 20 : 10)) > 0;
				gh.bodyMat.color.set(flash ? 0xe8ecff : 0x2244ee);
				gh.bodyMat.emissive.set(flash ? 0xe8ecff : 0x2244ee);
				gh.bodyMat.emissiveIntensity = 0.8;
			} else {
				gh.bodyMat.color.copy(gh.baseColor);
				gh.bodyMat.emissive.copy(gh.baseColor);
				gh.bodyMat.emissiveIntensity = 0.4;
			}
		}

		/* eating */
		const pp = this.player.position;
		for (let i = 0; i < this.dotPos.length; i++) {
			if (this.dotAlive[i] && this.dotPos[i].distanceToSquared(pp) < 1.69) {
				this.dotAlive[i] = false;
				this.writeDotMatrix(i);
				this.score += 10;
				this.beep(620 + (i % 7) * 30, 780, 0.07, 'square', 0.06);
			}
		}
		for (const p of this.powers) {
			if (p.alive && p.pos.distanceToSquared(pp) < 2.6) {
				p.alive = false;
				p.mesh.visible = false;
				this.score += 50;
				this.frightMax = Math.max(4.5, FRIGHT_DURATION - (this.level - 1) * 0.6);
				this.frightT = this.frightMax;
				this.beep(220, 990, 0.35, 'sawtooth', 0.15);
			}
		}

		/* ghost collisions */
		for (let i = 0; i < this.ghosts.length; i++) {
			const gh = this.ghosts[i];
			if (gh.group.position.distanceToSquared(pp) < 2.6) {
				if (fright) {
					this.score += 200;
					gh.group.position.copy(GHOST_SPAWNS[(i + 2) % 4]);
					this.beep(880, 160, 0.4, 'triangle', 0.16);
				} else if (this.invulnT <= 0) {
					this.loseLife();
					break;
				}
			}
		}

		/* level up */
		const left = this.dotAlive.filter(Boolean).length + this.powers.filter((p) => p.alive).length;
		if (left === 0) {
			this.level += 1;
			this.invulnT = 2;
			for (let i = 0; i < this.ghosts.length; i++) {
				this.ghosts[i].group.position.copy(GHOST_SPAWNS[i]);
				this.ghosts[i].speed = GHOST_BASE_SPEED * [1, 0.92, 1.05, 0.86][i] * (1 + (this.level - 1) * 0.12);
			}
			this.spawnPills();
			this.beep(440, 1320, 0.5, 'square', 0.12);
		}

		/* camera follow */
		const camTarget = new THREE.Vector3()
			.copy(pp)
			.addScaledVector(dir, -11)
			.add(new THREE.Vector3(0, 5, 0));
		camTarget.y = Math.max(camTarget.y, 3.5);
		this.camera.position.lerp(camTarget, Math.min(1, dt * 4));
		this.camera.lookAt(pp);

		this.pushHud();
	}

	private facePlayer(pos: THREE.Vector3, dir: THREE.Vector3) {
		this.player.position.copy(pos);
		this.player.rotation.y = Math.atan2(dir.z, -dir.x);
	}

	private loseLife() {
		this.lives -= 1;
		this.beep(440, 55, 0.7, 'sawtooth', 0.2);
		this.frightT = 0;
		this.player.position.set(0, 8, 0);
		this.vel.set(0, 0, 0);
		for (let i = 0; i < this.ghosts.length; i++) this.ghosts[i].group.position.copy(GHOST_SPAWNS[i]);
		if (this.lives <= 0) {
			this.setPhase('gameover');
		} else {
			this.invulnT = 2;
			this.pushHud(true);
		}
	}

	private resize() {
		const w = this.container.clientWidth || 1;
		const h = this.container.clientHeight || 1;
		this.renderer.setSize(w, h, false);
		this.camera.aspect = w / h;
		this.camera.updateProjectionMatrix();
	}
}
