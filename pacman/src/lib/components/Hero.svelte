<script lang="ts">
	const TARGET = 250;

	let score = $state(0);
	let eating = $state(false);
	let timer: ReturnType<typeof setInterval> | undefined;

	function stop() {
		if (timer !== undefined) {
			clearInterval(timer);
			timer = undefined;
		}
		eating = false;
	}

	function play() {
		if (eating) return;
		if (score > 0) score = 0;
		eating = true;
		timer = setInterval(() => {
			score += 10;
			if (score >= TARGET) stop();
		}, 160);
	}

	$effect(() => {
		return () => stop();
	});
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

	<div class="lane" class:live={eating} aria-hidden="true">
		<span class="ghost">
			<span class="g-eye"></span><span class="g-eye"></span>
		</span>
		<span class="pac-wrap">
			<span class="pac">
				<span class="eye top"></span>
				<span class="eye bottom"></span>
			</span>
		</span>
		{#each [0, 1, 2, 3, 4, 5] as i}
			<span class="pill" style="--i: {i}"></span>
		{/each}
	</div>

	<div class="cta">
		<button class="play" class:live={eating} onclick={play}>
			{eating ? 'WAKA WAKA…' : score > 0 ? '▶ PLAY AGAIN' : '▶ PLAY'}
		</button>
		<a class="how-link" href="#how">how to play</a>
	</div>

	<p class="score" class:live={eating}>SCORE {String(score).padStart(6, '0')}</p>
	<p class="soon">the full 3D arena is in the works — this is the appetiser</p>
</section>

<style>
	.hero {
		min-height: 100svh;
		display: grid;
		place-content: center;
		text-align: center;
		padding: 40px 0 20px;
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

	.lane {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 11px;
		padding: 30px 0 6px;
	}

	.ghost {
		position: relative;
		width: 46px;
		height: 50px;
		background: var(--g, var(--red));
		border-radius: 50% 50% 8px 8px / 62% 62% 8px 8px;
		box-shadow: 0 0 18px color-mix(in srgb, var(--g, var(--red)) 60%, transparent);
		animation: bob 0.9s ease-in-out infinite alternate;
		transition: margin 0.45s ease;
	}

	.ghost::after {
		content: '';
		position: absolute;
		top: 48px;
		left: 0;
		right: 0;
		height: 12px;
		background: radial-gradient(circle at 50% 0, var(--g, var(--red)) 6px, transparent 6.5px);
		background-size: 11.5px 12px;
	}

	.g-eye {
		position: absolute;
		top: 16px;
		width: 11px;
		height: 13px;
		border-radius: 50%;
		background: #fff;
	}

	.g-eye::after {
		content: '';
		position: absolute;
		left: 2.5px;
		top: 5px;
		width: 5px;
		height: 6px;
		border-radius: 50%;
		background: #131538;
	}

	.g-eye:nth-child(1) {
		left: 8px;
	}

	.g-eye:nth-child(2) {
		left: 26px;
	}

	@keyframes bob {
		from {
			transform: translateY(-3px);
		}
		to {
			transform: translateY(3px);
		}
	}

	.pac-wrap {
		filter: drop-shadow(0 0 12px rgba(255, 217, 59, 0.5));
	}

	.pac {
		position: relative;
		display: block;
		width: 58px;
		height: 58px;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 32%, #fff3a0 0%, #ffd93b 55%, #ffb800 100%);
		animation: chomp 0.55s ease-in-out infinite;
	}

	.lane.live .pac {
		animation-duration: 0.32s;
	}

	@keyframes chomp {
		0%,
		100% {
			clip-path: polygon(
				50% 50%,
				100% 30%,
				110% -10%,
				50% -10%,
				-10% -10%,
				-10% 110%,
				50% 110%,
				110% 110%,
				100% 70%
			);
		}
		50% {
			clip-path: polygon(
				50% 50%,
				100% 2%,
				110% -10%,
				50% -10%,
				-10% -10%,
				-10% 110%,
				50% 110%,
				110% 110%,
				100% 98%
			);
		}
	}

	.eye {
		position: absolute;
		width: 9px;
		height: 11px;
		border-radius: 50%;
		background: #fff;
	}

	.eye::after {
		content: '';
		position: absolute;
		left: 2px;
		top: 4px;
		width: 4px;
		height: 5px;
		border-radius: 50%;
		background: #141531;
	}

	.eye.top {
		left: 15px;
		top: 9px;
	}

	.eye.bottom {
		left: 12px;
		top: 27px;
	}

	.pill {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--yellow);
		box-shadow: 0 0 10px rgba(255, 217, 59, 0.55);
		animation: eat 2.2s linear infinite;
		animation-delay: calc(var(--i) * 0.16s);
	}

	.lane.live .pill {
		animation-duration: 0.9s;
	}

	@keyframes eat {
		0% {
			opacity: 0;
			transform: scale(0.5);
		}
		10% {
			opacity: 1;
			transform: scale(1);
		}
		42% {
			opacity: 1;
			transform: scale(1);
		}
		52% {
			opacity: 0;
			transform: scale(0.4);
		}
		100% {
			opacity: 0;
			transform: scale(0.4);
		}
	}

	.lane.live .ghost {
		--g: var(--blue);
		margin-left: -18px;
	}

	.lane.live .ghost .g-eye::after {
		background: #dfe4ff;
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

	.play.live {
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

	.score {
		margin: 22px 0 0;
		font-size: 14px;
		letter-spacing: 0.3em;
		color: var(--yellow);
		opacity: 0.7;
	}

	.score.live {
		opacity: 1;
		text-shadow: 0 0 14px rgba(255, 217, 59, 0.65);
		animation: pulse 0.5s infinite;
	}

	@keyframes pulse {
		50% {
			opacity: 0.65;
		}
	}

	.soon {
		max-width: 420px;
		margin: 10px auto 0;
		color: var(--muted);
		font-size: 11.5px;
		letter-spacing: 0.08em;
		line-height: 1.6;
		opacity: 0.75;
	}

	@media (max-width: 560px) {
		.lane {
			gap: 7px;
		}

		.pill:nth-child(n + 7) {
			display: none;
		}

		.hi {
			gap: 14px;
			flex-wrap: wrap;
		}
	}
</style>
