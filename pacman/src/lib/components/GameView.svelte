<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { PacGame, type GameHud, type GamePhase } from '$lib/game/engine';

	let { onLaunch, onPhaseChange }: {
		onLaunch: (fn: () => void) => void;
		onPhaseChange: (p: GamePhase) => void;
	} = $props();
	let phase = $state<GamePhase>('idle');
	let hud = $state<GameHud>({ score: 0, best: 0, lives: 3, level: 1, frightFrac: 0, pillsLeft: 0 });
	let container = $state<HTMLDivElement | null>(null);
	let game: PacGame | undefined;

	onMount(() => {
		if (!container) return;
		const instance = new PacGame(container, {
			onHud: (h) => (hud = h),
			onPhase: (p) => {
				phase = p;
				onPhaseChange(p);
			},
		});
		game = instance;
		onLaunch(() => instance.start());
	});

	onDestroy(() => game?.dispose());

	function startGame() {
		game?.start();
	}
</script>

<div class="game" role="application" aria-label="3D Pacman game">
	<div class="canvas-wrap" bind:this={container}></div>

	<div class="hud">
		<span class="score">SCORE&nbsp;<b>{String(hud.score).padStart(6, '0')}</b></span>
		<span class="level">LVL&nbsp;<b>{hud.level}</b></span>
		<span class="lives" aria-label="{hud.lives} lives">{#each Array(hud.lives) as _, i ("life-" + i)}<i class="life"></i>{/each}</span>
		<span class="pills">PILLS&nbsp;<b>{hud.pillsLeft}</b></span>
	</div>

	<div class="fright-track" class:active={hud.frightFrac > 0} aria-hidden="true">
		<i style="transform: translateX(-50%) scaleX({hud.frightFrac})"></i>
	</div>

	{#if phase === 'idle'}
		<div class="overlay">
			<p class="ov-title">GET READY</p>
			<p class="ov-sub">
				fly with <b>W A S D</b> / arrows &nbsp;·&nbsp; <b>SPACE</b> up &nbsp;·&nbsp; <b>SHIFT</b> down
			</p>
			<p class="ov-sub dim">
				gobble the yellow pills · grab a cyan power orb to send the ghosts scattering
			</p>
			<button class="ov-btn" onclick={startGame}>▶ LAUNCH</button>
		</div>
	{:else if phase === 'gameover'}
		<div class="overlay">
			<p class="ov-title red">GAME OVER</p>
			<p class="ov-sub">final score <b>{hud.score}</b>{#if hud.score >= hud.best && hud.score > 0} · new hi-score!{/if}</p>
			<button class="ov-btn" onclick={startGame}>↻ PLAY AGAIN</button>
		</div>
	{/if}
</div>

<style>
	.game {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 9;
		border: 1px solid var(--line);
		border-radius: 14px;
		overflow: hidden;
		background: #04050d;
		box-shadow:
			0 0 0 1px rgba(77, 216, 255, 0.08),
			0 24px 70px rgba(3, 5, 20, 0.8),
			0 0 60px rgba(61, 90, 254, 0.15);
	}

	.canvas-wrap {
		position: absolute;
		inset: 0;
	}

	.hud {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		display: flex;
		gap: 22px;
		align-items: center;
		justify-content: space-between;
		padding: 10px 16px;
		font-size: 11px;
		letter-spacing: 0.18em;
		color: var(--muted);
		pointer-events: none;
		text-shadow: 0 0 10px rgba(0, 0, 0, 0.8);
	}

	.hud b {
		color: var(--yellow);
		font-weight: 400;
	}

	.lives {
		display: inline-flex;
		gap: 5px;
	}

	.life {
		display: inline-block;
		width: 11px;
		height: 11px;
		border-radius: 50%;
		background: var(--yellow);
		box-shadow: 0 0 9px rgba(255, 217, 59, 0.6);
	}

	.fright-track {
		position: absolute;
		top: 34px;
		left: 16px;
		right: 16px;
		height: 4px;
		border-radius: 2px;
		background: rgba(77, 216, 255, 0.12);
		overflow: hidden;
		opacity: 0;
		transition: opacity 0.25s ease;
		pointer-events: none;
	}

	.fright-track.active {
		opacity: 1;
	}

	.fright-track i {
		position: absolute;
		inset: 0;
		left: 50%;
		background: linear-gradient(90deg, var(--cyan), #7df9ff);
		box-shadow: 0 0 12px rgba(77, 216, 255, 0.9);
		transform-origin: left center;
	}

	.overlay {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		gap: 14px;
		text-align: center;
		background: radial-gradient(80% 80% at 50% 45%, rgba(5, 6, 15, 0.35), rgba(5, 6, 15, 0.78));
		backdrop-filter: blur(2px);
	}

	.ov-title {
		margin: 0;
		font-size: clamp(1.6rem, 4.5vw, 2.6rem);
		letter-spacing: 0.3em;
		color: var(--yellow);
		text-shadow: 0 0 24px rgba(255, 217, 59, 0.55);
	}

	.ov-title.red {
		color: var(--red);
		text-shadow: 0 0 24px rgba(255, 71, 87, 0.55);
	}

	.ov-sub {
		margin: 0;
		font-size: 12.5px;
		letter-spacing: 0.12em;
		color: var(--muted);
	}

	.ov-sub b {
		color: var(--text);
		font-weight: 400;
	}

	.ov-sub.dim {
		opacity: 0.7;
		font-size: 11.5px;
	}

	.ov-btn {
		margin-top: 10px;
		font: inherit;
		font-size: 14px;
		font-weight: 700;
		letter-spacing: 0.2em;
		padding: 13px 36px;
		border: 0;
		border-radius: 10px;
		background: var(--yellow);
		color: #14102e;
		cursor: pointer;
		box-shadow:
			0 5px 0 #8a6d00,
			0 0 28px rgba(255, 217, 59, 0.45);
		transition:
			transform 0.12s ease,
			box-shadow 0.12s ease;
	}

	.ov-btn:hover {
		transform: translateY(-2px);
		box-shadow:
			0 7px 0 #8a6d00,
			0 0 40px rgba(255, 217, 59, 0.6);
	}

	.ov-btn:active {
		transform: translateY(2px);
		box-shadow:
			0 1px 0 #8a6d00,
			0 0 18px rgba(255, 217, 59, 0.4);
	}

	@media (max-width: 640px) {
		.game {
			aspect-ratio: 4 / 3;
		}

		.hud {
			gap: 10px;
			font-size: 10px;
		}

		.pills {
			display: none;
		}
	}
</style>
