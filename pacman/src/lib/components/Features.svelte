<script lang="ts">
	type Feature = {
		title: string;
		body: string;
		icon: string;
		accent: string;
	};

	const iconFlight =
		'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/></svg>';
	const iconPills =
		'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="4.5" cy="12" r="2.4"/><circle cx="12" cy="12" r="2.4"/><circle cx="19.5" cy="12" r="2.4"/></svg>';
	const iconGhost =
		'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C7.58 2 4 5.58 4 10v10.5l3.2-2.4 2.4 2.9 2.4-2.9 2.4 2.9 2.4-2.9L20 20.5V10c0-4.42-3.58-8-8-8Z"/><circle cx="9" cy="10" r="1.8" fill="#05060f"/><circle cx="15" cy="10" r="1.8" fill="#05060f"/></svg>';
	const iconBolt =
		'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>';

	const features: Feature[] = [
		{
			title: 'Full 3D flight',
			body: 'No more corridors. You fly free through a neon void — WASD to move, mouse to aim, Space and Shift to climb or dive, with just enough drift to keep it exciting.',
			icon: iconFlight,
			accent: 'var(--cyan)'
		},
		{
			title: 'Endless pills',
			body: 'Hundreds of glowing pills drift through the arena. Every one you eat scores points — and each wave respawns them, with the ghosts a little faster every time.',
			icon: iconPills,
			accent: 'var(--yellow)'
		},
		{
			title: 'Four ghost hunters',
			body: 'Red, pink, cyan and orange — each with its own AI personality: an ambusher, a stalker, a wanderer and a sprinter. Outfly all four of them at once.',
			icon: iconGhost,
			accent: 'var(--red)'
		},
		{
			title: 'Super mode',
			body: 'Grab a pulsing star and the tables turn: every ghost flashes blue and flees for 10 seconds. Eat them in a row for a 100 → 200 → 400 → 800 combo.',
			icon: iconBolt,
			accent: 'var(--purple)'
		}
	];

	let cards = $state<(HTMLElement | null)[]>(new Array(features.length).fill(null));
	let revealed = $state<boolean[]>(new Array(features.length).fill(false));

	$effect(() => {
		const list = cards.filter((el): el is HTMLElement => el instanceof HTMLElement);
		if (list.length === 0) return;
		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						const idx = cards.indexOf(entry.target as HTMLElement);
						if (idx >= 0) revealed[idx] = true;
						io.unobserve(entry.target);
					}
				}
			},
			{ threshold: 0.18 }
		);
		for (const el of list) io.observe(el);
		return () => io.disconnect();
	});
</script>

<section class="features">
	<h2 class="section-title">Classic rules, zero walls</h2>
	<p class="lede">Everything you remember about the maze — flying at it in three dimensions.</p>

	<ul class="grid">
		{#each features as feature, i (feature.title)}
			<li
				class="card"
				class:in={revealed[i]}
				style="--d: {i * 110}ms; --c: {feature.accent}"
				bind:this={cards[i]}
			>
				<span class="chip" aria-hidden="true">{@html feature.icon}</span>
				<h3>{feature.title}</h3>
				<p>{feature.body}</p>
			</li>
		{/each}
	</ul>
</section>

<style>
	.features {
		padding: 90px 0 80px;
	}

	.lede {
		margin: -30px 0 42px;
		text-align: center;
		color: var(--muted);
		font-size: 14px;
		letter-spacing: 0.06em;
	}

	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 18px;
	}

	.card {
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 14px;
		padding: 22px;
		opacity: 0;
		transform: translateY(18px);
		transition:
			opacity 0.5s ease var(--d),
			transform 0.5s ease var(--d),
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}

	.card.in {
		opacity: 1;
		transform: none;
	}

	.card:hover {
		border-color: color-mix(in srgb, var(--c) 55%, var(--line));
		box-shadow: 0 0 26px color-mix(in srgb, var(--c) 18%, transparent);
	}

	.chip {
		display: grid;
		place-items: center;
		width: 46px;
		height: 46px;
		margin-bottom: 16px;
		border-radius: 12px;
		background: color-mix(in srgb, var(--c) 14%, transparent);
		border: 1px solid color-mix(in srgb, var(--c) 35%, transparent);
		color: var(--c);
	}

	.chip :global(svg) {
		width: 26px;
		height: 26px;
		display: block;
	}

	h3 {
		margin: 0 0 8px;
		font-size: 14px;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--c);
	}

	.card p {
		margin: 0;
		color: var(--muted);
		font-size: 13.5px;
		line-height: 1.65;
	}
</style>
