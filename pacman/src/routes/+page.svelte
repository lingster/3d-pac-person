<script lang="ts">
	import Hero from '$lib/components/Hero.svelte';
	import Features from '$lib/components/Features.svelte';
	import HowToPlay from '$lib/components/HowToPlay.svelte';
</script>

<div class="backdrop" aria-hidden="true">
	<div class="stars far"></div>
	<div class="stars near"></div>
	<div class="grid-floor"></div>
	<div class="vignette"></div>
</div>

<main>
	<Hero />
	<Features />
	<HowToPlay />
</main>

<footer>
	<p>3D PAC-PERSON — a three-dimensional take on the 1980 classic</p>
	<p class="sub">built with SvelteKit &amp; Three.js · best played with sound on</p>
</footer>

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 0;
		overflow: hidden;
		pointer-events: none;
	}

	.stars {
		position: absolute;
		inset: -340px;
		background-image:
			radial-gradient(1.2px 1.2px at 22px 33px, rgba(255, 255, 255, 0.9), transparent 100%),
			radial-gradient(1px 1px at 128px 87px, rgba(160, 190, 255, 0.8), transparent 100%),
			radial-gradient(1.6px 1.6px at 210px 150px, rgba(255, 235, 160, 0.85), transparent 100%),
			radial-gradient(1px 1px at 300px 60px, rgba(255, 255, 255, 0.7), transparent 100%),
			radial-gradient(1.3px 1.3px at 70px 250px, rgba(140, 220, 255, 0.8), transparent 100%),
			radial-gradient(1px 1px at 260px 290px, rgba(255, 255, 255, 0.6), transparent 100%),
			radial-gradient(1.5px 1.5px at 160px 200px, rgba(255, 170, 220, 0.7), transparent 100%);
		background-size: 340px 340px;
		animation: drift 180s linear infinite;
	}

	.stars.near {
		opacity: 0.55;
		background-size: 190px 190px;
		animation-duration: 100s;
	}

	@keyframes drift {
		to {
			background-position: 0 -340px;
		}
	}

	.grid-floor {
		position: absolute;
		left: 50%;
		bottom: -14vh;
		width: 240vw;
		height: 55vh;
		transform: translateX(-50%) perspective(480px) rotateX(62deg);
		background-image:
			linear-gradient(to right, rgba(61, 90, 254, 0.22) 1px, transparent 1px),
			linear-gradient(to top, rgba(61, 90, 254, 0.22) 1px, transparent 1px);
		background-size: 64px 64px;
		mask-image: linear-gradient(to top, rgba(0, 0, 0, 0.9), transparent 78%);
		animation: grid-scroll 1.4s linear infinite;
	}

	@keyframes grid-scroll {
		to {
			background-position:
				0 0,
				0 64px;
		}
	}

	.vignette {
		position: absolute;
		inset: 0;
		background: radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(2, 3, 10, 0.8) 100%);
	}

	main {
		position: relative;
		z-index: 1;
		max-width: 1080px;
		margin: 0 auto;
		padding: 0 24px;
	}

	footer {
		position: relative;
		z-index: 1;
		padding: 30px 24px 44px;
		text-align: center;
		color: var(--muted);
		font-size: 12px;
		letter-spacing: 0.1em;
	}

	footer p {
		margin: 4px 0;
	}

	.sub {
		opacity: 0.7;
		font-size: 11px;
	}
</style>
