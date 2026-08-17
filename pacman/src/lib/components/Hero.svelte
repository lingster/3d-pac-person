<script lang="ts">
	import GameView from './GameView.svelte';
	import type { GamePhase } from '$lib/game/engine';

	let launch = $state<(() => void) | undefined>(undefined);
	let phase = $state<GamePhase>('idle');

	function play() {
		void document.querySelector('.game')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
		launch?.();
	}
</script>

<section class="hero">
	<p class="hi">
		<span>HI-SCORE <b>000000</b></span>
		<span>WAVE <b>01</b></span>
		<span class="lives" aria-label="3 lives"><i></i><i></i><i></i></span>
	</p>

	<h1 class="title">
		<span class="l1">3D PAC</span>
		<span class="l2">PERSON</span>
	</h1>

	<p class="tag">
		The classic, reimagined. Fly a neon 3D grid, gobble every glowing pill and leave four hungry
		ghosts with nothing but stardust.
	</p>

	<div class="cta">
		<button class="play" class:flying={phase === 'playing'} onclick={play}>
			{phase === 'playing' ? 'IN FLIGHT…' : phase === 'gameover' ? '↻ PLAY AGAIN' : '▶ PLAY'}
		</button>
		<a class="how-link" href="#how">how to play</a>
	</div>

	<div class="stage">
		<GameView onLaunch={(fn) => (launch = fn)} onPhaseChange={(p) => (phase = p)} />
	</div>
</section>

<style>
	.hero {
		min-height: 100svh;
		display: grid;
		place-content: center;
		text-align: center;
		padding: 40px 0 60px;
	}

	.hi {
		margin: 0 0 26px;
		display: flex;
		gap: 26px;
		align-items: center;
		justify-content: center;
		font-size: 12px;
		letter-spacing: 0.22em;
		color: var(--muted);
	}

	.hi b {
		color: var(--yellow);
		font-weight: 400;
		margin-left: 4px;
	}

	.lives i {
		display: inline-block;
		width: 10px;
		height: 10px;
		margin-left: 6px;
		border-radius: 50%;
		background: var(--yellow);
		box-shadow: 0 0 8px rgba(255, 217, 59, 0.55);
	}

	.title {
		margin: 0 0 16px;
		line-height: 0.95;
	}

	.l1,
	.l2 {
		display: block;
		font-weight: 700;
	}

	.l1 {
		font-size: clamp(2.6rem, 8vw, 4.6rem);
		letter-spacing: 0.06em;
		color: var(--yellow);
		text-shadow:
			0 0 16px rgba(255, 217, 59, 0.5),
			0 0 55px rgba(255, 217, 59, 0.25);
	}

	.l2 {
		font-size: clamp(3rem, 10.5vw, 5.8rem);
		letter-spacing: 0.14em;
		color: #eef2ff;
		text-shadow:
			0 0 16px rgba(77, 216, 255, 0.65),
			0 0 60px rgba(77, 216, 255, 0.3);
		animation: flicker 5s infinite;
	}

	@keyframes flicker {
		0%,
		91%,
		94%,
		100% {
			opacity: 1;
		}
		92% {
			opacity: 0.55;
		}
		96% {
			opacity: 0.85;
		}
	}

	.tag {
		max-width: 540px;
		margin: 0 auto;
		color: var(--muted);
		font-size: 15px;
		line-height: 1.7;
		letter-spacing: 0.03em;
	}

	.cta {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 24px;
		margin-top: 26px;
	}

	.play {
		font: inherit;
		font-size: 15px;
		font-weight: 700;
		letter-spacing: 0.18em;
		padding: 14px 38px;
		border: 0;
		border-radius: 10px;
		background: var(--yellow);
		color: #14102e;
		cursor: pointer;
		box-shadow:
			0 6px 0 #8a6d00,
			0 0 26px rgba(255, 217, 59, 0.4);
		transition:
			transform 0.12s ease,
			box-shadow 0.12s ease,
			background 0.2s ease;
	}

	.play:hover {
		transform: translateY(-2px);
		box-shadow:
			0 8px 0 #8a6d00,
			0 0 36px rgba(255, 217, 59, 0.55);
	}

	.play:active {
		transform: translateY(2px);
		box-shadow:
			0 2px 0 #8a6d00,
			0 0 20px rgba(255, 217, 59, 0.4);
	}

	.play.flying {
		background: var(--pink);
		box-shadow:
			0 6px 0 #7e3562,
			0 0 30px rgba(255, 122, 184, 0.5);
	}

	.how-link {
		color: var(--cyan);
		font-size: 13px;
		letter-spacing: 0.14em;
		text-decoration: none;
		border-bottom: 1px dashed currentColor;
		padding-bottom: 2px;
		opacity: 0.85;
	}

	.how-link:hover {
		opacity: 1;
	}

	.stage {
		margin: 34px auto 0;
		max-width: 860px;
		width: 100%;
	}

	@media (max-width: 560px) {
		.hi {
			gap: 14px;
			flex-wrap: wrap;
		}
	}
</style>
